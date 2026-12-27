import 'server-only';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { testLoginEnabled } from '../owner/session';
import { asGuest, sha, type Tx } from './db';

/** Test checkout: fake payments and on-screen codes. Same rule as the owner test login: local only. */
export const testShop = () =>
  testLoginEnabled({ ...process.env, OWNER_TEST_LOGIN: process.env.SHOP_TEST_MODE });

const COOKIE = 'guest';
const valid = (v?: string) => (v && /^[\w-]{43}$/.test(v) ? v : null);

/** Reading never creates a cookie; only an action does. */
export async function readGuest<T>(work: (tx: Tx, guest: string) => Promise<T>) {
  const token = valid((await cookies()).get(COOKIE)?.value);
  const guest = token ? sha(token) : 'nobody';
  return asGuest(guest, (tx) => work(tx, guest));
}

export async function writeGuest<T>(work: (tx: Tx, guest: string) => Promise<T>) {
  const jar = await cookies();
  let token = valid(jar.get(COOKIE)?.value);
  if (!token) {
    token = randomBytes(32).toString('base64url');
    jar.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 90,
      secure: (process.env.SITE_URL ?? '').startsWith('https:') });
  }
  const guest = sha(token);
  return asGuest(guest, (tx) => work(tx, guest));
}
