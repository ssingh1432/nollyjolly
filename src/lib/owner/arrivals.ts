import 'server-only';
import { cost, importTax, paisa, rupees } from '../pricing';
import { Refused, type Actor, type Tx } from './db';
import { addSupplier, COUNTRIES } from './purchasing';
import { addPhoto } from './photos';
import { decidePrice, proposePrice } from './prices';
import { addVariant, createProduct, setState } from './products';

export interface ArrivalLine {
  variant: string; name: string; category: string; quantity: string; goods: string; margin: string; price: string;
  /** Sizes or colours of a new product. Empty: one standard item counted by `quantity`. */
  sizes?: { label: string; quantity: string }[];
}
export interface ArrivalInput {
  id: string; tax: string; taxClaimable: boolean; customs: string; freight: string;
  delivery: string; packaging: string; store: string; publish: boolean; lines: ArrivalLine[];
  /** An existing supplier's id, or empty with a name and country for a new one. */
  supplier: string; supplierName: string; supplierCountry: string; bill: string;
}

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const need = <T>(v: T | null): T => { if (v === null) throw new Refused('invalid'); return v; };
const amount = (v: string) => (String(v).trim() === '' ? 0n : need(paisa(String(v))));

/** The browser sends only what was typed. Every cost and price is worked out again here. */
function read(input: ArrivalInput) {
  if (!UUID.test(input.id) || !Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 30)
    throw new Refused('invalid');
  const lines = input.lines.map((l) => {
    const count = (v: string) => (/^\d{1,6}$/.test(v) ? Number(v) : 0);
    const sizes = (l.variant || !Array.isArray(l.sizes) ? [] : l.sizes)
      .map((z) => ({ label: String(z.label).normalize('NFC').trim(), quantity: count(z.quantity) }));
    if (sizes.length > 12 || sizes.some((z) => !z.label || z.label.length > 60 || z.quantity < 1)) throw new Refused('invalid');
    if (new Set(sizes.map((z) => z.label.toLowerCase())).size !== sizes.length) throw new Refused('same_size_twice');
    const quantity = sizes.length ? sizes.reduce((sum, z) => sum + z.quantity, 0) : count(l.quantity);
    const goods = need(paisa(l.goods));
    const name = String(l.name).normalize('NFC').trim();
    if (quantity < 1 || quantity > 100_000 || goods <= 0n) throw new Refused('invalid');
    if (l.variant ? !UUID.test(l.variant) : !name || name.length > 120 || !UUID.test(l.category)) throw new Refused('invalid');
    const marginBp = need(paisa(l.margin));
    if (marginBp >= 10000n) throw new Refused('invalid');
    return { variant: l.variant, name, category: l.category, quantity, sizes, goods, marginBp, typed: String(l.price).trim() };
  });
  const chosen = lines.filter((l) => l.variant).map((l) => l.variant);
  if (new Set(chosen).size !== chosen.length) throw new Refused('same_item_twice');
  const supplier = {
    id: String(input.supplier ?? ''), name: String(input.supplierName ?? '').normalize('NFC').trim(),
    country: String(input.supplierCountry ?? ''), bill: String(input.bill ?? '').normalize('NFC').trim(),
  };
  if (supplier.bill.length > 60) throw new Refused('invalid');
  if (supplier.id ? !UUID.test(supplier.id)
    : !supplier.name || supplier.name.length > 120 || !(COUNTRIES as readonly string[]).includes(supplier.country))
    throw new Refused('need_supplier');
  const customs = amount(input.customs);
  const freight = amount(input.freight);
  const goods = lines.reduce((sum, l) => sum + l.goods, 0n);
  const tax = input.tax.trim() === '' ? importTax(goods, customs, freight) : amount(input.tax);
  const extras = { delivery: amount(input.delivery), packaging: amount(input.packaging), store: amount(input.store) };
  const shipment = {
    tax: input.taxClaimable ? 0n : tax, customs, freight,
    extraPerPiece: extras.delivery + extras.packaging + extras.store,
  };
  return { supplier, lines, tax, customs, freight, extras, taxClaimable: input.taxClaimable === true, result: cost(lines, shipment) };
}

/** A name already on file is reused. A new one is saved as unverified, to be checked under Purchasing. */
async function supplierFor(tx: Tx, chosen: { id: string; name: string; country: string }) {
  const [found] = chosen.id
    ? await tx`select id, supplier_state as state from suppliers where id = ${chosen.id}`
    : await tx`select id, supplier_state as state from suppliers
        where lower(legal_name) = lower(${chosen.name}) and country_code = ${chosen.country} limit 1`;
  if (found?.state === 'blocked') throw new Refused('supplier_blocked');
  if (found) return found.id as string;
  if (chosen.id) throw new Refused('missing');
  return addSupplier(tx, chosen.name, chosen.country, null);
}

