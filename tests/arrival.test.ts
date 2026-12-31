import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { product } from '@/lib/catalog';
import { publishArrival, purchasesOf, received, type ArrivalInput } from '@/lib/owner/arrivals';
import { asOwner, type Tx } from '@/lib/owner/db';
import { balances } from '@/lib/owner/stock';
import { cost, importTax, rupees } from '@/lib/pricing';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const run = <T>(work: (tx: Tx) => Promise<T>) => asOwner('business_owner', work);

describe('shipment costing', () => {
  it('shares costs by value and rounds the price up (owner example)', () => {
    const lines = [[100, 10000], [100, 5000], [100, 5000], [1000, 30000]].map(([quantity, r]) => ({ quantity: quantity!, goods: BigInt(r! * 100), marginBp: 3000n }));
    const tax = importTax(5_000_000n, 1_000_000n, 2_000_000n);
    expect(tax).toBe(1_040_000n);
    const out = cost(lines, { tax, customs: 1_000_000n, freight: 2_000_000n, extraPerPiece: 4000n });
    expect(rupees(out.total)).toBe('90400.00');
    expect(out.lines.map((l) => l.unitCost)).toEqual(['180.8000', '90.4000', '90.4000', '54.2400']);
    expect(out.lines.map((l) => rupees(l.suggested))).toEqual(['316.00', '187.00', '187.00', '135.00']);
    // Each item takes its own margin; costs do not change.
    const own = cost(lines.map((l, i) => ({ ...l, marginBp: i === 0 ? 4000n : 2000n })),
      { tax, customs: 1_000_000n, freight: 2_000_000n, extraPerPiece: 4000n });
    expect(own.lines.map((l) => rupees(l.suggested))).toEqual(['368.00', '163.00', '163.00', '118.00']);
  });
});

