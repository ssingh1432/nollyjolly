import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { asOwner } from '@/lib/owner/db';
import { advance, decide, receiveBack, refunded } from '@/lib/owner/orders';
import { asGuest, sha } from '@/lib/shop/db';
import * as books from '@/lib/owner/books';
import * as shop from '@/lib/shop/orders';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const guest = () => sha(randomUUID());
const phone = () => `+97798${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
const owner = <T>(work: Parameters<typeof asOwner<T>>[1]) => asOwner('developer', work);
const stock = async (sku: string) => (await owner((tx) => tx`select b.on_hand, b.reserved from inventory_balances b
  join product_variants v on v.id = b.variant_id where v.sku = ${sku}`))[0]!;

async function verified(g: string, contact = phone()) {
  const code = await asGuest(g, (tx) => shop.requestCode(tx, g, contact));
  expect(await asGuest(g, (tx) => shop.verifyCode(tx, g, contact, code))).toBe(true);
  return contact;
}
async function order(sku: string, quantity = 1, g = guest()) {
  const contact = await verified(g);
  await asGuest(g, (tx) => shop.addToCart(tx, g, sku, quantity));
  const total = (await asGuest(g, shop.cart)).total;
  const delivery = { contact, name: 'Test Buyer', district: 'Kathmandu', address: 'Test Marg 1' };
  const key = randomUUID();
  const place = (expected = total) => asGuest(g, (tx) => shop.placeOrder(tx, key, delivery, expected));
  return { g, contact, place };
}
const status = async (g: string, n: string) => (await asGuest(g, (tx) => shop.getOrder(tx, n))) as unknown as
  { status: string; payment: string; fulfilment: string } | null;

describe('checkout', () => {
  it('uses server prices, creates one order and holds stock once', async () => {
    const before = await stock('NJ1001-STD');
    const o = await order('NJ1001-STD', 2);
    await expect(o.place('1')).rejects.toThrow('price_changed');
    const first = await o.place();
    expect(await o.place()).toBe(first);
    expect((await stock('NJ1001-STD')).reserved).toBe(before.reserved + 2);
  });

  it('enforces the limit and refuses unverified or unavailable orders', async () => {
    const g = guest();
    await expect(asGuest(g, (tx) => shop.addToCart(tx, g, 'NJ1002-STD', 6))).rejects.toThrow('limit');
    await expect(asGuest(g, (tx) => shop.addToCart(tx, g, 'NJ1102-STD', 1))).rejects.toThrow('unavailable');
    await asGuest(g, (tx) => shop.addToCart(tx, g, 'NJ1002-STD', 1));
    await expect(asGuest(g, (tx) => shop.placeOrder(tx, randomUUID(), { contact: phone(), name: 'ab', district: 'Kathmandu', address: 'abcde' }, '950')))
      .rejects.toThrow('not_verified');
  });

  it('gives the last items to one buyer only', async () => {
    // NJ1008 has five in stock.
    const [a, b] = await Promise.all([order('NJ1008-STD', 3), order('NJ1008-STD', 3)]);
    const results = await Promise.allSettled([a.place(), b.place()]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  });

  it('keeps guests apart and needs proof of contact on another device', async () => {
    const o = await order('NJ1005-STD');
    const n = await o.place();
    const stranger = guest();
    expect(await status(stranger, n)).toBeNull();
    await expect(asGuest(stranger, (tx) => shop.payTest(tx, n, true))).rejects.toThrow('missing');
    await verified(stranger);
    await expect(asGuest(stranger, (tx) => shop.claimOrders(tx, n, o.contact))).rejects.toThrow('not_verified');
    await verified(stranger, o.contact);
    await asGuest(stranger, (tx) => shop.claimOrders(tx, n, o.contact));
    expect((await status(stranger, n))?.status).toBe('pending_confirmation');
  });

  it('counts wrong codes and stops after five', async () => {
    const g = guest();
    const contact = phone();
    const code = await asGuest(g, (tx) => shop.requestCode(tx, g, contact));
    const wrong = code === '000000' ? '000001' : '000000';
    for (let i = 0; i < 5; i++) expect(await asGuest(g, (tx) => shop.verifyCode(tx, g, contact, wrong))).toBe(false);
    expect(await asGuest(g, (tx) => shop.verifyCode(tx, g, contact, code))).toBe(false);
  });

  it('releases an unpaid hold when it expires', async () => {
    const before = await stock('NJ1006-STD');
    const o = await order('NJ1006-STD');
    const n = await o.place();
    const { default: postgres } = await import('postgres');
    const admin = postgres(process.env.DATABASE_URL!);
    await admin`update orders set hold_expires_at = now() - interval '1 minute' where order_number = ${n}`;
    await admin.end();
    expect(await status(o.g, n)).toMatchObject({ status: 'cancelled', payment: 'not_paid' });
    expect((await stock('NJ1006-STD')).reserved).toBe(before.reserved);
  });
});

describe('after ordering', () => {
  it('cancels before packing; later it is only a request', async () => {
    const before = await stock('NJ1007-STD');
    const a = await order('NJ1007-STD');
    const n = await a.place();
    await asGuest(a.g, (tx) => shop.payTest(tx, n, true));
    expect(await asGuest(a.g, (tx) => shop.requestChange(tx, n, 'cancel', 'Changed mind'))).toBe('cancelled');
    expect(await status(a.g, n)).toMatchObject({ status: 'cancelled', payment: 'refund_due' });
    expect((await stock('NJ1007-STD')).reserved).toBe(before.reserved);
  });

  it('moves stock out at the courier and applies the return window', async () => {
    const before = await stock('NJ1009-STD');
    const a = await order('NJ1009-STD');
    const n = await a.place();
    const [row] = await owner((tx) => tx`select id from orders where order_number = ${n}`);
    await expect(owner((tx) => advance(tx, row!.id, 'packed'))).rejects.toThrow('not_allowed');
    await asGuest(a.g, (tx) => shop.payTest(tx, n, true));
    await owner((tx) => advance(tx, row!.id, 'packed'));
    expect(await asGuest(a.g, (tx) => shop.requestChange(tx, n, 'cancel', 'Too late'))).toBe('requested');
    await owner((tx) => advance(tx, row!.id, 'handed_to_courier'));
    const [req] = await owner((tx) => tx`select id from order_change_requests where order_id = ${row!.id}`);
    await expect(owner((tx) => decide(tx, req!.id, true))).rejects.toThrow('not_allowed');
    expect(await stock('NJ1009-STD')).toMatchObject({ on_hand: before.on_hand - 1, reserved: before.reserved });
    await owner((tx) => advance(tx, row!.id, 'delivered'));
    const { default: postgres } = await import('postgres');
    const admin = postgres(process.env.DATABASE_URL!);
    await admin`update orders set delivered_at = now() - interval '8 days' where id = ${row!.id}`;
    await admin.end();
    await expect(asGuest(a.g, (tx) => shop.requestChange(tx, n, 'change_of_mind', 'Late'))).rejects.toThrow('not_returnable');
    expect(await asGuest(a.g, (tx) => shop.requestChange(tx, n, 'return_faulty', 'Does not work'))).toBe('requested');
  });
});

describe('owner decisions', () => {
  it('sends a failed delivery once more, then returns the stock and records the refund', async () => {
    const before = await stock('NJ1004-STD');
    const a = await order('NJ1004-STD');
    const n = await a.place();
    const [row] = await owner((tx) => tx`select id from orders where order_number = ${n}`);
    const step = (to: string) => owner((tx) => advance(tx, row!.id, to));
    await asGuest(a.g, (tx) => shop.payTest(tx, n, true));
    for (const to of ['packed', 'handed_to_courier', 'failed', 'handed_to_courier', 'failed']) await step(to);
    expect((await stock('NJ1004-STD')).on_hand).toBe(before.on_hand - 1);
    await expect(step('handed_to_courier')).rejects.toThrow('not_allowed');
    await step('returned');
    await expect(step('returned')).rejects.toThrow('not_allowed');
    expect((await stock('NJ1004-STD')).on_hand).toBe(before.on_hand);
    expect(await status(a.g, n)).toMatchObject({ status: 'cancelled', payment: 'refund_due' });
    await owner((tx) => refunded(tx, row!.id, 'BANK-123'));
    await expect(owner((tx) => refunded(tx, row!.id, 'BANK-123'))).rejects.toThrow('not_allowed');
    expect(await status(a.g, n)).toMatchObject({ payment: 'refunded' });
  });

  it('returns and exchanges only when the item is back', async () => {
    const before = await stock('NJ1010-STD');
    const a = await order('NJ1010-STD', 3);
    const n = await a.place();
    const [row] = await owner((tx) => tx`select o.id, o.total, i.id as item, i.variant_id as variant from orders o
      join order_items i on i.order_id = o.id where o.order_number = ${n}`);
    await asGuest(a.g, (tx) => shop.payTest(tx, n, true));
    for (const to of ['packed', 'handed_to_courier', 'delivered']) await owner((tx) => advance(tx, row!.id, to));
    const ask = async (type: 'return_faulty' | 'exchange') => {
      await asGuest(a.g, (tx) => shop.requestChange(tx, n, type, 'Does not work'));
      const [r] = await owner((tx) => tx`select id from order_change_requests where order_id = ${row!.id} and status = 'pending'`);
      await owner((tx) => decide(tx, r!.id, true));
      return r!.id as string;
    };
    const back = (id: string, good: number, damaged: number, send: string | null = null) =>
      owner((tx) => receiveBack(tx, id, [{ item: row!.item, good, damaged, send }]));

    const first = await ask('return_faulty');
    expect(await status(a.g, n)).toMatchObject({ payment: 'paid_test' });
    await expect(back(first, 4, 0)).rejects.toThrow('too_many');
    await back(first, 0, 1);
    await expect(back(first, 1, 0)).rejects.toThrow('not_allowed');
    const [owed] = await owner((tx) => tx`select payment_status as payment, refund_amount * 3 as three, total from orders where id = ${row!.id}`);
    expect(owed).toMatchObject({ payment: 'refund_due' });
    expect(Number(owed!.three)).toBe(Number(owed!.total));
    // The damaged piece is on the shelf but cannot be sold.
    expect(await stock('NJ1010-STD')).toMatchObject({ on_hand: before.on_hand - 2, reserved: before.reserved });

    // One goes back to stock and the same item goes out again.
    await back(await ask('exchange'), 1, 0, row!.variant);
    expect(await stock('NJ1010-STD')).toMatchObject({ on_hand: before.on_hand - 2 });
    await expect(back(await ask('exchange'), 1, 0, row!.variant)).rejects.toThrow('too_many');
  });

  it('cancels a packed order only when approved', async () => {
    const before = await stock('NJ1010-STD');
    const a = await order('NJ1010-STD');
    const n = await a.place();
    await asGuest(a.g, (tx) => shop.payTest(tx, n, true));
    const [row] = await owner((tx) => tx`select id from orders where order_number = ${n}`);
    await owner((tx) => advance(tx, row!.id, 'packed'));
    await asGuest(a.g, (tx) => shop.requestChange(tx, n, 'cancel', 'Please cancel'));
    const [req] = await owner((tx) => tx`select id from order_change_requests where order_id = ${row!.id}`);
    await owner((tx) => decide(tx, req!.id, true));
    expect(await status(a.g, n)).toMatchObject({ status: 'cancelled', payment: 'refund_due' });
    expect((await stock('NJ1010-STD')).reserved).toBe(before.reserved);
  });
});

describe('wishlist', () => {
  it('shares by link until revoked', async () => {
    const g = guest();
    await asGuest(g, (tx) => shop.toggleWishlist(tx, g, 'NJ1001'));
    const token = await asGuest(g, (tx) => shop.shareWishlist(tx, g));
    expect(await asGuest(guest(), (tx) => shop.sharedCodes(tx, token))).toEqual(['NJ1001']);
    expect(await asGuest(guest(), shop.wishlistCodes)).toEqual([]);
    await asGuest(g, shop.revokeShares);
    expect(await asGuest(guest(), (tx) => shop.sharedCodes(tx, token))).toEqual([]);
  });
});

describe('unpaid orders', () => {
  it('allows one at a time, so stock cannot be locked by ordering again', async () => {
    const a = await order('NJ1011-STD');
    await a.place();
    await asGuest(a.g, (tx) => shop.addToCart(tx, a.g, 'NJ1011-STD', 1));
    const delivery = { contact: a.contact, name: 'Test Buyer', district: 'Kathmandu', address: 'Test Marg 1' };
    await expect(asGuest(a.g, async (tx) => shop.placeOrder(tx, randomUUID(), delivery, (await shop.cart(tx)).total)))
      .rejects.toThrow('unpaid_order');
  });
});

describe('sales bills', () => {
  it('writes one numbered bill when an order is paid, then records the money', async () => {
    const o = await order('NJ1001-STD');
    const n = await o.place();
    await asGuest(o.g, (tx) => shop.payTest(tx, String(n), true));
    const [b] = await owner((tx) => tx`select b.number, b.total, b.order_id, jsonb_array_length(b.lines) as lines
      from sales_bills b join orders x on x.id = b.order_id where x.order_number = ${n}`);
    expect(b!.lines).toBe(1);
    await owner((tx) => books.recordReceived(tx, 'developer', b!.order_id, 'bank', 'TXN-1', '2027-01-01'));
    const row = (await owner((tx) => books.bookRows(tx, 'sales', 1))).find((r) => r.order === b!.order_id)!;
    expect(row.received).toContain('TXN-1');
    expect((await owner((tx) => books.bill(tx, b!.number)))!.total).toBe(b!.total);
  });
});
