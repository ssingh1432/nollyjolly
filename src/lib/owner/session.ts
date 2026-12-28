import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Actor } from './db';

/**
 * LOCAL TEST STAND-IN, not real sign-in: no password or authenticator code.
 * It works only when switched on and when both the database and the site are on this computer.
 */
export function testLoginEnabled(env: Record<string, string | undefined> = process.env) {
  const local = (url = '') => {
    try { return ['localhost', '127.0.0.1'].includes(new URL(url).hostname); } catch { return false; }
  };
  return env.OWNER_TEST_LOGIN === 'true' && local(env.OWNER_DATABASE_URL) && local(env.SITE_URL)
    && [env.DATABASE_URL, env.SHOP_DATABASE_URL, env.PUBLIC_DATABASE_URL].every((url) => !url || local(url));
}

const globalForKey = globalThis as unknown as { ownerKey?: Buffer };
const key = () => (globalForKey.ownerKey ??= randomBytes(32));
const sign = (body: string) => createHmac('sha256', key()).update(body).digest('base64url');
export const LIFETIME_MS = 12 * 60 * 60 * 1000;

export function issue(actor: Actor, now = Date.now()) {
  const body = `${actor}.${now + LIFETIME_MS}`;
  return `${body}.${sign(body)}`;
}

export function read(token: string | undefined, now = Date.now()): Actor | null {
  const [actor, expires, mac] = (token ?? '').split('.');
  if (!mac) return null;
  const expected = Buffer.from(sign(`${actor}.${expires}`));
  const given = Buffer.from(mac);
  if (given.length !== expected.length || !timingSafeEqual(given, expected) || Number(expires) < now) return null;
  return actor === 'business_owner' || actor === 'developer' ? actor : null;
}
