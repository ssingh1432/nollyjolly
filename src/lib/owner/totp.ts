import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export const newSecret = () => [...randomBytes(32)].map((b) => ALPHABET[b & 31]).join('');

const decode = (secret: string) => {
  const bits = [...secret].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
};

/** RFC 6238: the 6-digit code for one 30-second step. */
export function code(secret: string, step: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac('sha1', decode(secret)).update(counter).digest();
  const value = mac.readUInt32BE(mac[mac.length - 1]! & 15) & 0x7fffffff;
  return String(value % 1_000_000).padStart(6, '0');
}

/** The matching step, allowing one step of clock drift and never one already used. */
export function match(secret: string, given: string, lastStep: number, now = Date.now()) {
  const current = Math.floor(now / 30_000);
  for (const step of [current - 1, current, current + 1]) {
    if (step > lastStep && given.length === 6 && timingSafeEqual(Buffer.from(code(secret, step)), Buffer.from(given))) return step;
  }
  return null;
}
