import 'server-only';
import type { Tx } from './db';

export interface Entry { date: string; type: 'Payment received' | 'Refund paid' | 'Purchase' | 'Other cost'; reference: string; details: string; amount: number }

/** Text typed by people must never run as a spreadsheet formula. */
const cell = (v: string | number) => {
  if (typeof v === 'number') return v.toFixed(2);
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};
export const csv = (rows: (string | number)[][]) => '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';

/** The last twelve calendar months in Nepal time, newest first, as YYYY-MM. */
export function months(now = new Date()) {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu', year: 'numeric', month: '2-digit' })
    .format(now).split('-').map(Number) as [number, number];
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
}

/**
 * Money in and out for one month, dated by when it happened, so a later change adds a new row and
 * never rewrites an old month. No customer names, contacts or addresses are read.
 */
async function entries(tx: Tx, month: string) {
  const rows = await tx<Entry[]>`
    with orders_money as (
      select e.occurred_at as at, e.after, e.after->>'payment_status' as status
      from audit.events e where e.table_name = 'orders' and e.action = 'UPDATE'
        and e.after->>'payment_status' is distinct from e.before->>'payment_status'
        and e.after->>'payment_status' in ('paid_test','refunded')
        -- A return after a refund moves the order to refund_due, never straight back to paid.
    ), money as (
      select at, case when status = 'refunded' then 'Refund paid' else 'Payment received' end as type,
        'Order ' || (after->>'order_number') as reference,
        case when status = 'refunded' then 'Refund reference: ' || coalesce(after->>'refund_reference', '') else 'Test payment' end as details,
        case when status = 'refunded' then -coalesce((after->>'refund_amount')::numeric, (after->>'total')::numeric)
          else (after->>'total')::numeric end as amount
      from orders_money
      union all
      select a.received_at, 'Purchase', 'Bill ' || coalesce(nullif(a.bill_number, ''), 'not recorded'),
        coalesce(s.legal_name, 'Supplier not recorded') || ' - shipment, tax included Rs ' || round(a.tax, 2),
        -(sum(l.goods_cost) + a.tax + a.customs + a.freight + a.insurance + a.handling + a.other_cost)
      from arrivals a join arrival_lines l on l.arrival_id = a.id left join suppliers s on s.id = a.supplier_id
      group by a.id, s.legal_name
      union all
      select g.received_at, 'Purchase', 'PO-' || o.po_number, s.legal_name || ' - goods accepted on purchase order',
        -sum(r.quantity_accepted * i.unit_cost)
      from goods_receipts g join goods_receipt_items r on r.goods_receipt_id = g.id
        join purchase_order_items i on i.id = r.purchase_order_item_id
        join purchase_orders o on o.id = g.purchase_order_id join suppliers s on s.id = o.supplier_id
      group by g.id, o.po_number, s.legal_name
      union all
      select (entry_date::timestamp at time zone 'Asia/Kathmandu'), 'Other cost', kind || coalesce(' ' || nullif(reference, ''), ''), party, -amount
      from book_entries where removed_at is null and kind <> 'statement'
    )
    select to_char(at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD') as date, type, reference, details, amount::float8 as amount
    from money where to_char(at at time zone 'Asia/Kathmandu', 'YYYY-MM') = ${month}
    order by at, reference`;
  return [...rows];
}

export async function accountantFile(tx: Tx, month: string) {
  const rows = await entries(tx, month);
  const total = (type: Entry['type']) => rows.filter((r) => r.type === type).reduce((sum, r) => sum + Math.abs(r.amount), 0);
  // Stock and refunds owed are as they stand today, not at the end of the month chosen.
  const [now] = await tx<{ stock: number; uncosted: number; owed: number }[]>`
    with held as (
      select b.on_hand - b.damaged as units, (select c.unit_cost from (
          select i.unit_cost, po.created_at as at from purchase_order_items i join purchase_orders po on po.id = i.purchase_order_id
            where i.variant_id = b.variant_id
          union all select l.unit_cost, a.received_at from arrival_lines l join arrivals a on a.id = l.arrival_id
            where l.variant_id = b.variant_id) c order by c.at desc limit 1) as cost
      from inventory_balances b where b.on_hand - b.damaged > 0)
    select coalesce(sum(units * cost), 0)::float8 as stock, coalesce(sum(units) filter (where cost is null), 0)::int as uncosted,
      (select coalesce(sum(coalesce(refund_amount, total)), 0)::float8 from orders where payment_status = 'refund_due') as owed
    from held`;
  await tx`select record_accountant_download(${month})`;
  return csv([
    ['NollyJolly accountant file', month],
    ['Calendar month, Nepal time. Amounts in NPR. Test payments only: no money has been received.'],
    ['Not recorded yet: discounts, payment fees, courier cash on delivery, payment methods.'],
    [],
    ['Payments received', total('Payment received')],
    ['Refunds paid', total('Refund paid')],
    ['Purchases', total('Purchase')],
    ['Other costs (courier, ads, packaging, rent, other)', total('Other cost')],
    ['Refunds still owed today', now!.owed],
    ['Stock value at cost today', now!.stock],
    ['Pieces with no cost today (not in stock value)', String(now!.uncosted)],
    [],
    ['Date', 'Type', 'Reference', 'Details', 'Amount (negative is money out)'],
    ...rows.map((r) => [r.date, r.type, r.reference, r.details, r.amount]),
  ]);
}
