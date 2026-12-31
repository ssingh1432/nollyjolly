import 'server-only';
import { cost, importTax, paisa, rupees } from '../pricing';
import { Refused, type Actor, type Tx } from './db';
import { addSupplier, COUNTRIES, verifySupplier } from './purchasing';
import { addPhoto } from './photos';
import { decidePrice, proposePrice } from './prices';
import { addVariant, createProduct, setState } from './products';

export interface ArrivalSize {
  /** Empty for a size or colour that does not exist yet. */
  variant: string; label: string; quantity: string;
  /** Used only when sizes cost different amounts. */
  goods: string;
  /** Empty: the price worked out from the cost and margin. */
  price: string;
}
export interface ArrivalLine {
  /** Empty for a new product. */
  product: string; name: string; category: string; quantity: string; goods: string; margin: string; price: string;
  /** Empty: a new product with one standard item counted by `quantity`. */
  sizes: ArrivalSize[]; separate: boolean;
}
export interface ArrivalInput {
  id: string; tax: string; taxClaimable: boolean; customs: string; freight: string; insurance: string; handling: string; other: string;
  delivery: string; packaging: string; store: string; publish: boolean; lines: ArrivalLine[];
  /** An existing supplier's id, or empty with a name and country for a new one. */
  supplier: string; supplierName: string; supplierCountry: string; bill: string;
  /** How a new or unverified supplier was checked. */
  supplierEvidence?: string;
  /** Set when the owner has confirmed a price under cost. */
  allowLoss?: boolean;
}

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const need = <T>(v: T | null): T => { if (v === null) throw new Refused('invalid'); return v; };
const amount = (v: string) => (String(v).trim() === '' ? 0n : need(paisa(String(v))));

/** The browser sends only what was typed. Every cost and price is worked out again here. */
function read(input: ArrivalInput) {
  if (!UUID.test(input.id) || !Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 30)
    throw new Refused('invalid');
  const count = (v: unknown) => {
    const t = String(v ?? '').trim();
    if (t !== '' && !/^\d{1,6}$/.test(t)) throw new Refused('invalid');
    return Number(t);
  };
  const price = (v: unknown) => {
    const t = String(v ?? '').trim();
    if (t === '') return null;
    const p = need(paisa(t));
    if (p <= 0n) throw new Refused('invalid');
    return p;
  };
  const lines = input.lines.map((l) => {
    const name = String(l.name).normalize('NFC').trim();
    if (l.product ? !UUID.test(l.product) : !name || name.length > 120 || !UUID.test(l.category)) throw new Refused('invalid');
    const sizes = (Array.isArray(l.sizes) ? l.sizes : []).map((z) => ({
      variant: l.product ? String(z.variant ?? '') : '', label: String(z.label).normalize('NFC').trim(),
      quantity: count(z.quantity), goodsTyped: String(z.goods ?? '').trim(), price: price(z.price),
    }));
    if (sizes.length > 30 || sizes.some((z) => (z.variant ? !UUID.test(z.variant) : !z.label || z.label.length > 60 || z.quantity < 1)))
      throw new Refused('invalid');
    if (new Set(sizes.map((z) => z.label.toLowerCase())).size !== sizes.length) throw new Refused('same_size_twice');
    if (l.product && !sizes.length) throw new Refused('invalid');
    const separate = l.separate === true && sizes.length > 0;
    const quantity = sizes.length ? sizes.reduce((sum, z) => sum + z.quantity, 0) : count(l.quantity);
    const marginBp = need(paisa(l.margin));
    const parts = sizes.map((z) => ({ ...z, goods: separate && z.quantity ? need(paisa(z.goodsTyped)) : 0n }));
    const goods = separate ? parts.reduce((sum, z) => sum + z.goods, 0n) : need(paisa(l.goods));
    if (quantity < 1 || quantity > 100_000 || goods <= 0n || marginBp >= 10000n) throw new Refused('invalid');
    if (separate && parts.some((z) => z.quantity && z.goods <= 0n)) throw new Refused('invalid');
    return { product: l.product, name, category: l.category, quantity, goods, marginBp, price: price(l.price), separate, sizes: parts };
  });
  const chosen = lines.filter((l) => l.product).map((l) => l.product);
  if (new Set(chosen).size !== chosen.length) throw new Refused('same_item_twice');
  const supplier = {
    id: String(input.supplier ?? ''), name: String(input.supplierName ?? '').normalize('NFC').trim(),
    country: String(input.supplierCountry ?? ''), bill: String(input.bill ?? '').normalize('NFC').trim(),
    evidence: String(input.supplierEvidence ?? '').normalize('NFC').trim(),
  };
  if (supplier.evidence && (supplier.evidence.length < 3 || supplier.evidence.length > 500)) throw new Refused('invalid');
  if (supplier.bill.length > 60) throw new Refused('invalid');
  if (supplier.id ? !UUID.test(supplier.id)
    : !supplier.name || supplier.name.length > 120 || !(COUNTRIES as readonly string[]).includes(supplier.country))
    throw new Refused('need_supplier');
  const customs = amount(input.customs);
  const freight = amount(input.freight);
  const insurance = amount(input.insurance);
  const handling = amount(input.handling);
  const other = amount(input.other);
  const goods = lines.reduce((sum, l) => sum + l.goods, 0n);
  const tax = input.tax.trim() === '' ? importTax(goods, customs, freight + insurance) : amount(input.tax);
  const extras = { delivery: amount(input.delivery), packaging: amount(input.packaging), store: amount(input.store) };
  const shipment = {
    tax: input.taxClaimable ? 0n : tax, customs, freight: freight + insurance + handling + other,
    extraPerPiece: extras.delivery + extras.packaging + extras.store,
  };
  const costRows = lines.flatMap((l) => (l.separate ? l.sizes.filter((z) => z.quantity) : [l])
    .map((z) => ({ quantity: z.quantity, goods: z.goods, marginBp: l.marginBp })));
  return { supplier, lines, tax, customs, freight, insurance, handling, other, extras, taxClaimable: input.taxClaimable === true, result: cost(costRows, shipment) };
}

