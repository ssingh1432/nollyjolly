import { describe, expect, it } from 'vitest';
import { product } from '@/lib/catalog';
import { asOwner, type Tx } from '@/lib/owner/db';
import { decidePrice, proposePrice } from '@/lib/owner/prices';
import { createProduct, setState, updateProduct } from '@/lib/owner/products';
import { addLine, addSupplier, createOrder, getOrder, moveOrder, receive } from '@/lib/owner/purchasing';
import { issue, LIFETIME_MS, read, testLoginEnabled } from '@/lib/owner/session';
import { balances, decideAdjustment, requestAdjustment } from '@/lib/owner/stock';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const run = <T>(work: (tx: Tx) => Promise<T>) => asOwner('developer', work);
const balance = async (sku: string) => (await run((tx) => balances(tx, sku, false, 1)))[0]!;

async function newProduct() {
  const code = await run(async (tx) => {
    const [c] = await tx`select id from categories where category_key = 'household'`;
    return createProduct(tx, { category: c!.id, type: 'mug', colour: 'Blue', summary: null, names: { en: 'Test Mug', ne: null, hi: null } });
  });
  const [variant] = await run((tx) => tx`select v.id, v.sku from product_variants v join products p on p.id = v.product_id where p.product_code = ${code}`);
  return { code, variant: variant!.id as string, sku: variant!.sku as string };
}
const version = async (code: string) => (await run((tx) => tx`select version from products where product_code = ${code}`))[0]!.version as number;

describe('products and prices', () => {
  it('publishes only after a price is approved, and refuses a stale save', async () => {
    const { code, variant } = await newProduct();
    await expect(run(async (tx) => setState(tx, code, await version(code), 'published'))).rejects.toThrow('needs_price');
    expect(await product(code.toLowerCase(), 'en')).toBeNull();

    const id = await run((tx) => proposePrice(tx, 'developer', variant, '499.50', 'First price'));
    await expect(run((tx) => proposePrice(tx, 'developer', variant, '600', 'Second'))).rejects.toThrow('pending_exists');
    await run((tx) => decidePrice(tx, 'business_owner', id, true));
    await expect(run((tx) => decidePrice(tx, 'business_owner', id, true))).rejects.toThrow('changed');
    await run(async (tx) => setState(tx, code, await version(code), 'published'));
    expect((await product(code.toLowerCase(), 'en'))?.price).toBe('499.5000');

    const next = await run((tx) => proposePrice(tx, 'developer', variant, '550', 'Cost rose'));
    await run((tx) => decidePrice(tx, 'developer', next, true));
    expect((await product(code.toLowerCase(), 'en'))?.price).toBe('550.0000');

    const stale = await version(code);
    const input = { category: (await run((tx) => tx`select primary_category_id as c from products where product_code = ${code}`))[0]!.c, type: null, colour: null, summary: null, names: { en: 'Test Mug Two', ne: null, hi: null } };
    await run((tx) => updateProduct(tx, code, stale, input));
    await expect(run((tx) => updateProduct(tx, code, stale, input))).rejects.toThrow('changed');
  });
});

