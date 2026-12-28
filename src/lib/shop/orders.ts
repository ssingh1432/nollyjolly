import 'server-only';
import { randomInt, randomBytes } from 'node:crypto';
import { asGuest, Refused, sha, type Tx } from './db';

export const DISTRICTS = ['Kathmandu', 'Lalitpur', 'Bhaktapur'] as const;
export const REQUEST_TYPES = ['cancel', 'address_change', 'return_faulty', 'exchange', 'change_of_mind'] as const;

/** Nepal mobile number or email, normalised. */
export function contact(raw: string) {
  const value = raw.trim().toLowerCase().replace(/[\s-]/g, '');
  const phone = /^(?:\+?977)?(9[678]\d{8})$/.exec(value)?.[1];
  if (phone) return `+977${phone}`;
  if (value.length <= 120 && /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(value)) return value;
  throw new Refused('bad_contact');
}

export async function addToCart(tx: Tx, guest: string, sku: string, quantity: number) {
  const [v] = await tx`select v.id, p.max_per_order as max,
      coalesce((select sum(c.quantity) from cart_items c join product_variants o on o.id = c.variant_id
        where o.product_id = p.id), 0)::int as already
    from product_variants v join products p on p.id = v.product_id
    where v.sku = ${sku} and p.publication_state = 'published'`;
  if (!v) throw new Refused('unavailable');
  if (quantity < 1 || v.already + quantity > v.max) throw new Refused('limit');
  await tx`insert into cart_items (guest_hash, variant_id, quantity) values (${guest}, ${v.id}, ${quantity})
    on conflict (guest_hash, variant_id) do update set quantity = cart_items.quantity + excluded.quantity`;
}

/** Quantity 0 removes the line. */
export async function setQuantity(tx: Tx, variant: string, quantity: number) {
  if (quantity === 0) { await tx`delete from cart_items where variant_id = ${variant}`; return; }
  const [p] = await tx`select p.max_per_order as max from product_variants v join products p on p.id = v.product_id where v.id = ${variant}`;
  if (!p || quantity > p.max) throw new Refused('limit');
  await tx`update cart_items set quantity = ${quantity} where variant_id = ${variant}`;
}

/** Cart prices are indicative: place_order calculates them again. */
export async function cart(tx: Tx, lang = 'en') {
  const rows = await tx<{ variant: string; code: string; name: string; quantity: number; price: string | null; line: string | null; available: boolean }[]>`
    select c.variant_id as variant, p.product_code as code, coalesce(tr.name, t.name) as name, c.quantity, vp.selling_price as price,
      vp.selling_price * c.quantity as line,
      (vp.selling_price is not null and p.publication_state = 'published' and can_supply(v.id, c.quantity)) as available
    from cart_items c join product_variants v on v.id = c.variant_id join products p on p.id = v.product_id
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    left join product_translations tr on tr.product_id = p.id and tr.language_code = ${lang}
    left join variant_prices vp on vp.variant_id = v.id
    order by c.added_at`;
  const [sum] = await tx`select coalesce(sum(vp.selling_price * c.quantity), 0)::numeric(18,4) as total
    from cart_items c join variant_prices vp on vp.variant_id = c.variant_id`;
  return { lines: [...rows], total: sum!.total as string };
}

/** Returns the code so that TEST mode can show it; a real provider would send it instead. */
export async function requestCode(tx: Tx, guest: string, to: string, source: string | null = null) {
  const [last] = await tx`select 1 from guest_verifications
    where contact = ${to} and code_hash <> '' and created_at > now() - interval '60 seconds'`;
  if (last) throw new Refused('wait_minute');
  const [recent] = await tx`select count(*)::int as n from guest_verifications where created_at > now() - interval '1 hour'`;
  const [limit] = await tx`select code_allowed(${to}, ${source}) as ok`;
  if (recent!.n >= 5 || !limit!.ok) throw new Refused('too_many');
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await tx`insert into guest_verifications (guest_hash, contact, code_hash, expires_at, source)
    values (${guest}, ${to}, ${sha(guest + code)}, now() + interval '10 minutes', ${source})`;
  return code;
}