/** The same checks as a purchase order: a verified supplier, and no imports until their rules are verified (LTI-005). */
async function supplierFor(tx: Tx, chosen: { id: string; name: string; country: string; evidence: string }) {
  const [found] = chosen.id
    ? await tx`select id, supplier_state as state, country_code as country from suppliers where id = ${chosen.id}`
    : await tx`select id, supplier_state as state, country_code as country from suppliers
        where lower(legal_name) = lower(${chosen.name}) and country_code = ${chosen.country} limit 1`;
  if (chosen.id && !found) throw new Refused('missing');
  if (found?.state === 'blocked') throw new Refused('supplier_blocked');
  if ((found?.country ?? chosen.country) !== 'NP') throw new Refused('import_blocked');
  if (found?.state === 'verified') return found.id as string;
  if (!chosen.evidence) throw new Refused('supplier_unverified');
  if (!found) return addSupplier(tx, chosen.name, chosen.country, chosen.evidence);
  await verifySupplier(tx, found.id, chosen.evidence);
  return found.id as string;
}

/** One push: adds counted stock, sets each price and, if chosen, puts new products in the shop. */
export async function publishArrival(
  tx: Tx, actor: Actor, input: ArrivalInput, photos: ReadonlyMap<number, Buffer[]> = new Map(),
) {
  const a = read(input);
  const supplier = await supplierFor(tx, a.supplier);
  const [made] = await tx`insert into arrivals (id, tax, tax_claimable, customs, freight,
      delivery_per_piece, packaging_per_piece, store_per_piece, received_by, bill_number, supplier_id, insurance, handling, other_cost)
    values (${input.id}, ${rupees(a.tax)}, ${a.taxClaimable}, ${rupees(a.customs)}, ${rupees(a.freight)},
      ${rupees(a.extras.delivery)}, ${rupees(a.extras.packaging)}, ${rupees(a.extras.store)}, ${actor}, ${a.supplier.bill || null}, ${supplier},
      ${rupees(a.insurance)}, ${rupees(a.handling)}, ${rupees(a.other)})
    on conflict (id) do nothing returning id`;
  if (!made) throw new Refused('already_saved');
  const [warehouse] = await tx`select id from warehouses where is_active order by created_at limit 1`;
  if (!warehouse) throw new Refused('missing');

  let row = 0;
  for (const [i, line] of a.lines.entries()) {
    let code: string;
    if (line.product) {
      const [p] = await tx`select product_code as code, publication_state as state from products where id = ${line.product} for update`;
      if (!p || p.state === 'archived') throw new Refused('missing');
      code = p.code;
    } else {
      code = await createProduct(tx, {
        category: line.category, type: null, colour: null, summary: null, names: { en: line.name, ne: null, hi: null },
      });
      for (const photo of photos.get(i) ?? []) await addPhoto(tx, code, photo, line.name);
    }

    const sizes = line.sizes.length ? line.sizes
      : [{ variant: '', label: 'Standard', quantity: line.quantity, goods: line.goods, price: null }];
    // A new product starts with one variant already; the first new size takes it.
    let unused = !line.product;
    const shared = line.separate ? null : a.result.lines[row++]!;
    const arrived = sizes.filter((z) => z.quantity);
    let left = line.goods;

    for (const size of sizes) {
      const own = line.separate && size.quantity ? a.result.lines[row++]! : null;
      let variant = size.variant;
      if (variant) {
        const [v] = await tx`select 1 from product_variants v join products p on p.id = v.product_id
          where v.id = ${variant} and p.product_code = ${code}`;
        if (!v) throw new Refused('missing');
      } else {
        if (unused) await tx`update product_variants set variant_label = ${size.label} where sku = ${code + '-01'}`;
        else {
          const [clash] = await tx`select 1 from product_variants v join products p on p.id = v.product_id
            where p.product_code = ${code} and lower(v.variant_label) = lower(${size.label})`;
          if (clash) throw new Refused('same_size_twice');
          await addVariant(tx, code, size.label);
        }
        const [v] = await tx`select v.id from product_variants v join products p on p.id = v.product_id
          where p.product_code = ${code} and v.variant_label = ${size.label}`;
        unused = false;
        variant = v!.id as string;
      }
      const [current] = await tx`select selling_price as price from variant_prices where variant_id = ${variant} and effective_until is null`;
      // A size with nothing new keeps its price when sizes cost differently and no price is typed.
      const selling = size.price ?? (line.separate ? own?.suggested : line.price ?? shared!.suggested);
      if (selling === undefined) continue;
      if (selling <= 0n) throw new Refused('invalid');
      const costOf = own ?? (size.quantity ? shared : null);
      if (costOf && selling < costOf.fullCost && input.allowLoss !== true) throw new Refused('below_cost');

      if (size.quantity) {
        // One total for all sizes is split by pieces; the last size takes the remainder.
        let goods = size.goods;
        if (!line.separate) {
          goods = size === arrived.at(-1) ? left : (line.goods * BigInt(size.quantity)) / BigInt(line.quantity);
          left -= goods;
        }
        const [saved] = await tx`insert into arrival_lines (arrival_id, variant_id, quantity, goods_cost, unit_cost, margin_percent, selling_price)
          values (${input.id}, ${variant}, ${size.quantity}, ${rupees(goods)}, ${(own ?? shared!).unitCost}, ${rupees(line.marginBp)}, ${rupees(selling)}) returning id`;
        await tx`insert into inventory_movements
            (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
          values (${variant}, ${warehouse.id}, 'receipt', ${size.quantity}, ${input.id}, ${'arrival-' + saved!.id}, ${actor}, 'Shipment arrived')`;
      }

      if (!current || paisa(Number(current.price).toFixed(2)) !== selling) {
        // A price someone else proposed is not silently replaced: proposePrice refuses it.
        const proposal = await proposePrice(tx, actor, variant, rupees(selling), 'Shipment arrival');
        await decidePrice(tx, actor, proposal, true);
      } else {
        await tx`update product_variants set is_active = true where id = ${variant} and not is_active`;
      }
    }

    // Only drafts. A withdrawn or discontinued listing is republished deliberately, on its own page.
    const [listing] = await tx`select publication_state as state, version from products where product_code = ${code}`;
    if (input.publish && listing!.state === 'draft') await setState(tx, code, listing!.version, 'published');
  }
}

