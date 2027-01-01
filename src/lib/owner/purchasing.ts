import 'server-only';
import { Refused, type Actor, type Tx } from './db';

export const COUNTRIES = ['NP', 'IN', 'CN'] as const;

export async function addSupplier(tx: Tx, name: string, country: string, evidence: string | null) {
  await tx`select pg_advisory_xact_lock(1002)`;
  const [n] = await tx`select count(*)::int + 1 as n from suppliers`;
  const [s] = await tx`insert into suppliers (supplier_code, legal_name, country_code, supplier_state, verification_note)
    values (${'S-' + n!.n}, ${name}, ${country}, ${evidence ? 'verified' : 'unverified'}, ${evidence}) returning id`;
  return s!.id as string;
}

export async function verifySupplier(tx: Tx, id: string, evidence: string) {
  await tx`update suppliers set supplier_state = 'verified', verification_note = ${evidence}
    where id = ${id} and supplier_state = 'unverified'`;
}

export async function createOrder(tx: Tx, supplier: string) {
  const [o] = await tx`insert into purchase_orders (supplier_id) values (${supplier}) returning id`;
  return o!.id as string;
}

async function lockOrder(tx: Tx, id: string) {
  const [o] = await tx`select o.status, s.supplier_state, s.country_code from purchase_orders o
    join suppliers s on s.id = o.supplier_id where o.id = ${id} for update of o`;
  if (!o) throw new Refused('missing');
  return o;
}

/** Terms are editable only in draft, so an approved order cannot change unnoticed. */
export async function addLine(tx: Tx, order: string, variant: string, quantity: number, cost: string) {
  if ((await lockOrder(tx, order)).status !== 'draft') throw new Refused('not_allowed');
  if (quantity < 1) throw new Refused('invalid');
  await tx`insert into purchase_order_items (purchase_order_id, variant_id, quantity_ordered, unit_cost)
    values (${order}, ${variant}, ${quantity}, ${cost})
    on conflict (purchase_order_id, variant_id) do update
      set quantity_ordered = excluded.quantity_ordered, unit_cost = excluded.unit_cost`;
}

export const STEPS: Record<string, string[]> = {
  draft: ['approved', 'cancelled'], approved: ['sent', 'cancelled'], sent: ['accepted', 'cancelled'],
  accepted: ['cancelled'], received: [], cancelled: [],
};

export async function moveOrder(tx: Tx, actor: Actor, id: string, to: string) {
  const order = await lockOrder(tx, id);
  if (!STEPS[order.status]?.includes(to)) throw new Refused('not_allowed');
  if (to === 'approved') {
    if (order.supplier_state !== 'verified') throw new Refused('supplier_unverified');
    // Imports stay blocked until the importer, customs and product rules are verified (LTI-005).
    if (order.country_code !== 'NP') throw new Refused('import_blocked');
    const [line] = await tx`select 1 from purchase_order_items where purchase_order_id = ${id} limit 1`;
    if (!line) throw new Refused('empty_order');
  }
  await tx`update purchase_orders set status = ${to},
    approved_by = case when ${to} = 'approved' then ${actor} else approved_by end where id = ${id}`;
}

export interface Line { item: string; accepted: number; damaged: number; rejected: number }

/** One delivery per order at launch. The status change stops the same delivery adding stock twice. */
export async function receive(tx: Tx, actor: Actor, order: string, lines: Line[]) {
  const { status } = await lockOrder(tx, order);
  if (status !== 'sent' && status !== 'accepted') throw new Refused('not_allowed');
  const items = await tx`select id, variant_id, quantity_ordered from purchase_order_items where purchase_order_id = ${order}`;
  const [warehouse] = await tx`select id from warehouses where is_active order by created_at limit 1`;
  const [receipt] = await tx`insert into goods_receipts (purchase_order_id, warehouse_id, received_by)
    values (${order}, ${warehouse!.id}, ${actor}) returning id`;
  let total = 0;
  for (const item of items) {
    const line = lines.find((l) => l.item === item.id) ?? { accepted: 0, damaged: 0, rejected: 0 };
    const received = line.accepted + line.damaged + line.rejected;
    total += received;
    // Extra quantity needs its own approval, which is not built yet.
    if (received > item.quantity_ordered) throw new Refused('over_received');
    const [row] = await tx`insert into goods_receipt_items (goods_receipt_id, purchase_order_item_id,
        quantity_received, quantity_accepted, quantity_damaged, quantity_rejected)
      values (${receipt!.id}, ${item.id}, ${received}, ${line.accepted}, ${line.damaged}, ${line.rejected}) returning id`;
    if (line.accepted + line.damaged > 0) await tx`insert into inventory_movements
        (variant_id, warehouse_id, movement_type, on_hand_delta, damaged_delta, reference_id, idempotency_key, actor, reason)
      values (${item.variant_id}, ${warehouse!.id}, 'receipt', ${line.accepted + line.damaged}, ${line.damaged},
        ${receipt!.id}, ${'receipt-' + row!.id}, ${actor}, 'Goods received')`;
  }
  if (!total) throw new Refused('invalid');
  await tx`update purchase_orders set status = 'received' where id = ${order}`;
}

export const suppliers = (tx: Tx) => tx`
  select id, supplier_code as code, legal_name as name, country_code as country, supplier_state as state
  from suppliers order by created_at desc limit 100`;

export const orders = (tx: Tx) => tx`
  select o.id, o.po_number as number, o.status, s.legal_name as supplier, s.country_code as country,
    coalesce((select sum(quantity_ordered * unit_cost) from purchase_order_items i where i.purchase_order_id = o.id), 0) as total
  from purchase_orders o join suppliers s on s.id = o.supplier_id order by o.po_number desc limit 50`;

export async function getOrder(tx: Tx, id: string) {
  const [order] = await tx`select o.id, o.po_number as number, o.status, s.legal_name as supplier, s.country_code as country
    from purchase_orders o join suppliers s on s.id = o.supplier_id where o.id = ${id}`;
  if (!order) return null;
  const lines = await tx`select i.id, v.sku || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as sku, i.quantity_ordered as quantity, i.unit_cost as cost
    from purchase_order_items i join product_variants v on v.id = i.variant_id
    where i.purchase_order_id = ${id} order by v.sku`;
  return { ...order, lines: [...lines] };
}
