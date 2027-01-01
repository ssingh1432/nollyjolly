import 'server-only';
import type { Tx } from './db';

export const MONTHLY_TARGET = 200_000;

/** Calendar month in Nepal time. Nepali (BS) months wait for a reliable calendar source. */
export async function report(tx: Tx) {
  const [sales] = await tx`select count(*)::int as orders, coalesce(sum(total - (select coalesce(sum(b.returned_quantity * b.unit_price), 0) from order_items b where b.order_id = orders.id)), 0) as sales,
      coalesce(round(avg(total - (select coalesce(sum(b.returned_quantity * b.unit_price), 0) from order_items b where b.order_id = orders.id))), 0) as average
    from orders where order_status in ('confirmed','processing','completed') and fulfilment_status <> 'failed'
      and total - (select coalesce(sum(b.returned_quantity * b.unit_price), 0) from order_items b where b.order_id = orders.id) > 0
      and date_trunc('month', placed_at at time zone 'Asia/Kathmandu') = date_trunc('month', now() at time zone 'Asia/Kathmandu')`;
  const [other] = await tx`select
      count(*) filter (where order_status = 'cancelled')::int as cancelled,
      count(*) filter (where fulfilment_status = 'delivered')::int as delivered,
      count(*) filter (where fulfilment_status = 'failed')::int as failed,
      coalesce(sum(coalesce(refund_amount, total)) filter (where payment_status = 'refund_due'), 0) as "refundsDue" from orders`;
  const products = await tx`select i.name_snapshot as name, sum(i.quantity - i.returned_quantity)::int as units, sum((i.quantity - i.returned_quantity) * i.unit_price) as sales
    from order_items i join orders o on o.id = i.order_id where o.order_status in ('confirmed','processing','completed') and o.fulfilment_status <> 'failed'
    group by 1 having sum(i.quantity - i.returned_quantity) > 0 order by 3 desc limit 5`;
  // Unsold: in stock for 30 days with no sale. A missing cost is shown, never counted as zero.
  const unsold = await tx`select t.name, v.variant_label as variant, sum(b.on_hand)::int as units,
      (select c.unit_cost from (
        select i.unit_cost, po.created_at as at from purchase_order_items i join purchase_orders po on po.id = i.purchase_order_id
          where i.variant_id = v.id
        union all select l.unit_cost, a.received_at from arrival_lines l join arrivals a on a.id = l.arrival_id
          where l.variant_id = v.id) c order by c.at desc limit 1) as cost
    from inventory_balances b join product_variants v on v.id = b.variant_id
    join product_translations t on t.product_id = v.product_id and t.language_code = 'en'
    where b.on_hand > 0 and (select min(m.occurred_at) from inventory_movements m where m.variant_id = v.id) < now() - interval '30 days'
      and not exists (select 1 from inventory_movements m where m.variant_id = v.id and m.movement_type = 'sale'
        and m.occurred_at > now() - interval '30 days')
    group by v.id, t.name order by 3 desc limit 20`;
  // A buyer kept at least part of an order: a partial refund still counts, a full return does not.
  const kept = tx`select contact from orders where payment_status in ('paid_test','refund_due','refunded')
    and order_status in ('confirmed','processing','completed') and fulfilment_status <> 'failed'
    and total - (select coalesce(sum(b.returned_quantity * b.unit_price), 0) from order_items b where b.order_id = orders.id) > 0`;
  const [customers] = await tx`select
      (select count(*) from (select contact from (${kept}) k group by contact having count(*) > 1) r)::int as repeat,
      (select count(distinct contact) from (${kept}) k)::int as buyers,
      (select round(avg(rating), 1) from product_reviews where status = 'approved') as rating,
      (select count(*) from support_cases where status not in ('resolved','closed'))::int as cases`;
  const messages = await tx`select o.order_number as number, x.event, x.channel, x.status from outbox x
    join orders o on o.id = x.order_id order by x.created_at desc limit 20`;
  return { sales: sales!, other: other!, products: [...products], unsold: [...unsold], customers: customers!, messages: [...messages] };
}

/** Today in Nepal: confirmed sales, and pieces received on the New shipment screen. */
export async function todayFigures(tx: Tx) {
  const [row] = await tx<{ sales: string; pieces: number }[]>`select
    (select coalesce(sum(total - (select coalesce(sum(b.returned_quantity * b.unit_price), 0) from order_items b where b.order_id = orders.id)), 0) from orders where order_status in ('confirmed','processing','completed') and fulfilment_status <> 'failed'
      and (placed_at at time zone 'Asia/Kathmandu')::date = (now() at time zone 'Asia/Kathmandu')::date) as sales,
    (select coalesce(sum(l.quantity), 0)::int from arrival_lines l join arrivals a on a.id = l.arrival_id
      where (a.received_at at time zone 'Asia/Kathmandu')::date = (now() at time zone 'Asia/Kathmandu')::date) as pieces`;
  return row!;
}