describe('purchasing and stock', () => {
  it('adds accepted stock once and keeps damaged goods unsellable', async () => {
    const { variant, sku } = await newProduct();
    const order = await run(async (tx) => {
      const supplier = await addSupplier(tx, 'Test Supplier', 'NP', 'Checked in test');
      const id = await createOrder(tx, supplier);
      await addLine(tx, id, variant, 10, '200');
      return id;
    });
    const item = ((await run((tx) => getOrder(tx, order)))!.lines[0] as unknown as { id: string }).id;
    const lines = [{ item, accepted: 7, damaged: 2, rejected: 1 }];
    await expect(run((tx) => receive(tx, 'developer', order, lines))).rejects.toThrow('not_allowed');
    await run((tx) => moveOrder(tx, 'developer', order, 'approved'));
    await expect(run((tx) => addLine(tx, order, variant, 99, '200'))).rejects.toThrow('not_allowed');
    await run((tx) => moveOrder(tx, 'developer', order, 'sent'));
    await run((tx) => receive(tx, 'developer', order, lines));
    await expect(run((tx) => receive(tx, 'developer', order, lines))).rejects.toThrow('not_allowed');
    expect(await balance(sku)).toMatchObject({ on_hand: 9, damaged: 2, available: 7 });
  });

  it('blocks imports and unverified suppliers', async () => {
    const { variant } = await newProduct();
    for (const [country, evidence, code] of [['CN', 'ok record', 'import_blocked'], ['NP', null, 'supplier_unverified']] as const) {
      const id = await run(async (tx) => {
        const order = await createOrder(tx, await addSupplier(tx, 'S', country, evidence));
        await addLine(tx, order, variant, 1, '10');
        return order;
      });
      await expect(run((tx) => moveOrder(tx, 'developer', id, 'approved'))).rejects.toThrow(code);
    }
  });

  it('changes stock only on approval, rejects an outdated count and records who', async () => {
    const { variant, sku } = await newProduct();
    const count = await run((tx) => requestAdjustment(tx, 'developer', variant, 'count', 4, 'Monthly count'));
    const found = await run((tx) => requestAdjustment(tx, 'developer', variant, 'found', 3, 'Found in box'));
    expect((await balance(sku)).on_hand).toBe(0);
    await asOwner('business_owner', (tx) => decideAdjustment(tx, 'business_owner', found, true));
    await expect(run((tx) => decideAdjustment(tx, 'business_owner', count, true))).rejects.toThrow('stock_moved');
    await expect(run((tx) => requestAdjustment(tx, 'developer', variant, 'loss', 9, 'Too many'))).rejects.toThrow('not_enough_stock');
    const loss = await run((tx) => requestAdjustment(tx, 'developer', variant, 'loss', 2, 'Broken'));
    const again = await run((tx) => requestAdjustment(tx, 'developer', variant, 'loss', 2, 'Broken again'));
    await run((tx) => decideAdjustment(tx, 'developer', loss, false));
    await run((tx) => decideAdjustment(tx, 'developer', again, false));
    expect((await balance(sku)).on_hand).toBe(3);
    const [event] = await run((tx) => tx`select actor from audit.events where table_name = 'inventory_movements' order by id desc limit 1`);
    expect(event!.actor).toBe('business_owner');
  });

  it('stops direct changes to balances and history', async () => {
    await expect(run((tx) => tx`update inventory_balances set on_hand = 999`)).rejects.toThrow(/permission denied/);
    await expect(run((tx) => tx`delete from audit.events`)).rejects.toThrow(/permission denied/);
    await expect(run((tx) => tx`delete from inventory_movements`)).rejects.toThrow(/permission denied/);
  });
});

describe('test login', () => {
  const env = { OWNER_TEST_LOGIN: 'true', OWNER_DATABASE_URL: 'postgres://u:p@127.0.0.1/x', SITE_URL: 'http://localhost:3000' };
  it('works only locally and when switched on', () => {
    expect(testLoginEnabled(env)).toBe(true);
    expect(testLoginEnabled({ ...env, OWNER_TEST_LOGIN: undefined })).toBe(false);
    expect(testLoginEnabled({ ...env, SITE_URL: 'https://shop.example' })).toBe(false);
    expect(testLoginEnabled({ ...env, OWNER_DATABASE_URL: 'postgres://u:p@db.example/x' })).toBe(false);
    expect(testLoginEnabled({ ...env, SHOP_DATABASE_URL: 'postgres://u:p@db.example/x' })).toBe(false);
  });
  it('rejects forged and expired sessions', () => {
    const token = issue('developer', 0);
    expect(read(token, 1)).toBe('developer');
    expect(read(token.replace('developer', 'business_owner'), 1)).toBeNull();
    expect(read(token, LIFETIME_MS + 1)).toBeNull();
  });
});
