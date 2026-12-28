import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import * as accounts from '@/lib/account/accounts';
import * as staff from '@/lib/owner/staff';
import { code, match } from '@/lib/owner/totp';
import { asGuest, sha } from '@/lib/shop/db';
import * as shop from '@/lib/shop/orders';

process.env.DATABASE_URL ??= 'postgres://postgres:postgres@127.0.0.1:5432/nollyjolly';
const guest = () => sha(randomUUID());
const phone = () => `+97797${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;

async function prove(key: string, contact: string) {
  const c = await asGuest(key, (tx) => shop.requestCode(tx, key, contact));
  expect(await asGuest(key, (tx) => shop.verifyCode(tx, key, contact, c))).toBe(true);
}
async function login(contact = phone(), g = guest()) {
  await prove(g, contact);
  const token = await asGuest(g, (tx) => accounts.signIn(tx, contact, 'test'));
  const id = await asGuest('nobody', (tx) => accounts.sessionAccount(tx, token));
  return { contact, token, key: `acct:${id}` };
}
const as = <T>(key: string, work: Parameters<typeof asGuest<T>>[1]) => asGuest(key, work);

describe('customer accounts', () => {
  it('needs a fresh code, used once', async () => {
    const g = guest();
    const contact = phone();
    await expect(as(g, (tx) => accounts.signIn(tx, contact, 'test'))).rejects.toThrow('not_verified');
    await prove(g, contact);
    await as(g, (tx) => accounts.signIn(tx, contact, 'test'));
    await expect(as(g, (tx) => accounts.signIn(tx, contact, 'test'))).rejects.toThrow('not_verified');
  });

  it('keeps the guest cart and wishlist, and shows them only to that account', async () => {
    const g = guest();
    await as(g, (tx) => shop.addToCart(tx, g, 'NJ1002-STD', 1));
    await as(g, (tx) => shop.toggleWishlist(tx, g, 'NJ1001'));
    const me = await login(phone(), g);
    expect((await as(me.key, shop.cart)).lines).toHaveLength(1);
    expect(await as(me.key, shop.wishlistCodes)).toEqual(['NJ1001']);
    expect((await as(g, shop.cart)).lines).toHaveLength(0);
    const other = await login();
    expect(await as(other.key, shop.wishlistCodes)).toEqual([]);
    expect((await as(other.key, (tx) => accounts.profile(tx, other.token)))?.contacts).toEqual([other.contact]);
  });

  it('orders without a new code, and links earlier guest orders by proven contact', async () => {
    const g = guest();
    const contact = phone();
    await prove(g, contact);
    await as(g, (tx) => shop.addToCart(tx, g, 'NJ1005-STD', 1));
    const delivery = { contact, name: 'Test Buyer', district: 'Kathmandu', address: 'Test Marg 1' };
    const first = await as(g, async (tx) => shop.placeOrder(tx, randomUUID(), delivery, (await shop.cart(tx)).total));
    await as(g, (tx) => shop.payTest(tx, first, true));
    // A different browser signs in with the same contact.
    const me = await login(contact);
    expect(await as(me.key, (tx) => shop.getOrder(tx, first))).not.toBeNull();
    await as(me.key, (tx) => shop.addToCart(tx, me.key, 'NJ1005-STD', 1));
    await as(me.key, async (tx) => {
      expect(await accounts.useMyContact(tx, phone())).toBe(false);
      expect(await accounts.useMyContact(tx, contact)).toBe(true);
      await shop.placeOrder(tx, randomUUID(), delivery, (await shop.cart(tx)).total);
    });
  });

  it('signs out another device at once', async () => {
    const first = await login();
    // The same customer on another browser; the 60-second resend delay applies per browser.
    const second = await login(first.contact);
    expect(second.key).toBe(first.key);
    await as(second.key, (tx) => accounts.revokeOthers(tx, second.token));
    expect(await as('nobody', (tx) => accounts.sessionAccount(tx, first.token))).toBeNull();
    expect(await as('nobody', (tx) => accounts.sessionAccount(tx, second.token))).not.toBeNull();
  });

  it('never merges accounts, and keeps at least one contact', async () => {
    const a = await login();
    const b = await login();
    await prove(a.key, b.contact);
    await expect(as(a.key, (tx) => accounts.addContact(tx, b.contact, a.token))).rejects.toThrow('contact_taken');
    await expect(as(a.key, (tx) => accounts.removeContact(tx, a.contact, a.token))).rejects.toThrow('last_contact');
    const email = `${randomUUID()}@example.com`;
    await prove(a.key, email);
    await expect(as(a.key, (tx) => accounts.addContact(tx, email, b.token))).rejects.toThrow('sign_in_again');
    await as(a.key, (tx) => accounts.addContact(tx, email, a.token));
    await as(a.key, (tx) => accounts.removeContact(tx, a.contact, a.token));
  });

  it('closes the account and ends its sessions', async () => {
    const me = await login();
    await as(me.key, (tx) => accounts.closeAccount(tx, me.token));
    expect(await as('nobody', (tx) => accounts.sessionAccount(tx, me.token))).toBeNull();
  });
});

describe('staff second step', () => {
  it('matches the RFC 6238 example and refuses reuse', () => {
    const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
    expect(code(secret, 1)).toBe('287082');
    expect(match(secret, '287082', 0, 59_000)).toBe(1);
    expect(match(secret, '287082', 1, 59_000)).toBeNull();
  });

  it('opens a session only with the right code, and only once per code', async () => {
    const secret = (await staff.enrolment('developer'))!;
    expect(await staff.confirm('developer', 'abcdef')).toBeNull();
    const now = code(secret, Math.floor(Date.now() / 30_000));
    const token = (await staff.confirm('developer', now))!;
    expect(await staff.who(token)).toBe('developer');
    expect(await staff.confirm('developer', now)).toBeNull();
    await staff.end(token);
    expect(await staff.who(token)).toBeNull();
    expect(await staff.enrolment('developer')).toBeNull();
  });
});
