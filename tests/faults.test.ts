import { describe, expect, it } from 'vitest';
import { asOwner, type Tx } from '@/lib/owner/db';
import { decidePrice, priceList, priceWithMargin, proposePrice } from '@/lib/owner/prices';
import { createProduct, addVariant } from '@/lib/owner/products';
import { addLine, addSupplier, createOrder, moveOrder, receive, getOrder } from '@/lib/owner/purchasing';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const run = <T>(work: (tx: Tx) => Promise<T>) => asOwner('developer', work);

describe('owner dashboard faults', () => {
  it('names the size, and approves a below-cost price only when the loss is accepted', async () => {
    const code = await run(async (tx) => {
      const [c] = await tx`select id from categories where category_key = 'household'`;
      const made = await createProduct(tx, { category: c!.id, type: 'shirt', colour: null, summary: null, names: { en: 'Loss Shirt', ne: null, hi: null } });
      await addVariant(tx, made, 'XL');
      return made;
    });
    const xl = (await run((tx) => priceList(tx, code))).find((v) => v.name === 'Loss Shirt · XL')!;
    expect(xl).toBeTruthy();
    const order = await run(async (tx) => {
      const id = await createOrder(tx, await addSupplier(tx, 'Loss Supplier', 'NP', 'Checked in test'));
      await addLine(tx, id, xl.id as string, 2, '600');
      return id;
    });
    const line = (await run((tx) => getOrder(tx, order)))!.lines[0] as unknown as { id: string; sku: string };
    expect(line.sku).toMatch(/ · XL$/);
    for (const to of ['approved', 'sent']) await run((tx) => moveOrder(tx, 'developer', order, to));
    await run((tx) => receive(tx, 'developer', order, [{ item: line.id, accepted: 2, damaged: 0, rejected: 0 }]));

    const id = await run((tx) => proposePrice(tx, 'developer', xl.id as string, '1', 'too low'));
    await expect(run((tx) => decidePrice(tx, 'developer', id, true))).rejects.toThrow('below_cost');
    await run((tx) => decidePrice(tx, 'developer', id, true, true));
  });
});

describe('margin on the Prices screen', () => {
  it('needs a cost and a margin, works out the price and remembers the typed cost', async () => {
    await asOwner('developer', async (tx) => {
      const [p] = await tx`insert into products (product_code, primary_category_id)
        select 'NJ9801', primary_category_id from products limit 1 returning id`;
      const [v] = await tx`insert into product_variants (product_id, sku, variant_label, is_active)
        values (${p!.id}, 'NJ9801-STD', 'Standard', false) returning id`;
      const input = { cost: null as string | null, margin: '20', price: null, reason: 'test price' };
      await expect(priceWithMargin(tx, 'developer', v!.id, input)).rejects.toThrow('need_cost');
      await expect(priceWithMargin(tx, 'developer', v!.id, { ...input, cost: '100', margin: '100' })).rejects.toThrow('need_margin');
      const id = await priceWithMargin(tx, 'developer', v!.id, { ...input, cost: '100' });
      const [made] = await tx`select new_price::float8 as price, entered_cost::float8 as cost from price_proposals where id = ${id}`;
      expect([made!.price, made!.cost]).toEqual([125, 100]);
      await decidePrice(tx, 'developer', id, true);
      const again = await priceWithMargin(tx, 'developer', v!.id, { ...input, cost: '1', margin: '50' });
      expect((await tx`select new_price::float8 as price from price_proposals where id = ${again}`)[0]!.price).toBe(200);
      throw new Error('rollback');
    }).catch((e: Error) => { if (e.message !== 'rollback') throw e; });
  });
});
