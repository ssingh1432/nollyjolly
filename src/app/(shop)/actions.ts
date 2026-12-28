'use server';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { clientAddress } from '@/lib/client-address';
import { secureCookies } from '@/lib/cookie-security';
import { allow } from '@/lib/rate-limit';
import { Refused, sha } from '@/lib/shop/db';
import * as accounts from '@/lib/account/accounts';
import * as shop from '@/lib/shop/orders';
import * as support from '@/lib/support/cases';
import { endSession, sessionToken, startSession, testShop, writeGuest } from '@/lib/shop/session';

const read = (f: FormData, key: string, max = 500) => String(f.get(key) ?? '').trim().slice(0, max);
const num = (f: FormData, key: string) => {
  const v = read(f, key, 12);
  if (!/^\d{1,9}$/.test(v)) throw new Refused('invalid');
  return v;
};
const id = (f: FormData, key: string) => {
  const v = read(f, key, 36);
  if (!/^[0-9a-f-]{36}$/i.test(v)) throw new Refused('invalid');
  return v;
};
/** Only paths on this site may be returned to. */
const back = (f: FormData, fallback: string) => {
  const path = read(f, 'back', 200);
  return /^\/(?![/\\])[\w\-/]*$/.test(path) ? path : fallback;
};

async function requireSession() {
  const token = await sessionToken();
  if (!token) throw new Refused('sign_in_again');
  return token;
}

/** Posts per hour from one trusted address. Kept in memory only; the database caps hold without it. */
async function limitPosts(kind: 'question' | 'reply', limit: number) {
  const address = clientAddress(await headers());
  if (address && !allow(`${kind}:${address}`, limit, 3_600_000)) throw new Refused('too_many_cases');
}

async function run(to: string, work: () => Promise<string | void>) {
  let target: string;
  try {
    target = (await work()) ?? `${to}?done=1`;
  } catch (error) {
    if (!(error instanceof Refused)) console.error('shop action failed', to, (error as Error).message);
    target = `${to}?error=${error instanceof Refused ? error.message : 'failed'}`;
  }
  redirect(target);
}

export async function addToCart(f: FormData) {
  await run(back(f, '/cart'), async () => {
    await writeGuest((tx, g) => shop.addToCart(tx, g, read(f, 'sku', 40), +num(f, 'quantity')));
    return '/cart?done=1';
  });
}
export async function setQuantity(f: FormData) {
  await run('/cart', () => writeGuest((tx) => shop.setQuantity(tx, id(f, 'variant'), +num(f, 'quantity'))));
}
export async function toggleWishlist(f: FormData) {
  await run(back(f, '/wishlist'), () => writeGuest((tx, g) => shop.toggleWishlist(tx, g, read(f, 'code', 12))));
}
export async function toggleCompare(f: FormData) {
  await run(back(f, '/compare'), async () => {
    const code = read(f, 'code', 12);
    if (!/^NJ\d{4,}$/.test(code)) throw new Refused('invalid');
    const jar = await cookies();
    const list = (jar.get('compare')?.value ?? '').split('.').filter(Boolean);
    const next = list.includes(code) ? list.filter((c) => c !== code) : [...list, code];
    if (next.length > 3) throw new Refused('compare_full');
    jar.set('compare', next.join('.'), { sameSite: 'lax', path: '/', httpOnly: true, secure: secureCookies() });
  });
}
export async function shareList() {
  // The token is shown once, in the address of the owner's own page.
  await run('/wishlist', async () => `/wishlist?link=${await writeGuest((tx, g) => shop.shareWishlist(tx, g))}`);
}
export async function stopSharing() {
  await run('/wishlist', () => writeGuest((tx) => shop.revokeShares(tx)));
}

/** `back` is /checkout, /find-order, /sign-in or /account; the verified contact travels in a short-lived cookie. */
export async function sendCode(f: FormData) {
  const to = back(f, '/checkout');
  await run(to, async () => {
    if (!testShop()) throw new Refused('not_allowed');
    const contact = shop.contact(read(f, 'contact', 120));
    const address = clientAddress(await headers());
    const code = await writeGuest((tx, g) => shop.requestCode(tx, g, contact, address && sha(address)));
    const jar = await cookies();
    const options = { httpOnly: true, sameSite: 'strict' as const, path: '/', maxAge: 1800, secure: secureCookies() };
    jar.set('contact', contact, options);
    jar.set('test_code', code, { ...options, maxAge: 600 });
    return to;
  });
}
export async function verifyCode(f: FormData) {
  const to = back(f, '/checkout');
  await run(to, async () => {
    const jar = await cookies();
    const contact = jar.get('contact')?.value ?? '';
    if (!(await writeGuest((tx, g) => shop.verifyCode(tx, g, contact, read(f, 'code', 6))))) throw new Refused('wrong_code');
    jar.delete('test_code');
    // On the sign-in page a correct code signs in; on the account page it adds the contact.
    if (to === '/sign-in') {
      await startSession(contact);
      return '/account?done=1';
    }
    if (to === '/account') {
      const token = await requireSession();
      await writeGuest((tx) => accounts.addContact(tx, contact, token));
      jar.delete('contact');
    }
    return to === '/account' ? '/account?done=1' : to;
  });
}
export async function placeOrder(f: FormData) {
  await run('/checkout', async () => {
    if (!testShop()) throw new Refused('not_allowed');
    const district = read(f, 'district', 20);
    const name = read(f, 'name', 100);
    const address = read(f, 'address', 200);
    if (!(shop.DISTRICTS as readonly string[]).includes(district) || name.length < 2 || address.length < 5) throw new Refused('invalid');
    const typed = (await cookies()).get('contact')?.value;
    const number = await writeGuest(async (tx) => {
      const contact = typed ?? (await accounts.myContact(tx)) ?? '';
      await accounts.useMyContact(tx, contact);
      return shop.placeOrder(tx, id(f, 'key'), { contact, name, district, address }, read(f, 'total', 20));
    });
    return `/orders/${number}`;
  });
}
export async function payTest(f: FormData) {
  const number = String(f.get('number')).replace(/\D/g, '').slice(0, 12);
  await run(`/orders/${number}`, async () => {
    if (!testShop()) throw new Refused('not_allowed');
    const success = f.get('outcome') === 'success';
    await writeGuest((tx) => shop.payTest(tx, num(f, 'number'), success));
    if (!success) return `/orders/${number}?error=pay_failed`;
  });
}
export async function requestChange(f: FormData) {
  const number = String(f.get('number')).replace(/\D/g, '').slice(0, 12);
  await run(`/orders/${number}`, async () => {
    const type = shop.REQUEST_TYPES.find((t) => t === read(f, 'type', 20));
    const reason = read(f, 'reason');
    if (!type || (type !== 'cancel' && reason.length < 3) || (type === 'address_change' && (reason.length < 5 || reason.length > 200))) throw new Refused('invalid');
    await writeGuest((tx) => shop.requestChange(tx, num(f, 'number'), type, reason || 'Cancelled by customer'));
  });
}
export async function claimOrder(f: FormData) {
  await run('/find-order', async () => {
    const contact = (await cookies()).get('contact')?.value ?? '';
    const number = num(f, 'number');
    await writeGuest((tx) => shop.claimOrders(tx, number, contact));
    return `/orders/${number}`;
  });
}