/** Returns false for a wrong code. It must not throw, or the attempt count would roll back. */
export async function verifyCode(tx: Tx, guest: string, to: string, code: string) {
  const [v] = await tx`update guest_verifications set attempts = attempts + 1
    where id = (select id from guest_verifications where contact = ${to} and expires_at > now() and verified_at is null
      order by created_at desc limit 1) and attempts < 5 returning id, code_hash`;
  if (!v || v.code_hash !== sha(guest + code)) return false;
  await tx`update guest_verifications set verified_at = now() where id = ${v.id}`;
  return true;
}

export async function isVerified(tx: Tx, to: string) {
  const [v] = await tx`select 1 from guest_verifications where contact = ${to} and verified_at > now() - interval '30 minutes'`;
  return Boolean(v);
}

/** Proven in this browser recently enough to sign in without another code. */
export async function justVerified(tx: Tx, to: string) {
  const [v] = await tx`select 1 from guest_verifications where contact = ${to} and code_hash <> ''
    and verified_at > now() - interval '10 minutes'`;
  return Boolean(v);
}
export const cartCount = async (tx: Tx) =>
  (await tx`select coalesce(sum(quantity), 0)::int as n from cart_items`)[0]!.n as number;

export interface Delivery { contact: string; name: string; district: string; address: string }

export async function placeOrder(tx: Tx, key: string, d: Delivery, expectedTotal: string) {
  const [r] = await tx`select place_order(${key}, ${d.contact}, ${d.name}, ${d.district}, ${d.address}, ${expectedTotal}) as number`;
  return String(r!.number);
}

export const payTest = async (tx: Tx, number: string, success: boolean) => { await tx`select pay_test(${number}, ${success})`; };

export async function requestChange(tx: Tx, number: string, type: (typeof REQUEST_TYPES)[number], reason: string) {
  const [r] = await tx`select request_change(${number}, ${type}, ${reason}) as result`;
  return r!.result as string;
}

export const listOrders = (tx: Tx) => tx`select order_number as number, total, order_status as status, payment_status as payment
  from orders order by placed_at desc limit 50`;

export async function getOrder(tx: Tx, number: string) {
  await tx`select release_expired_holds()`;
  const [o] = await tx`select id, order_number as number, order_status as status, payment_status as payment,
      fulfilment_status as fulfilment, total, contact, recipient_name as name, district, address_line as address,
      to_char(hold_expires_at at time zone 'Asia/Kathmandu', 'HH24:MI') as hold_until
    from orders where order_number = ${number}`;
  if (!o) return null;
  const items = await tx`select id, name_snapshot as name, quantity, unit_price as price, returnable from order_items where order_id = ${o.id}`;
  const requests = await tx`select id, request_type as type, status from order_change_requests where order_id = ${o.id} order by created_at`;
  return { ...o, items: [...items], requests: [...requests] };
}

/** Opens an order on another device after the same contact has been proven there. */
export async function claimOrders(tx: Tx, number: string, to: string) {
  if (!(await isVerified(tx, to))) throw new Refused('not_verified');
  const [r] = await tx`select claim_order(${number}, ${to}) as ok`;
  if (!r!.ok) throw new Refused('missing');
}

export async function toggleWishlist(tx: Tx, guest: string, code: string) {
  const [p] = await tx`select id from products where product_code = ${code}`;
  if (!p) throw new Refused('unavailable');
  const gone = await tx`delete from wishlist_items where product_id = ${p.id} returning 1`;
  if (!gone.length) await tx`insert into wishlist_items (guest_hash, product_id) values (${guest}, ${p.id})`;
}

export const wishlistCodes = async (tx: Tx) =>
  (await tx`select p.product_code as code from wishlist_items w join products p on p.id = w.product_id order by w.added_at desc`)
    .map((r) => r.code as string);

/** A new link replaces the old one. Only its hash is stored. */
export async function shareWishlist(tx: Tx, guest: string) {
  const token = randomBytes(24).toString('base64url');
  await revokeShares(tx);
  await tx`insert into wishlist_shares (token_hash, guest_hash) values (${sha(token)}, ${guest})`;
  return token;
}
export const revokeShares = async (tx: Tx) => { await tx`update wishlist_shares set revoked_at = now() where revoked_at is null`; };
export const sharedCodes = async (tx: Tx, token: string) =>
  (await tx`select product_code as code from shared_wishlist(${sha(token)})`).map((r) => r.code as string);