describe('publishing a shipment', () => {
  it('adds stock, price and product once, and saves nothing if one line fails', async () => {
    const [c] = await run((tx) => tx`select id from categories where category_key = 'household'`);
    const name = `Arrival Mug ${randomUUID().slice(0, 8)}`;
    const input: ArrivalInput = {
      id: randomUUID(), tax: '', taxClaimable: false, customs: '', freight: '', insurance: '', handling: '', other: '', delivery: '', packaging: '25', store: '15',
      publish: true, supplier: '', supplierName: 'Arrival Test Supplier', supplierCountry: 'NP', supplierEvidence: 'Checked in test', bill: 'B-12', lines: [{ product: '', name, category: c!.id, quantity: '10', goods: '1000', margin: '30', price: '', sizes: [], separate: false }],
    };
    const cheap = { ...input, lines: [{ ...input.lines[0]!, price: '50' }] };
    await expect(run((tx) => publishArrival(tx, 'business_owner', cheap))).rejects.toThrow('below_cost');
    await run((tx) => publishArrival(tx, 'business_owner', input));
    await expect(run((tx) => publishArrival(tx, 'business_owner', input))).rejects.toThrow('already_saved');
    await expect(run((tx) => publishArrival(tx, 'business_owner', { ...input, id: randomUUID(), supplierName: ' ' })))
      .rejects.toThrow('need_supplier');
    // The same supplier checks as a purchase order.
    await expect(run((tx) => publishArrival(tx, 'business_owner',
      { ...input, id: randomUUID(), supplierName: `Unchecked ${randomUUID()}`, supplierEvidence: '' }))).rejects.toThrow('supplier_unverified');
    await expect(run((tx) => publishArrival(tx, 'business_owner',
      { ...input, id: randomUUID(), supplierCountry: 'CN' }))).rejects.toThrow('import_blocked');

    const [row] = await run((tx) => tx`select p.id as product, p.product_code as code, v.sku, v.id from products p
      join product_variants v on v.product_id = p.id join product_translations t on t.product_id = p.id and t.language_code = 'en'
      where t.name = ${name}`);
    // 1000 + 13% = 1130; 113 + 40 = 153; 153 / 0.7 = 218.57, rounded up.
    expect((await product((row!.code as string).toLowerCase(), 'en'))?.price).toBe('219.0000');
    expect((await run((tx) => balances(tx, row!.sku, false, 1)))[0]).toMatchObject({ on_hand: 10 });
    const [shipment] = (await run((tx) => received(tx, 'today'))).filter((r) => r.lines[0]!.code === row!.code);
    expect(shipment).toMatchObject({ pieces: 10, total: '1130.0000', supplier: 'Arrival Test Supplier' });
    expect((await run((tx) => purchasesOf(tx, row!.code)))[0]).toMatchObject({ supplier: 'Arrival Test Supplier', bill: 'B-12', quantity: 10 });

    await expect(run((tx) => publishArrival(tx, 'business_owner',
      { ...input, id: randomUUID(), lines: [{ ...input.lines[0]!, margin: '' }] }))).rejects.toThrow('invalid');

    const bad = { ...input, id: randomUUID(), lines: [
      { ...input.lines[0]!, product: row!.product as string, quantity: '', goods: '500', margin: '20', price: '250',
        sizes: [{ variant: row!.id as string, label: 'Standard', quantity: '5', goods: '', price: '' }] },
      { ...input.lines[0]!, product: randomUUID(), sizes: [{ variant: randomUUID(), label: 'x', quantity: '1', goods: '', price: '' }] },
    ] };
    await expect(run((tx) => publishArrival(tx, 'business_owner', bad))).rejects.toThrow('missing');
    expect((await run((tx) => balances(tx, row!.sku, false, 1)))[0]).toMatchObject({ on_hand: 10 });
  });

  it('makes one variant for each size, with its own stock and the same price, and adds photos', async () => {
    const [c] = await run((tx) => tx`select id from categories where category_key = 'household'`);
    const name = `Sized Mug ${randomUUID().slice(0, 8)}`;
    const size = (label: string, quantity: string) => ({ variant: '', label, quantity, goods: '', price: '' });
    const sizes = [size('S', '3'), size('M', '7')];
    const input: ArrivalInput = {
      id: randomUUID(), tax: '', taxClaimable: false, customs: '', freight: '', insurance: '', handling: '', other: '', delivery: '', packaging: '25', store: '15',
      publish: true, supplier: '', supplierName: 'Arrival Test Supplier', supplierCountry: 'NP', supplierEvidence: 'Checked in test', bill: 'B-12', lines: [{ product: '', name, category: c!.id, quantity: '', goods: '1000', margin: '30', price: '', sizes, separate: false }],
    };
    const photo = await sharp({ create: { width: 300, height: 300, channels: 3, background: '#246' } }).jpeg().toBuffer();
    await expect(run((tx) => publishArrival(tx, 'business_owner',
      { ...input, lines: [{ ...input.lines[0]!, sizes: [sizes[0]!, sizes[0]!] }] }))).rejects.toThrow('same_size_twice');
    await run((tx) => publishArrival(tx, 'business_owner', input, new Map([[0, [photo]]])));

    const rows = await run((tx) => tx`select v.sku, v.variant_label as size, l.quantity, l.goods_cost as goods,
        vp.selling_price as price, b.on_hand,
        (select count(*)::int from product_media m where m.product_id = v.product_id) as photos
      from product_translations t join product_variants v on v.product_id = t.product_id
      join arrival_lines l on l.variant_id = v.id join variant_prices vp on vp.variant_id = v.id
      join inventory_balances b on b.variant_id = v.id
      where t.name = ${name} and t.language_code = 'en' order by v.sku`);
    expect(rows.map((r) => [r.size, r.on_hand, r.goods, r.price, r.photos])).toEqual(
      [['S', 3, '300.0000', '219.0000', 1], ['M', 7, '700.0000', '219.0000', 1]]);
  });

  it('restocks every size together, with one price unless a size has its own price or cost', async () => {
    const [c] = await run((tx) => tx`select id from categories where category_key = 'household'`);
    const name = `Restock Mug ${randomUUID().slice(0, 8)}`;
    const size = (label: string, quantity: string, more = {}) => ({ variant: '', label, quantity, goods: '', price: '', ...more });
    const base = {
      tax: '0', taxClaimable: false, customs: '', freight: '', insurance: '', handling: '', other: '', delivery: '', packaging: '', store: '',
      publish: true, supplier: '', supplierName: 'Restock Supplier', supplierCountry: 'NP', supplierEvidence: 'Checked in test', bill: '',
    };
    const item = { product: '', name, category: c!.id as string, quantity: '', goods: '1000', margin: '50', price: '', separate: false };
    const send = (line: ArrivalInput['lines'][number]) =>
      run((tx) => publishArrival(tx, 'business_owner', { ...base, id: randomUUID(), lines: [line] }));
    const state = () => run((tx) => tx`select p.id as product, v.id as variant, v.variant_label as label, vp.selling_price as price, b.on_hand
      from product_translations t join products p on p.id = t.product_id join product_variants v on v.product_id = p.id
      join variant_prices vp on vp.variant_id = v.id and vp.effective_until is null
      join inventory_balances b on b.variant_id = v.id
      where t.name = ${name} and t.language_code = 'en' order by v.sku`);
    const view = async () => (await state()).map((r) => [r.label, r.on_hand, Number(r.price)]);

    // XL sells higher from the start.
    await send({ ...item, sizes: [size('M', '5'), size('XL', '5', { price: '300' })] });
    expect(await view()).toEqual([['M', 5, 200], ['XL', 5, 300]]);
    const rows = await state();
    const existing = (i: number, quantity: string, more = {}) => size(rows[i]!.label as string, quantity, { variant: rows[i]!.variant, ...more });
    const restock = { ...item, product: rows[0]!.product as string };

    // Only M arrived, at a higher cost: the new price applies to XL too.
    await send({ ...restock, goods: '600', sizes: [existing(0, '4'), existing(1, '')] });
    expect(await view()).toEqual([['M', 9, 300], ['XL', 5, 300]]);

    // Different cost per size: each gets its own price, and a new size can be added.
    await send({ ...restock, goods: '', separate: true, sizes: [
      existing(0, '2', { goods: '200' }), existing(1, '2', { goods: '400' }), size('XXL', '1', { goods: '250' }),
    ] });
    expect(await view()).toEqual([['M', 11, 200], ['XL', 7, 400], ['XXL', 1, 500]]);
  });
});
