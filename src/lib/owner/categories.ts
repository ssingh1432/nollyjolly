import 'server-only';
import { Refused, type Tx } from './db';

export type Category = { id: string; parentId: string | null; en: string; ne: string | null; active: boolean; products: number };
type Names = { en: string; ne: string | null };

/** Every category, hidden ones too, each parent followed by its own sub-categories. */
export async function allCategories(tx: Tx) {
  const rows = await tx<Category[]>`select c.id, c.parent_id as "parentId", en.name as en, ne.name as ne, c.is_active as active,
      (select count(*) from products p where p.primary_category_id = c.id)::int as products
    from categories c
    join category_translations en on en.category_id = c.id and en.language_code = 'en'
    left join category_translations ne on ne.category_id = c.id and ne.language_code = 'ne'
    order by c.sort_order, c.category_key`;
  const tree = (parent: string | null, depth: number): (Category & { depth: number })[] =>
    rows.filter((r) => r.parentId === parent).flatMap((r) => [{ ...r, depth }, ...tree(r.id, depth + 1)]);
  return tree(null, 1);
}

async function refuseSameName(tx: Tx, name: string, parent: string | null, except: string | null) {
  const [same] = await tx`select 1 from categories c
    join category_translations t on t.category_id = c.id and t.language_code = 'en'
    where lower(t.name) = lower(${name}) and c.parent_id is not distinct from ${parent}::uuid
      and c.id is distinct from ${except}::uuid`;
  if (same) throw new Refused('category_exists');
}

async function setName(tx: Tx, id: string, language: 'en' | 'ne', name: string | null) {
  if (!name) return void (await tx`delete from category_translations where category_id = ${id} and language_code = ${language}`);
  await tx`insert into category_translations (category_id, language_code, name) values (${id}, ${language}, ${name})
    on conflict (category_id, language_code) do update set name = excluded.name, updated_at = now()`;
}

export async function addCategory(tx: Tx, names: Names, parent: string | null) {
  if (parent) {
    const found = (await allCategories(tx)).find((c) => c.id === parent);
    if (!found || !found.active) throw new Refused('missing');
    if (found.depth >= 3) throw new Refused('not_allowed');
  }
  await refuseSameName(tx, names.en, parent, null);
  // The key is the category's public address. It is made once and never changes.
  const base = names.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'category';
  const taken = new Set((await tx`select category_key from categories where category_key like ${base + '%'}`).map((r) => r.category_key));
  let key = base;
  for (let n = 2; taken.has(key); n++) key = `${base}-${n}`;
  const [row] = await tx`insert into categories (category_key, parent_id, sort_order)
    values (${key}, ${parent}, (select coalesce(max(sort_order), 0) + 1 from categories)) returning id`;
  await setName(tx, row!.id, 'en', names.en);
  await setName(tx, row!.id, 'ne', names.ne);
  // Every category can be filtered by colour, like the first ones.
  await tx`insert into product_attribute_definitions (category_id, attribute_key, label, is_filterable)
    values (${row!.id}, 'colour', 'Colour', true)`;
  return row!.id as string;
}

export async function renameCategory(tx: Tx, id: string, names: Names) {
  const [c] = await tx`select c.parent_id, en.name from categories c
    join category_translations en on en.category_id = c.id and en.language_code = 'en' where c.id = ${id}`;
  if (!c) throw new Refused('missing');
  await refuseSameName(tx, names.en, c.parent_id, id);
  await setName(tx, id, 'en', names.en);
  await setName(tx, id, 'ne', names.ne);
  // A Hindi name of the old meaning would be wrong; the shop shows English until it is written again.
  if (c.name !== names.en) await tx`delete from category_translations where category_id = ${id} and language_code = 'hi'`;
}

/** Only an empty category can be hidden, so no product ever loses its place in the shop. */
export async function showCategory(tx: Tx, id: string, show: boolean) {
  const all = await allCategories(tx);
  const c = all.find((x) => x.id === id);
  if (!c) throw new Refused('missing');
  if (!show && (c.products > 0 || all.some((x) => x.parentId === id && x.active))) throw new Refused('category_in_use');
  if (show && c.parentId && !all.find((x) => x.id === c.parentId)?.active) throw new Refused('show_parent_first');
  await tx`update categories set is_active = ${show}, updated_at = now() where id = ${id}`;
}