export const arrivalChoices = async (tx: Tx) => ({
  suppliers: await tx<{ id: string; name: string; state: string; country: string }[]>`select id, legal_name as name, supplier_state as state, country_code as country from suppliers
    where supplier_state <> 'blocked' order by legal_name limit 500`,
  categories: await tx<{ id: string; name: string; ne: string | null }[]>`select c.id, t.name, ne.name as ne from categories c
    left join category_translations ne on ne.category_id = c.id and ne.language_code = 'ne'
    join category_translations t on t.category_id = c.id and t.language_code = 'en'
    where c.is_active order by c.sort_order, t.name`,
  products: await tx<{ id: string; name: string; sizes: { variant: string; label: string; price: string | null }[] }[]>`
    select p.id, p.product_code || ' · ' || t.name as name,
      json_agg(json_build_object('variant', v.id, 'label', v.variant_label, 'price', vp.selling_price::text) order by v.sku) as sizes
    from products p join product_translations t on t.product_id = p.id and t.language_code = 'en'
    join product_variants v on v.product_id = p.id
    left join variant_prices vp on vp.variant_id = v.id and vp.effective_until is null
    where p.publication_state <> 'archived'
    group by p.id, t.name order by p.product_code desc limit 300`,
});

export const PERIODS = ['today', 'week', 'all'] as const;
export type Period = (typeof PERIODS)[number];