/** One push: adds counted stock, sets each price and, if chosen, puts new products in the shop. */
export async function publishArrival(
  tx: Tx, actor: Actor, input: ArrivalInput, photos: ReadonlyMap<number, Buffer[]> = new Map(),
) {
  const a = read(input);
  const supplier = await supplierFor(tx, a.supplier);
  const [made] = await tx`insert into arrivals (id, tax, tax_claimable, customs, freight,
      delivery_per_piece, packaging_per_piece, store_per_piece, received_by, bill_number, supplier_id)
    values (${input.id}, ${rupees(a.tax)}, ${a.taxClaimable}, ${rupees(a.customs)}, ${rupees(a.freight)},
      ${rupees(a.extras.delivery)}, ${rupees(a.extras.packaging)}, ${rupees(a.extras.store)}, ${actor}, ${a.supplier.bill || null}, ${supplier})
    on conflict (id) do nothing returning id`;
  if (!made) throw new Refused('already_saved');
  const [warehouse] = await tx`select id from warehouses where is_active order by created_at limit 1`;
  if (!warehouse) throw new Refused('missing');

  for (const [i, line] of a.lines.entries()) {
    const costed = a.result.lines[i]!;
    const price = line.typed === '' ? costed.suggested : need(paisa(line.typed));
    if (price <= 0n) throw new Refused('invalid');
    // One entry per size: the item's goods cost is split by pieces, and the last size takes the remainder.
    const parts: { variant: string; quantity: number; goods: bigint }[] = [];
    let newCode = '';
    if (line.variant) parts.push({ variant: line.variant, quantity: line.quantity, goods: line.goods });
    else {
      newCode = await createProduct(tx, {
        category: line.category, type: null, colour: null, summary: null, names: { en: line.name, ne: null, hi: null },
      });
      const sizes = line.sizes.length ? line.sizes : [{ label: 'Standard', quantity: line.quantity }];
      let left = line.goods;
      for (const [n, size] of sizes.entries()) {
        const sku = `${newCode}-${String(n + 1).padStart(2, '0')}`;
        if (n === 0) await tx`update product_variants set variant_label = ${size.label} where sku = ${sku}`;
        else await addVariant(tx, newCode, size.label);
        const [v] = await tx`select id from product_variants where sku = ${sku}`;
        const goods = n === sizes.length - 1 ? left : (line.goods * BigInt(size.quantity)) / BigInt(line.quantity);
        left -= goods;
        parts.push({ variant: v!.id as string, quantity: size.quantity, goods });
      }
      for (const photo of photos.get(i) ?? []) await addPhoto(tx, newCode, photo, line.name);
    }

    for (const part of parts) {
      const [product] = await tx`select p.publication_state as state, vp.selling_price as price
        from product_variants v join products p on p.id = v.product_id
        left join variant_prices vp on vp.variant_id = v.id and vp.effective_until is null
        where v.id = ${part.variant} for update of p`;
      if (!product || product.state === 'archived') throw new Refused('missing');

      const [row] = await tx`insert into arrival_lines (arrival_id, variant_id, quantity, goods_cost, unit_cost, margin_percent, selling_price)
        values (${input.id}, ${part.variant}, ${part.quantity}, ${rupees(part.goods)}, ${costed.unitCost}, ${rupees(line.marginBp)}, ${rupees(price)}) returning id`;
      await tx`insert into inventory_movements
          (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
        values (${part.variant}, ${warehouse.id}, 'receipt', ${part.quantity}, ${input.id}, ${'arrival-' + row!.id}, ${actor}, 'Shipment arrived')`;

      if (product.price === null || paisa(Number(product.price).toFixed(2)) !== price) {
        // A price someone else proposed is not silently replaced: proposePrice refuses it.
        const proposal = await proposePrice(tx, actor, part.variant, rupees(price), 'Shipment arrival');
        await decidePrice(tx, actor, proposal, true);
      } else {
        await tx`update product_variants set is_active = true where id = ${part.variant} and not is_active`;
      }
    }

    // Only drafts. A withdrawn or discontinued listing is republished deliberately, on its own page.
    const [listing] = await tx`select p.product_code as code, p.publication_state as state, p.version
      from products p join product_variants v on v.product_id = p.id where v.id = ${parts[0]!.variant}`;
    if (input.publish && listing!.state === 'draft') await setState(tx, listing!.code, listing!.version, 'published');
  }
}

export const arrivalChoices = async (tx: Tx) => ({
  suppliers: await tx<{ id: string; name: string }[]>`select id, legal_name as name from suppliers
    where supplier_state <> 'blocked' order by legal_name limit 500`,
  categories: await tx<{ id: string; name: string }[]>`select c.id, t.name from categories c
    join category_translations t on t.category_id = c.id and t.language_code = 'en'
    where c.is_active order by c.sort_order, t.name`,
  variants: await tx<{ id: string; name: string }[]>`select v.id, v.sku || ' · ' || t.name || ' · ' || v.variant_label as name
    from product_variants v join products p on p.id = v.product_id and p.publication_state <> 'archived'
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    order by v.sku desc limit 500`,
});

export const recentArrivals = (tx: Tx) => tx`
  select a.id, a.received_at, v.sku, v.variant_label as size, p.product_code as code, t.name, l.quantity, l.unit_cost, l.selling_price, p.publication_state as state
    , s.legal_name as supplier, a.bill_number as bill
  from (select * from arrivals order by received_at desc limit 5) a
  left join suppliers s on s.id = a.supplier_id
  join arrival_lines l on l.arrival_id = a.id
  join product_variants v on v.id = l.variant_id join products p on p.id = v.product_id
  join product_translations t on t.product_id = p.id and t.language_code = 'en'
  order by a.received_at desc, v.sku`;

/** Where one product's stock came from, newest first. */
export const purchasesOf = (tx: Tx, code: string) => tx`
  select l.id, a.received_at, v.variant_label as size, l.quantity, l.unit_cost, l.goods_cost, s.legal_name as supplier, a.bill_number as bill
  from arrival_lines l join arrivals a on a.id = l.arrival_id
  join product_variants v on v.id = l.variant_id join products p on p.id = v.product_id
  left join suppliers s on s.id = a.supplier_id
  where p.product_code = ${code} order by a.received_at desc, v.sku limit 50`;