export async function saveProfile(f: FormData) {
  await run('/account', async () => {
    await requireSession();
    const language = read(f, 'language', 2);
    if (!['en', 'ne', 'hi'].includes(language)) throw new Refused('invalid');
    await writeGuest((tx) => accounts.saveProfile(tx, read(f, 'name', 100), language));
    (await cookies()).set('lang', language, { path: '/', maxAge: 31536000, sameSite: 'lax', secure: secureCookies() });
  });
}
export async function signOut() {
  await run('/sign-in', async () => {
    const token = await requireSession();
    await writeGuest((tx) => accounts.signOut(tx, token));
    await endSession();
  });
}
export async function revokeSession(f: FormData) {
  await run('/account', async () => {
    await requireSession();
    await writeGuest((tx) => accounts.revoke(tx, id(f, 'id')));
  });
}
export async function revokeOtherSessions() {
  await run('/account', async () => {
    const token = await requireSession();
    await writeGuest((tx) => accounts.revokeOthers(tx, token));
  });
}
export async function removeContact(f: FormData) {
  await run('/account', async () => {
    const token = await requireSession();
    await writeGuest((tx) => accounts.removeContact(tx, read(f, 'contact', 120), token));
  });
}
export async function closeAccount(f: FormData) {
  await run('/account', async () => {
    const token = await requireSession();
    if (read(f, 'confirm') !== 'on') throw new Refused('invalid');
    await writeGuest((tx) => accounts.closeAccount(tx, token));
    await endSession();
    return '/sign-in?done=1';
  });
}

export async function askQuestion(f: FormData) {
  await run(back(f, '/'), async () => {
    const body = read(f, 'body');
    if (body.length < 5) throw new Refused('invalid');
    await limitPosts('question', 5);
    await writeGuest((tx, g) => support.ask(tx, g, read(f, 'code', 12), body));
  });
}
export async function submitReview(f: FormData) {
  const number = String(f.get('number')).replace(/\D/g, '').slice(0, 12);
  await run(`/orders/${number}`, async () => {
    const rating = +num(f, 'rating');
    const body = read(f, 'body', 1000);
    if (rating < 1 || rating > 5 || body.length < 3) throw new Refused('invalid');
    await writeGuest((tx) => support.submitReview(tx, id(f, 'item'), rating, body));
  });
}
export async function appealReview(f: FormData) {
  const number = String(f.get('number')).replace(/\D/g, '').slice(0, 12);
  await run(`/orders/${number}`, async () => {
    const text = read(f, 'body');
    if (text.length < 3) throw new Refused('invalid');
    await writeGuest((tx) => support.appealReview(tx, id(f, 'item'), text));
  });
}
export async function openCase(f: FormData) {
  await run('/support', async () => {
    const category = support.CATEGORIES.find((c) => c === read(f, 'category', 20));
    const subject = read(f, 'subject', 120);
    const body = read(f, 'body', 2000);
    if (!category || subject.length < 3 || !body) throw new Refused('invalid');
    const typed = (await cookies()).get('contact')?.value;
    const reference = await writeGuest(async (tx) => {
      const contact = typed ?? (await accounts.myContact(tx)) ?? '';
      await accounts.useMyContact(tx, contact);
      return support.openCase(tx, contact, category, subject, body);
    });
    return `/support/${reference}?done=1`;
  });
}
export async function replyCase(f: FormData) {
  const reference = String(f.get('reference')).replace(/\D/g, '').slice(0, 12);
  await run(`/support/${reference}`, async () => {
    const body = read(f, 'body', 2000);
    if (!body) throw new Refused('invalid');
    await limitPosts('reply', 20);
    await writeGuest((tx) => support.replyCase(tx, num(f, 'reference'), body));
  });
}

/** For someone who proved their contact moments ago, for example at checkout. */
export async function signInVerified() {
  await run('/sign-in', async () => {
    const contact = (await cookies()).get('contact')?.value ?? '';
    if (!testShop()) throw new Refused('not_allowed');
    await startSession(contact);
    return '/account?done=1';
  });
}
