import 'server-only';
import { Refused, type Actor, type Tx } from './db';
import { process } from './photos';

export const TABS = ['sales', 'purchases', 'costs', 'bank'] as const;
export type Tab = (typeof TABS)[number];
export const KINDS = ['courier', 'ads', 'packaging', 'rent', 'other', 'statement'] as const;
export const ACCOUNTS = ['bank', 'esewa', 'khalti'] as const;
const MAX_FILES = 12;
export const PAGE = 30;

export const validDay = (d: string) => /^20\d\d-\d\d-\d\d$/.test(d) && new Date(`${d}T00:00:00Z`).toJSON()?.slice(0, 10) === d;

const photos = (tx: Tx, ref: unknown) => tx`(select coalesce(json_agg(f.id order by f.created_at), '[]'::json)
  from book_files f where f.ref = ${ref as never} and f.removed_at is null)`;

export interface Row {
  id: string; title: string; detail: string; date: string; amount: number | null; files: string[]; found: number;
  /** Sales only. */
  order: string | null; bill: number | null; received: string | null;
}

/** One list for each book. Photos hang on the row id. */
export async function bookRows(tx: Tx, tab: Tab, page: number) {
  const day = (v: unknown) => tx`to_char(${v as never} at time zone 'Asia/Kathmandu', 'YYYY-MM-DD')`;
  const source = {
    sales: tx`select b.id, case b.kind when 'bill' then 'Bill S-' else 'Credit note C-' end || b.number as title,
        'Order ' || o.order_number || ' · ' || b.buyer as detail, ${day(tx`b.issued_at`)} as date,
        (case b.kind when 'bill' then b.total else -b.total end)::float8 as amount, b.issued_at as at,
        case when b.kind = 'bill' then b.order_id end as "order", case when b.kind = 'bill' then b.number end as bill,
        (select p.received_into || ' · ' || p.reference || ' · ' || p.received_on from book_payments p
          where p.order_id = b.order_id and b.kind = 'bill') as received
      from sales_bills b join orders o on o.id = b.order_id`,
    purchases: tx`select a.id, coalesce(s.legal_name, 'Supplier not recorded') as title,
        'Shipment · bill ' || coalesce(nullif(a.bill_number, ''), 'number not recorded') as detail, ${day(tx`a.received_at`)} as date,
        (select sum(l.goods_cost) from arrival_lines l where l.arrival_id = a.id)::float8
          + (a.tax + a.customs + a.freight + a.insurance + a.handling + a.other_cost)::float8 as amount, a.received_at as at,
        null::uuid as "order", null::int as bill, null::text as received
      from arrivals a left join suppliers s on s.id = a.supplier_id
      union all
      select g.id, s.legal_name, 'Purchase order PO-' || o.po_number, ${day(tx`g.received_at`)},
        (select sum(r.quantity_accepted * i.unit_cost) from goods_receipt_items r
          join purchase_order_items i on i.id = r.purchase_order_item_id where r.goods_receipt_id = g.id)::float8,
        g.received_at, null, null, null
      from goods_receipts g join purchase_orders o on o.id = g.purchase_order_id join suppliers s on s.id = o.supplier_id`,
    costs: tx`select id, party as title, kind || coalesce(' · ' || nullif(reference, ''), '') as detail, entry_date::text as date,
        amount::float8 as amount, created_at as at, null::uuid as "order", null::int as bill, null::text as received
      from book_entries where removed_at is null and kind <> 'statement'`,
    bank: tx`select id, party as title, kind || coalesce(' · ' || nullif(reference, ''), '') as detail, entry_date::text as date,
        amount::float8 as amount, created_at as at, null::uuid as "order", null::int as bill, null::text as received
      from book_entries where removed_at is null and kind = 'statement'`,
  }[tab];
  return [...await tx<Row[]>`select r.*, ${photos(tx, tx`r.id`)} as files, count(*) over()::int as found
    from (${source}) r order by r.date desc, r.at desc limit ${PAGE} offset ${(page - 1) * PAGE}`];
}

/** What is still missing, across all pages. */
export async function missing(tx: Tx) {
  const none = (ref: unknown) => tx`not exists (select 1 from book_files f where f.ref = ${ref as never} and f.removed_at is null)`;
  const [m] = await tx<{ purchases: number; costs: number; unpaid: number }[]>`select
    ((select count(*) from arrivals a where ${none(tx`a.id`)}) + (select count(*) from goods_receipts g where ${none(tx`g.id`)}))::int as purchases,
    (select count(*) from book_entries e where e.removed_at is null and e.kind <> 'statement' and ${none(tx`e.id`)})::int as costs,
    (select count(*) from sales_bills b where b.kind = 'bill'
      and not exists (select 1 from book_payments p where p.order_id = b.order_id))::int as unpaid`;
  return m!;
}

export interface EntryInput { kind: (typeof KINDS)[number]; date: string; party: string; reference: string; amount: string | null }
export async function addEntry(tx: Tx, actor: Actor, e: EntryInput) {
  if (e.kind !== 'statement' && !(Number(e.amount) > 0)) throw new Refused('invalid');
  await tx`insert into book_entries (kind, entry_date, party, reference, amount, created_by)
    values (${e.kind}, ${e.date}, ${e.party}, ${e.reference}, ${e.amount}, ${actor})`;
}
export const removeEntry = async (tx: Tx, id: string) => {
  await tx`update book_entries set removed_at = now() where id = ${id} and removed_at is null`;
};

export async function addFile(tx: Tx, actor: Actor, ref: string, input: Buffer) {
  const [known] = await tx`select 1 from (select id from arrivals union all select id from goods_receipts
    union all select id from book_entries union all select id from sales_bills) r where r.id = ${ref}`;
  if (!known) throw new Refused('missing');
  const [n] = await tx`select count(*)::int as n from book_files where ref = ${ref} and removed_at is null`;
  if (n!.n >= MAX_FILES) throw new Refused('too_many_photos');
  const files = await process(input, 2000);
  await tx`insert into book_files (ref, image, thumbnail, created_by) values (${ref}, ${files.full}, ${files.thumbnail}, ${actor})`;
}
export const removeFile = async (tx: Tx, id: string) => {
  await tx`update book_files set removed_at = now() where id = ${id} and removed_at is null`;
};
export async function file(tx: Tx, id: string, small: boolean) {
  const [f] = await tx<{ data: Buffer }[]>`select ${small ? tx`thumbnail` : tx`image`} as data
    from book_files where id = ${id} and removed_at is null`;
  return f?.data ?? null;
}

export async function recordReceived(tx: Tx, actor: Actor, order: string, into: string, reference: string, on: string) {
  const [bill] = await tx`select 1 from sales_bills where order_id = ${order} and kind = 'bill'`;
  if (!bill) throw new Refused('missing');
  await tx`insert into book_payments (order_id, received_into, reference, received_on, created_by)
    values (${order}, ${into}, ${reference}, ${on}, ${actor})
    on conflict (order_id) do update set received_into = excluded.received_into, reference = excluded.reference,
      received_on = excluded.received_on, created_by = excluded.created_by`;
}

export const bill = async (tx: Tx, number: number) => (await tx<{
  number: number; date: string; buyer: string; address: string; total: string; order: string;
  lines: { name: string; sku: string; quantity: number; price: number }[];
}[]>`select b.number, to_char(b.issued_at at time zone 'Asia/Kathmandu', 'YYYY-MM-DD') as date, b.buyer, b.address, b.total,
    o.order_number as "order", b.lines
  from sales_bills b join orders o on o.id = b.order_id where b.kind = 'bill' and b.number = ${number}`)[0] ?? null;
