import { Refused } from './db';

const read = (f: FormData, key: string) => String(f.get(key) ?? '').normalize('NFC').trim();
export function text(f: FormData, key: string, { min = 1, max = 200 } = {}) {
  const v = read(f, key);
  if (v.length < min || v.length > max) throw new Refused('invalid');
  return v;
}
export const optional = (f: FormData, key: string, max = 2000) => text(f, key, { min: 0, max }) || null;
export function whole(f: FormData, key: string, max = 100_000) {
  const v = read(f, key);
  if (!/^\d{1,6}$/.test(v) || +v > max) throw new Refused('invalid');
  return +v;
}
/** Kept as a decimal string: money is never a floating point number. */
export function money(f: FormData, key: string) {
  const v = read(f, key);
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(v) || Number(v) <= 0) throw new Refused('invalid');
  return v;
}
export function uuid(f: FormData, key: string) {
  const v = read(f, key);
  if (!/^[0-9a-f-]{36}$/i.test(v)) throw new Refused('invalid');
  return v;
}
export function oneOf<T extends string>(f: FormData, key: string, allowed: readonly T[]) {
  const v = read(f, key) as T;
  if (!allowed.includes(v)) throw new Refused('invalid');
  return v;
}
