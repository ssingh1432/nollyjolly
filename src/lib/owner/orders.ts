import 'server-only';
import { Refused, type Tx } from './db';

export interface OrderItem { name: string; size: string; sku: string; quantity: number; price: string }
export interface OwnerOrder {
  id: string; number: string; total: string; payment: string; fulfilment: string; status: string;
  name: string; address: string; contact: string; placed: string; items: OrderItem[];
  attempts: number; refund: string | null; owed: string;
}
export const PAGE = 20;
export interface OpenRequest { id: string; number: string; type: string; reason: string; oldAddress: string; district: string }

/** One query for every screen that shows an order, so what was bought is never left out. */
const select = (tx: Tx) => tx`
  select o.id, o.order_number as number, o.total, o.payment_status as payment, o.fulfilment_status as fulfilment,
    o.order_status as status, o.delivery_attempts as attempts, o.refund_reference as refund, coalesce(o.refund_amount, o.total) as owed, o.recipient_name as name, o.address_line || ', ' || o.district as address, o.contact,
    to_char(o.placed_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD HH24:MI') as placed, count(*) over()::int as found,
    (select coalesce(json_agg(json_build_object('name', i.name_snapshot, 'size', v.variant_label, 'sku', i.sku_snapshot,
        'quantity', i.quantity, 'price', i.unit_price::text) order by i.sku_snapshot), '[]'::json)
      from order_items i join product_variants v on v.id = i.variant_id where i.order_id = o.id) as items
  from orders o`;

export async function openOrders(tx: Tx) {
  await tx`select release_expired_holds()`;
  const orders = await tx<OwnerOrder[]>`${select(tx)} where o.order_status in ('confirmed','processing') order by o.placed_at limit 100`;
  const requests = await tx<OpenRequest[]>`select r.id, r.request_type as type, r.reason, o.order_number as number,
      o.address_line as "oldAddress", o.district
    from order_change_requests r join orders o on o.id = r.order_id where r.status = 'pending' order by r.created_at`;
  // Money owed on cancelled and returned orders, which are no longer in the list above.
  const refunds = await tx<OwnerOrder[]>`${select(tx)} where o.payment_status = 'refund_due'
    and o.order_status not in ('confirmed','processing') order by o.placed_at limit 100`;
  return { orders: [...orders], refunds: [...refunds], requests: [...requests], returns: await openReturns(tx) };
}

export interface OpenReturn {
  id: string; number: string; type: string; reason: string;
  items: { id: string; variant: string; name: string; size: string; left: number; choices: { id: string; size: string; free: number }[] }[];
}

/** Approved returns and exchanges still waiting for the item. Replacements are the same product at the same price. */
export async function openReturns(tx: Tx, order: string | null = null) {
  const price = (v: unknown) => tx`(select selling_price from variant_prices where variant_id = ${v as never}
    and effective_from <= now() and (effective_until is null or effective_until > now()) limit 1)`;
  return [...await tx<OpenReturn[]>`
    select r.id, o.order_number as number, r.request_type as type, r.reason,
      (select coalesce(json_agg(json_build_object('id', i.id, 'variant', i.variant_id, 'name', i.name_snapshot, 'size', v.variant_label,
          'left', i.quantity - i.returned_quantity - i.exchanged_quantity,
          'choices', (select json_agg(json_build_object('id', n.id, 'size', n.variant_label, 'free',
              coalesce((select b.on_hand - b.reserved - b.damaged from inventory_balances b
                where b.variant_id = n.id and b.warehouse_id = i.warehouse_id), 0)) order by n.variant_label)
            from product_variants n where n.product_id = v.product_id
              and (n.id = v.id or ${price(tx`n.id`)} = ${price(tx`v.id`)}))) order by i.sku_snapshot), '[]'::json)
        from order_items i join product_variants v on v.id = i.variant_id
        where i.order_id = o.id and i.quantity - i.returned_quantity > i.exchanged_quantity
          and (r.request_type = 'return_faulty' or i.returnable)
          and (r.request_type <> 'exchange' or i.exchanged_quantity = 0)) as items
    from order_change_requests r join orders o on o.id = r.order_id
    where r.status = 'accepted' and r.request_type in ('return_faulty','exchange','change_of_mind')
      and (${order}::uuid is null or o.id = ${order}) order by r.created_at`];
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
  const requests = await tx<(OpenRequest & { status: string })[]>`select r.id, r.request_type as type, r.reason, r.status,
      o.order_number as number, o.address_line as "oldAddress", o.district
    from order_change_requests r join orders o on o.id = r.order_id where r.order_id = ${order.id} order by r.created_at`;
  return { order, requests: [...requests], returns: await openReturns(tx, order.id) };
}

/** The database decides what is allowed; a refusal leaves the rest of the transaction usable. */
async function step(tx: Tx, run: (sp: Tx) => PromiseLike<unknown>) {
  try {
    await tx.savepoint(async (sp) => { await run(sp); });
  } catch (error) {
    const code = /^shop:(\w+)/.exec((error as Error).message)?.[1];
    if (code) throw new Refused(code === 'out_of_stock' ? 'not_enough_stock' : code === 'too_many' ? code : 'not_allowed');
    throw error;
  }
}

export const advance = (tx: Tx, order: string, to: string) => step(tx, (sp) => sp`select advance_order(${order}, ${to})`);
export const refunded = (tx: Tx, order: string, reference: string) => step(tx, (sp) => sp`select mark_refunded(${order}, ${reference})`);
export interface ReturnLine { item: string; good: number; damaged: number; send: string | null }
export const receiveBack = (tx: Tx, request: string, lines: ReturnLine[]) =>
  step(tx, (sp) => sp`select receive_return(${request}, ${sp.json(lines as never)})`);
export const closeBack = (tx: Tx, request: string) => step(tx, (sp) => sp`select close_return(${request})`);
export const decide = (tx: Tx, id: string, accept: boolean) => step(tx, (sp) => sp`select decide_request(${id}, ${accept})`);
