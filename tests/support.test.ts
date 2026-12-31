import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { asOwner } from '@/lib/owner/db';
import { advance } from '@/lib/owner/orders';
import { report } from '@/lib/owner/reports';
import * as ownerSupport from '@/lib/owner/support';
import { asGuest, sha } from '@/lib/shop/db';
import * as shop from '@/lib/shop/orders';
import * as support from '@/lib/support/cases';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const guest = () => sha(randomUUID());
const phone = () => `+97796${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;
const owner = <T>(work: Parameters<typeof asOwner<T>>[1]) => asOwner('developer', work);

async function verified(g: string, contact = phone()) {
  const code = await asGuest(g, (tx) => shop.requestCode(tx, g, contact));
  await asGuest(g, (tx) => shop.verifyCode(tx, g, contact, code));
  return contact;
}

describe('reviews', () => {
  it('only a buyer of a delivered item can review, and it shows after approval', async () => {
    const g = guest();
    const contact = await verified(g);
    await asGuest(g, (tx) => shop.addToCart(tx, g, 'NJ1014-STD', 1));
    const n = await asGuest(g, async (tx) => shop.placeOrder(tx, randomUUID(),
      { contact, name: 'Test Buyer', district: 'Kathmandu', address: 'Test Marg 1' }, (await shop.cart(tx)).total));
    await asGuest(g, (tx) => shop.payTest(tx, n, true));
    const [row] = await owner((tx) => tx`select o.id, i.id as item from orders o join order_items i on i.order_id = o.id where o.order_number = ${n}`);
    const review = (key: string) => asGuest(key, (tx) => support.submitReview(tx, row!.item, 2, 'Too small for me'));
    await expect(review(g)).rejects.toThrow('not_allowed');
    for (const step of ['packed', 'handed_to_courier', 'delivered']) await owner((tx) => advance(tx, row!.id, step));
    await expect(review(guest())).rejects.toThrow('not_allowed');
    await review(g);
    const code = 'NJ1014';
    expect((await support.productFeedback(code)).count).toBe(0);
    const [r] = await owner((tx) => tx`select id from product_reviews where order_item_id = ${row!.item}`);
    await expect(owner((tx) => ownerSupport.decideReview(tx, 'developer', r!.id, false, null))).rejects.toThrow('need_reason');
    await owner((tx) => ownerSupport.decideReview(tx, 'developer', r!.id, true, null));
    expect((await support.productFeedback(code)).count).toBe(1);
    // Editing needs approval again.
    await review(g);
    expect((await support.productFeedback(code)).count).toBe(0);
    // Status changes queued one message each.
    const messages = await owner((tx) => tx`select event from outbox where order_id = ${row!.id}`);
    expect(messages.map((m) => m.event).sort()).toEqual(['confirmed', 'delivered', 'handed_to_courier']);
    expect((await owner(report)).sales.orders).toBeGreaterThan(0);
  });

  it('publishes a question only with an answer', async () => {
    const g = guest();
    await asGuest(g, (tx) => support.ask(tx, g, 'NJ1102', 'Is it cotton?'));
    expect((await support.productFeedback('NJ1102')).questions).toEqual([]);
  });
});

describe('support cases', () => {
  it('needs a proven contact, stays private, and reopens on a further reply', async () => {
    const g = guest();
    const contact = phone();
    const open = () => asGuest(g, (tx) => support.openCase(tx, contact, 'safety', 'Broken part', 'It cut my hand'));
    await expect(open()).rejects.toThrow('not_verified');
    await verified(g, contact);
    const ref = await open();
    expect(await asGuest(guest(), (tx) => support.myCase(tx, ref))).toBeNull();
    await expect(asGuest(guest(), (tx) => support.replyCase(tx, ref, 'hi'))).rejects.toThrow('missing');
    await owner((tx) => ownerSupport.reply(tx, ref, 'Sorry. We are checking.', 'resolved'));
    await asGuest(g, (tx) => support.replyCase(tx, ref, 'Not solved'));
    const found = await asGuest(g, (tx) => support.myCase(tx, ref));
    expect(found?.status).toBe('reopened');
    expect(found?.messages).toHaveLength(3);
    const [c] = await owner((tx) => tx`select due_at - received_at = interval '15 days' as ok from support_cases where reference = ${ref}`);
    expect(c!.ok).toBe(true);
  });
});