export interface Received {
  id: string; received_at: Date; supplier: string | null; bill: string | null;
  goods: string; tax: string; tax_claimable: boolean; customs: string; freight: string; insurance: string; handling: string; other: string;
  extras: string; total: string; pieces: number;
  lines: { code: string; name: string; size: string; state: string; quantity: number; goods: string; unit: string; price: string; margin: string }[];
}

/** Shipments by Nepal date. `total` is what was spent: goods, tax that cannot be claimed back, and shipping costs. */
export async function received(tx: Tx, period: Period, only: string | null = null) {
  const since = period === 'all' ? null : period === 'today' ? 0 : 6;
  const rows = await tx<Received[]>`
    select a.id, a.received_at, s.legal_name as supplier, a.bill_number as bill, a.tax, a.tax_claimable, a.customs, a.freight,
      a.insurance, a.handling, a.other_cost as other, a.delivery_per_piece + a.packaging_per_piece + a.store_per_piece as extras,
      sum(l.goods_cost) as goods, sum(l.quantity)::int as pieces,
      sum(l.goods_cost) + case when a.tax_claimable then 0 else a.tax end + a.customs + a.freight + a.insurance + a.handling + a.other_cost as total,
      json_agg(json_build_object('code', p.product_code, 'name', t.name, 'size', v.variant_label, 'state', p.publication_state,
        'quantity', l.quantity, 'goods', l.goods_cost::text, 'unit', l.unit_cost::text, 'price', l.selling_price::text,
        'margin', l.margin_percent::text) order by p.product_code, v.sku) as lines
    from arrivals a join arrival_lines l on l.arrival_id = a.id
    join product_variants v on v.id = l.variant_id join products p on p.id = v.product_id
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    left join suppliers s on s.id = a.supplier_id
    where (${only}::uuid is null or a.id = ${only}::uuid) and (${since === null} or (a.received_at at time zone 'Asia/Kathmandu')::date
      >= (now() at time zone 'Asia/Kathmandu')::date - ${since ?? 0}::int)
    group by a.id, s.legal_name order by a.received_at desc limit 30`;
  return [...rows];
}

/** Where one product's stock came from, newest first. */
export const purchasesOf = (tx: Tx, code: string) => tx`
  select l.id, a.received_at, v.variant_label as size, l.quantity, l.unit_cost, l.goods_cost, s.legal_name as supplier, a.bill_number as bill
  from arrival_lines l join arrivals a on a.id = l.arrival_id
  join product_variants v on v.id = l.variant_id join products p on p.id = v.product_id
  left join suppliers s on s.id = a.supplier_id
  where p.product_code = ${code} order by a.received_at desc, v.sku limit 50`;
