import 'server-only';
import { Refused, type Tx } from './db';

export interface OrderItem { name: string; size: string; sku: string; quantity: number; price: string }
export interface OwnerOrder {
  id: string; number: string; total: string; payment: string; fulfilment: string; status: string;
  name: string; address: string; contact: string; placed: string; items: OrderItem[];
  attempts: number; refund: string | null;
}
export const PAGE = 20;

/** One query for every screen that shows an order, so what was bought is never left out. */
const select = (tx: Tx) => tx`
  select o.id, o.order_number as number, o.total, o.payment_status as payment, o.fulfilment_status as fulfilment,
    o.order_status as status, o.delivery_attempts as attempts, o.refund_reference as refund, o.recipient_name as name, o.address_line || ', ' || o.district as address, o.contact,
    to_char(o.placed_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD HH24:MI') as placed, count(*) over()::int as found,
    (select coalesce(json_agg(json_build_object('name', i.name_snapshot, 'size', v.variant_label, 'sku', i.sku_snapshot,
        'quantity', i.quantity, 'price', i.unit_price::text) order by i.sku_snapshot), '[]'::json)
      from order_items i join product_variants v on v.id = i.variant_id where i.order_id = o.id) as items
  from orders o`;

export async function openOrders(tx: Tx) {
  await tx`select release_expired_holds()`;
  const orders = await tx<OwnerOrder[]>`${select(tx)} where o.order_status in ('confirmed','processing') order by o.placed_at limit 100`;
  const requests = await tx`select r.id, r.request_type as type, r.reason, o.order_number as number,
      o.address_line as "oldAddress", o.district
    from order_change_requests r join orders o on o.id = r.order_id where r.status = 'pending' order by r.created_at`;
  return { orders: [...orders], requests: [...requests] };
}

/** Delivered, failed and cancelled orders. A search also finds open ones. */
export async function findOrders(tx: Tx, q: string, page: number) {
  const rows = await tx<(OwnerOrder & { found: number })[]>`${select(tx)}
    where case when ${q} = '' then o.order_status in ('completed','cancelled')
      else strpos(lower(o.order_number::text || ' ' || o.recipient_name || ' ' || o.contact), lower(${q})) > 0 end
    order by o.placed_at desc limit ${PAGE} offset ${(page - 1) * PAGE}`;
  return { orders: [...rows], total: rows[0]?.found ?? 0 };
}

export async function orderDetail(tx: Tx, number: string) {
  const [order] = await tx<OwnerOrder[]>`${select(tx)} where o.order_number = ${number}`;
  if (!order) return null;
  const requests = await tx`select id, request_type as type, reason, status from order_change_requests
    where order_id = ${order.id} order by created_at`;
  return { order, requests: [...requests] };
}

/** The database decides what is allowed; a refusal leaves the rest of the transaction usable. */
async function step(tx: Tx, run: (sp: Tx) => PromiseLike<unknown>) {
  try {
    await tx.savepoint(async (sp) => { await run(sp); });
  } catch (error) {
    if ((error as Error).message.startsWith('shop:')) throw new Refused('not_allowed');
    throw error;
  }
}

export const advance = (tx: Tx, order: string, to: string) => step(tx, (sp) => sp`select advance_order(${order}, ${to})`);
export const refunded = (tx: Tx, order: string, reference: string) => step(tx, (sp) => sp`select mark_refunded(${order}, ${reference})`);
export const decide = (tx: Tx, id: string, accept: boolean) => step(tx, (sp) => sp`select decide_request(${id}, ${accept})`);
