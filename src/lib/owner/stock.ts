import 'server-only';
import { Refused, type Actor, type Tx } from './db';

export const KINDS = ['count', 'damage', 'loss', 'found'] as const;
export const DEFAULT_THRESHOLD = 5;

const location = async (tx: Tx) => {
  const [w] = await tx`select id from warehouses where is_active order by created_at limit 1`;
  if (!w) throw new Refused('missing');
  return w.id as string;
};

/** A request records the difference only. Stock changes when an owner approves it. */
export async function requestAdjustment(tx: Tx, actor: Actor, variant: string, kind: (typeof KINDS)[number], quantity: number, reason: string) {
  const warehouse = await location(tx);
  const [b] = await tx`select on_hand, reserved, damaged, version from inventory_balances where variant_id = ${variant} and warehouse_id = ${warehouse}`;
  const onHand = b?.on_hand ?? 0;
  if (kind !== 'count' && quantity === 0) throw new Refused('invalid');
  const delta = kind === 'count' ? quantity - onHand : kind === 'loss' ? -quantity : kind === 'found' ? quantity : 0;
  // A count states what is there, so only the other kinds are checked here; approval checks again.
  if (kind !== 'count' && onHand + delta < (b?.reserved ?? 0) + (b?.damaged ?? 0) + (kind === 'damage' ? quantity : 0))
    throw new Refused('not_enough_stock');
  const [made] = await tx`insert into stock_adjustments
      (variant_id, warehouse_id, kind, on_hand_delta, damaged_delta, balance_version, reason, requested_by)
    values (${variant}, ${warehouse}, ${kind}, ${delta}, ${kind === 'damage' ? quantity : 0}, ${b?.version ?? 1}, ${reason}, ${actor})
    returning id`;
  return made!.id as string;
}

export async function decideAdjustment(tx: Tx, actor: Actor, id: string, approve: boolean) {
  const [a] = await tx`update stock_adjustments set status = ${approve ? 'approved' : 'rejected'},
      decided_by = ${actor}, decided_at = now() where id = ${id} and status = 'pending' returning *`;
  if (!a) throw new Refused('changed');
  if (!approve) return;
  const [b] = await tx`select on_hand, reserved, damaged, version from inventory_balances
    where variant_id = ${a.variant_id} and warehouse_id = ${a.warehouse_id}`;
  // A count is only valid against the balance it was compared with.
  if (a.kind === 'count' && String(b?.version ?? 1) !== String(a.balance_version)) throw new Refused('stock_moved');
  if ((b?.on_hand ?? 0) + a.on_hand_delta < (b?.reserved ?? 0) + (b?.damaged ?? 0) + a.damaged_delta)
    throw new Refused('not_enough_stock');
  await tx`insert into inventory_movements
      (variant_id, warehouse_id, movement_type, on_hand_delta, damaged_delta, reference_id, idempotency_key, actor, reason)
    values (${a.variant_id}, ${a.warehouse_id}, 'adjustment', ${a.on_hand_delta}, ${a.damaged_delta}, ${a.id},
      ${'adjustment-' + a.id}, ${actor}, ${a.reason})`;
}

export async function setThreshold(tx: Tx, variant: string, quantity: number) {
  await tx`insert into stock_thresholds values (${variant}, ${await location(tx)}, ${quantity})
    on conflict (variant_id, warehouse_id) do update set low_stock_quantity = excluded.low_stock_quantity`;
}

export const balances = (tx: Tx, q: string, lowOnly: boolean, page: number) => tx`
  select *, count(*) over()::int as total from (
    select v.id, v.sku, t.name || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as name, coalesce(b.on_hand, 0) as on_hand, coalesce(b.reserved, 0) as reserved,
      coalesce(b.damaged, 0) as damaged, coalesce(b.on_hand - b.reserved - b.damaged, 0) as available,
      coalesce(s.low_stock_quantity, ${DEFAULT_THRESHOLD}) as threshold,
      p.publication_state = 'published' and v.is_active as sells
    from product_variants v
    join products p on p.id = v.product_id and p.publication_state <> 'archived'
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    left join inventory_balances b on b.variant_id = v.id
    left join stock_thresholds s on s.variant_id = v.id
    where ${q} = '' or strpos(lower(t.name || ' ' || v.sku), lower(${q})) > 0) x
  where not ${lowOnly} or (sells and available <= threshold)
  order by sku limit 20 offset ${(page - 1) * 20}`;

export const pendingAdjustments = (tx: Tx) => tx`
  select a.id, v.sku || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as sku, a.kind, coalesce(b.on_hand, 0) as on_hand, coalesce(b.damaged, 0) as damaged, a.on_hand_delta, a.damaged_delta, a.reason, s.display_name as by
  from stock_adjustments a join product_variants v on v.id = a.variant_id
  join staff_accounts s on s.role_key = a.requested_by
  left join inventory_balances b on b.variant_id = a.variant_id and b.warehouse_id = a.warehouse_id
  where a.status = 'pending' order by a.requested_at`;

export const movements = (tx: Tx) => tx`
  select m.id, v.sku || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as sku, m.movement_type as type, m.on_hand_delta, m.damaged_delta, m.reason, m.occurred_at
  from inventory_movements m join product_variants v on v.id = m.variant_id
  order by m.occurred_at desc limit 20`;
