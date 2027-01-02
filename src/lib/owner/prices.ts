import 'server-only';
import { paisa, rupees } from '../pricing';
import { Refused, type Actor, type Tx } from './db';

export async function proposePrice(tx: Tx, actor: Actor, variant: string, price: string, reason: string) {
  const [current] = await tx`select selling_price from variant_prices where variant_id = ${variant} and effective_until is null`;
  const [made] = await tx`insert into price_proposals (variant_id, new_price, old_price, reason, proposed_by)
    values (${variant}, ${price}, ${current?.selling_price ?? null}, ${reason}, ${actor})
    on conflict (variant_id) where status = 'pending' do nothing returning id`;
  if (!made) throw new Refused('pending_exists');
  return made.id as string;
}

/**
 * The Prices screen: a margin is always given. The cost comes from the last purchase, or is typed when
 * there is none. An empty price is worked out from cost and margin, as on New shipment.
 */
export async function priceWithMargin(tx: Tx, actor: Actor, variant: string,
  input: { cost: string | null; margin: string; price: string | null; reason: string }) {
  const [known] = await tx`select ${latestCost(tx)} as cost from product_variants v where v.id = ${variant}`;
  if (!known) throw new Refused('missing');
  const full = known.cost != null ? BigInt(Math.round(Number(known.cost) * 100)) : paisa(input.cost ?? '');
  if (!full) throw new Refused('need_cost');
  const margin = paisa(input.margin);
  if (margin === null || margin >= 10000n) throw new Refused('need_margin');
  const left = 10000n - margin;
  // Up to the next whole rupee, so the margin is never below the one given.
  const price = input.price ?? rupees((full * 10000n + left * 100n - 1n) / (left * 100n) * 100n);
  const id = await proposePrice(tx, actor, variant, price, input.reason);
  await tx`update price_proposals set margin_percent = ${rupees(margin)},
    entered_cost = ${known.cost != null ? null : rupees(full)} where id = ${id}`;
  return id;
}

/** Either owner may approve a price, including their own (Phase 9 accepted default). */
export async function decidePrice(tx: Tx, actor: Actor, id: string, approve: boolean, allowLoss = false) {
  const [p] = await tx`update price_proposals set status = ${approve ? 'approved' : 'rejected'},
      decided_by = ${actor}, decided_at = now() where id = ${id} and status = 'pending' returning *`;
  if (!p) throw new Refused('changed');
  if (!approve) return;
  const [c] = await tx`select ${latestCost(tx)} as cost from product_variants v where v.id = ${p.variant_id}`;
  if (c?.cost != null && Number(p.new_price) < Number(c.cost) && !allowLoss) throw new Refused('below_cost');
  // The old price period closes exactly where the new one starts; history is kept.
  await tx`update variant_prices set effective_until = now() where variant_id = ${p.variant_id} and effective_until is null`;
  await tx`insert into variant_prices (variant_id, selling_price, effective_from) values (${p.variant_id}, ${p.new_price}, now())`;
  await tx`update product_variants set is_active = true where id = ${p.variant_id} and not is_active`;
}

/**
 * The latest cost of one piece. Shipments include delivery, packaging and upkeep, as on New shipment.
 * A cost typed on the Prices screen counts only while there is no purchase.
 */
const latestCost = (tx: Tx) => tx`coalesce((select c.cost from (
    select i.unit_cost as cost, o.created_at as at from purchase_order_items i join purchase_orders o on o.id = i.purchase_order_id
      where i.variant_id = v.id and o.status = 'received'
    union all select l.unit_cost + a.delivery_per_piece + a.packaging_per_piece + a.store_per_piece, a.received_at
      from arrival_lines l join arrivals a on a.id = l.arrival_id where l.variant_id = v.id) c order by c.at desc limit 1),
  (select entered_cost from price_proposals where variant_id = v.id and status = 'approved' and entered_cost is not null
    order by decided_at desc limit 1))`;

export const PRICE_PAGE = 20;

/** Variant list with current price and cost, for an estimated margin. Unpriced items come first. */
export const priceList = (tx: Tx, q: string, page = 1, size = PRICE_PAGE) => tx`
  select v.id, v.sku, t.name || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as name, vp.selling_price as price, ${latestCost(tx)} as cost, count(*) over()::int as total
  from product_variants v
  join products p on p.id = v.product_id and p.publication_state <> 'archived'
  join product_translations t on t.product_id = p.id and t.language_code = 'en'
  left join variant_prices vp on vp.variant_id = v.id and vp.effective_until is null
  where ${q} = '' or strpos(lower(t.name || ' ' || v.sku), lower(${q})) > 0
  order by (vp.selling_price is null) desc, v.sku limit ${size} offset ${(page - 1) * size}`;

export const pendingPrices = (tx: Tx) => tx`
  select pp.id, v.sku || coalesce(' · ' || nullif(v.variant_label, 'Standard'), '') as sku, pp.old_price, pp.new_price, pp.reason, s.display_name as by, coalesce(${latestCost(tx)}, pp.entered_cost) as "fullCost"
  from price_proposals pp join product_variants v on v.id = pp.variant_id
  join staff_accounts s on s.role_key = pp.proposed_by
  where pp.status = 'pending' order by pp.proposed_at`;

export const estimatedMargin = (price: string | null, cost: string | null) =>
  price && cost ? Math.round((1 - Number(cost) / Number(price)) * 1000) / 10 : null;
