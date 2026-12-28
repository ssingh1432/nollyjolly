import 'server-only';
import { randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import * as accounts from '../account/accounts';
import { secureCookies } from '../cookie-security';
import { testLoginEnabled } from '../owner/session';
import { asGuest, sha, type Tx } from './db';

/** Test checkout: fake payments and on-screen codes. Same rule as the owner test login: local only. */
export const testShop = () =>
  testLoginEnabled({ ...process.env, OWNER_TEST_LOGIN: process.env.SHOP_TEST_MODE });

const COOKIE = 'guest';
const SESSION = 'session';
const YEAR = 60 * 60 * 24 * 365;
const valid = (v?: string) => (v && /^[\w-]{43}$/.test(v) ? v : null);
const options = (maxAge: number) => ({ httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge,
  secure: secureCookies() });

export const sessionToken = async () => valid((await cookies()).get(SESSION)?.value);

/** The signed-in account's key, checked with the server every time so sign-out elsewhere works. */
async function accountKey() {
  const token = await sessionToken();
  if (!token) return null;
  const id = await asGuest('nobody', (tx) => accounts.sessionAccount(tx, token));
  return id ? `acct:${id}` : null;
}

export const signedIn = async () => Boolean(await accountKey());

async function guestKey() {
  const token = valid((await cookies()).get(COOKIE)?.value);
  return token ? sha(token) : 'nobody';
}

/** Reading never creates a cookie; only an action does. */
export async function readGuest<T>(work: (tx: Tx, guest: string) => Promise<T>) {
  const guest = (await accountKey()) ?? (await guestKey());
  return asGuest(guest, (tx) => work(tx, guest));
}

export async function writeGuest<T>(work: (tx: Tx, guest: string) => Promise<T>) {
  const account = await accountKey();
  if (account) return asGuest(account, (tx) => work(tx, account));
  const jar = await cookies();
  if (!valid(jar.get(COOKIE)?.value)) jar.set(COOKIE, randomBytes(32).toString('base64url'), options(YEAR / 4));
  const guest = sha(jar.get(COOKIE)!.value);
  return asGuest(guest, (tx) => work(tx, guest));
}

export async function startSession(contact: string) {
  const device = (await headers()).get('user-agent') ?? 'Unknown device';
  const token = await writeGuest((tx) => accounts.signIn(tx, contact, device));
  const jar = await cookies();
  jar.set(SESSION, token, options(YEAR));
  jar.delete(COOKIE);
  jar.delete('contact');
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(SESSION);
  jar.delete('contact');
}
