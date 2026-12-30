import 'server-only';
import { cost, importTax, paisa, rupees } from '../pricing';
import { Refused, type Actor, type Tx } from './db';
import { decidePrice, proposePrice } from './prices';
import { createProduct, setState } from './products';

export interface ArrivalLine {
  variant: string; name: string; category: string; quantity: string; goods: string; price: string;
}
export interface ArrivalInput {
  id: string; tax: string; taxClaimable: boolean; customs: string; freight: string;
  delivery: string; packaging: string; store: string; margin: string; publish: boolean; lines: ArrivalLine[];
}

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const need = <T>(v: T | null): T => { if (v === null) throw new Refused('invalid'); return v; };
const amount = (v: string) => (String(v).trim() === '' ? 0n : need(paisa(String(v))));

/** The browser sends only what was typed. Every cost and price is worked out again here. */
function read(input: ArrivalInput) {
  if (!UUID.test(input.id) || !Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 30)
    throw new Refused('invalid');
  const lines = input.lines.map((l) => {
    const quantity = /^\d{1,6}$/.test(l.quantity) ? Number(l.quantity) : 0;
    const goods = need(paisa(l.goods));
    const name = String(l.name).normalize('NFC').trim();
    if (quantity < 1 || quantity > 100_000 || goods <= 0n) throw new Refused('invalid');
    if (l.variant ? !UUID.test(l.variant) : !name || name.length > 120 || !UUID.test(l.category)) throw new Refused('invalid');
    return { variant: l.variant, name, category: l.category, quantity, goods, typed: String(l.price).trim() };
  });
  const chosen = lines.filter((l) => l.variant).map((l) => l.variant);
  if (new Set(chosen).size !== chosen.length) throw new Refused('same_item_twice');
  const margin = need(paisa(input.margin));
  if (margin >= 10000n) throw new Refused('invalid');
  const customs = amount(input.customs);
  const freight = amount(input.freight);
  const goods = lines.reduce((sum, l) => sum + l.goods, 0n);
  const tax = input.tax.trim() === '' ? importTax(goods, customs, freight) : amount(input.tax);
  const extras = { delivery: amount(input.delivery), packaging: amount(input.packaging), store: amount(input.store) };
  const shipment = {
    tax: input.taxClaimable ? 0n : tax, customs, freight,
    extraPerPiece: extras.delivery + extras.packaging + extras.store, marginBp: margin,
  };
  return { lines, tax, customs, freight, extras, margin, taxClaimable: input.taxClaimable === true, result: cost(lines, shipment) };
}

/** One push: adds counted stock, sets each price and, if chosen, puts new products in the shop. */
export async function publishArrival(tx: Tx, actor: Actor, input: ArrivalInput) {
  const a = read(input);
  const [made] = await tx`insert into arrivals (id, tax, tax_claimable, customs, freight,
      delivery_per_piece, packaging_per_piece, store_per_piece, margin_percent, received_by)
    values (${input.id}, ${rupees(a.tax)}, ${a.taxClaimable}, ${rupees(a.customs)}, ${rupees(a.freight)},
      ${rupees(a.extras.delivery)}, ${rupees(a.extras.packaging)}, ${rupees(a.extras.store)}, ${rupees(a.margin)}, ${actor})
    on conflict (id) do nothing returning id`;
  if (!made) throw new Refused('already_saved');
  const [warehouse] = await tx`select id from warehouses where is_active order by created_at limit 1`;
  if (!warehouse) throw new Refused('missing');

  for (const [i, line] of a.lines.entries()) {
    const costed = a.result.lines[i]!;
    const price = line.typed === '' ? costed.suggested : need(paisa(line.typed));
    if (price <= 0n) throw new Refused('invalid');
    let variant = line.variant;
    if (!variant) {
      const code = await createProduct(tx, {
        category: line.category, type: null, colour: null, summary: null, names: { en: line.name, ne: null, hi: null },
      });
      const [v] = await tx`select id from product_variants where sku = ${code + '-01'}`;
      variant = v!.id as string;
    }
    const [product] = await tx`select p.product_code as code, p.publication_state as state, p.version, vp.selling_price as price
      from product_variants v join products p on p.id = v.product_id
      left join variant_prices vp on vp.variant_id = v.id and vp.effective_until is null
      where v.id = ${variant} for update of p`;
    if (!product || product.state === 'archived') throw new Refused('missing');

    const [row] = await tx`insert into arrival_lines (arrival_id, variant_id, quantity, goods_cost, unit_cost, selling_price)
      values (${input.id}, ${variant}, ${line.quantity}, ${rupees(line.goods)}, ${costed.unitCost}, ${rupees(price)}) returning id`;
    await tx`insert into inventory_movements
        (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
      values (${variant}, ${warehouse.id}, 'receipt', ${line.quantity}, ${input.id}, ${'arrival-' + row!.id}, ${actor}, 'Shipment arrived')`;

    if (product.price === null || paisa(Number(product.price).toFixed(2)) !== price) {
      // A price someone else proposed is not silently replaced: proposePrice refuses it.
      const proposal = await proposePrice(tx, actor, variant, rupees(price), 'Shipment arrival');
      await decidePrice(tx, actor, proposal, true);
    } else {
      await tx`update product_variants set is_active = true where id = ${variant} and not is_active`;
    }
    // Only drafts. A withdrawn or discontinued listing is republished deliberately, on its own page.
    if (input.publish && product.state === 'draft') await setState(tx, product.code, product.version, 'published');
  }
}

export const arrivalChoices = async (tx: Tx) => ({
  categories: await tx<{ id: string; name: string }[]>`select c.id, t.name from categories c
    join category_translations t on t.category_id = c.id and t.language_code = 'en'
    where c.is_active order by c.sort_order, t.name`,
  variants: await tx<{ id: string; name: string }[]>`select v.id, v.sku || ' · ' || t.name || ' · ' || v.variant_label as name
    from product_variants v join products p on p.id = v.product_id and p.publication_state <> 'archived'
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    order by v.sku desc limit 500`,
});

export const recentArrivals = (tx: Tx) => tx`
  select a.id, a.received_at, p.product_code as code, t.name, l.quantity, l.unit_cost, l.selling_price, p.publication_state as state
  from (select * from arrivals order by received_at desc limit 5) a
  join arrival_lines l on l.arrival_id = a.id
  join product_variants v on v.id = l.variant_id join products p on p.id = v.product_id
  join product_translations t on t.product_id = p.id and t.language_code = 'en'
  order by a.received_at desc, v.sku`;
