import 'server-only';
import { db } from './db';
import type { Lang } from './i18n';
import { normalise, terms, type SearchInput } from './search-params';

export type Availability = 'in_stock' | 'out_of_stock' | 'discontinued' | 'unavailable';
export interface Card {
  id: string; handle: string; name: string; price: string; currency: 'NPR';
  availability: Availability; image: string | null; fallback: boolean;
}

export const handleFor = (slug: string, code: string) => `${slug}-${code.toLowerCase()}`;
export const codeFromHandle = (handle: string) => /(?:^|-)(nj\d{4,})$/i.exec(handle)?.[1]?.toUpperCase() ?? null;

/** Public product projection: only fields listed here ever leave the database. */
function cards(lang: Lang) {
  const sql = db();
  return sql`
    select p.product_code as id, en.slug, coalesce(tr.name, en.name) as name, tr.name is null as fallback,
      p.publication_state as state, p.published_at, p.primary_category_id, p.brand_id, p.product_type,
      (select min(vp.selling_price) from product_variants v join variant_prices vp on vp.variant_id = v.id
        where v.product_id = p.id) as price,
      exists (select 1 from product_variants v where v.product_id = p.id and variant_in_stock(v.id)) as in_stock,
      (select m.object_key from product_media m where m.product_id = p.id and m.media_type = 'image'
        order by m.sort_order limit 1) as image
    from products p
    join product_translations en on en.product_id = p.id and en.language_code = 'en'
    left join product_translations tr on tr.product_id = p.id and tr.language_code = ${lang}`;
}

const availability = (state: string, inStock: boolean): Availability =>
  state === 'discontinued' ? 'discontinued' : state === 'withdrawn' ? 'unavailable'
    : inStock ? 'in_stock' : 'out_of_stock';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toCard = (r: any): Card => ({
  id: r.id, handle: handleFor(r.slug, r.id), name: r.name, price: r.price, currency: 'NPR',
  availability: availability(r.state, r.in_stock), image: r.image, fallback: r.fallback,
});

export async function categories(lang: Lang) {
  const sql = db();
  return sql<{ id: string; parentId: string | null; key: string; name: string }[]>`
    select c.id, c.parent_id as "parentId", c.category_key as key, coalesce(tr.name, en.name) as name
    from categories c
    join category_translations en on en.category_id = c.id and en.language_code = 'en'
    left join category_translations tr on tr.category_id = c.id and tr.language_code = ${lang}
    order by c.sort_order, c.category_key`;
}

export async function filterOptions(category: string | null) {
  const sql = db();
  const rows = await sql<{ key: string; value: string }[]>`
    with recursive scope as (
      select id from categories where ${category}::text is null or category_key = ${category}
      union select c.id from categories c join scope s on c.parent_id = s.id)
    select distinct d.attribute_key as key, a.value_text as value
    from product_attribute_definitions d
    join product_attribute_values a on a.attribute_definition_id = d.id
    join products p on p.id = a.product_id and p.publication_state = 'published'
    where d.is_filterable and p.primary_category_id in (select id from scope)
    order by 1, 2`;
  const out: Record<string, string[]> = {};
  for (const { key, value } of rows) (out[key] ??= []).push(value);
  return out;
}

export async function filterableKeys() {
  const sql = db();
  const rows = await sql<{ key: string }[]>`
    select distinct attribute_key as key from product_attribute_definitions where is_filterable`;
  return rows.map((r) => r.key);
}

/** Each typed word, plus any owner-reviewed aliases for it. */
async function alternatives(q: string) {
  const words = terms(q);
  if (!words.length) return [];
  const sql = db();
  const aliases = await sql<{ alias: string; term: string }[]>`
    select alias, term from search_aliases where alias in ${sql(words)}`;
  return words.map((w) => [w, ...aliases.filter((a) => a.alias === w).map((a) => normalise(a.term))]);
}

export async function search(input: SearchInput, lang: Lang) {
  const sql = db();
  const words = await alternatives(input.q);
  const filters = Object.entries(input.filters);
  const order =
    input.sort === 'price_asc' ? sql`c.price asc, c.id`
    : input.sort === 'price_desc' ? sql`c.price desc, c.id`
    : input.sort === 'newest' ? sql`c.published_at desc, c.id`
    : sql`s.score desc, c.published_at desc, c.id`;

  // Score per word: name 10, brand 8, category or attribute 6, English stemming 4, typo 2 (Latin only).
  const rows = await sql`
    with recursive scope as (
      select id from categories where ${input.category}::text is null or category_key = ${input.category}
      union select c.id from categories c join scope s on c.parent_id = s.id),
    cards as (${cards(lang)} where p.publication_state = 'published'),
    docs as (
      select c.id as code,
        ' ' || lower(replace((select string_agg(name, ' ') from product_translations t where t.product_id = p.id), '-', ' ')) as names,
        ' ' || lower(coalesce((select name from brands b where b.id = p.brand_id), '')) as brand,
        ' ' || lower(replace(concat_ws(' ',
          (select string_agg(ct.name, ' ') from category_translations ct
            join categories cc on cc.id = ct.category_id
            where cc.id = p.primary_category_id
              or cc.id = (select parent_id from categories where id = p.primary_category_id)),
          (select string_agg(value_text, ' ') from product_attribute_values a where a.product_id = p.id),
          p.product_type), '-', ' ')) as facets
      from cards c join products p on p.product_code = c.id),
    words as (select w.ordinality as n, alt from jsonb_array_elements(${sql.json(words)}) with ordinality w(value, ordinality),
      jsonb_array_elements_text(w.value) alt),
    hits as (
      select d.code, w.n, max(case
          when strpos(d.names, ' ' || w.alt) > 0 then 10
          when strpos(d.brand, ' ' || w.alt) > 0 then 8
          when strpos(d.facets, ' ' || w.alt) > 0 then 6
          when to_tsvector('english', d.names || d.facets) @@ plainto_tsquery('english', w.alt) then 4
          when w.alt ~ '^[a-z]{4,}$' and word_similarity(w.alt, d.names) >= 0.45 then 2
          else 0 end) as score
      from docs d cross join words w group by d.code, w.n),
    s as (
      select d.code, coalesce(sum(h.score), 0)
          + case when strpos(d.names || ' ', ' ' || ${normalise(input.q)} || ' ') > 0 then 100 else 0 end as score
      from docs d left join hits h on h.code = d.code
      group by d.code, d.names
      having count(h.n) filter (where h.score > 0) = ${words.length})
    select c.*, count(*) over() as total
    from cards c join s on s.code = c.id
    where c.primary_category_id in (select id from scope)
      ${filters.reduce((acc, [key, values]) => sql`${acc} and exists (
        select 1 from product_attribute_values a
        join product_attribute_definitions d on d.id = a.attribute_definition_id
        join products p on p.id = a.product_id
        where p.product_code = c.id and d.is_filterable and d.attribute_key = ${key} and a.value_text in ${sql(values)})`, sql``)}
    order by ${order}
    limit ${input.pageSize} offset ${(input.page - 1) * input.pageSize}`;

  const total = rows.length ? Number(rows[0]!.total) : 0;
  return { items: rows.map(toCard), total, page: input.page, pageSize: input.pageSize,
    hasNext: input.page * input.pageSize < total };
}

export async function home(lang: Lang) {
  const sql = db();
  const [newest, featured] = await Promise.all([
    sql`select * from (${cards(lang)} where p.publication_state = 'published') c
      where c.in_stock order by c.published_at desc limit 8`,
    sql`select c.* from (${cards(lang)} where p.publication_state = 'published') c
      join products p on p.product_code = c.id join featured_products f on f.product_id = p.id
      order by f.sort_order limit 8`,
  ]);
  // Offers and best sellers stay hidden until there are approved discounts and real orders.
  return { newArrivals: newest.map(toCard), featured: featured.map(toCard) };
}

export async function product(handle: string, lang: Lang) {
  const code = codeFromHandle(handle);
  if (!code) return null;
  const sql = db();
  const [row] = await sql`select * from (${cards(lang)} where p.product_code = ${code}) c`;
  if (!row) return null;
  const [[text], attributes, variants, media, [kind]] = await Promise.all([
    sql`select coalesce(tr.short_description, en.short_description) as summary,
        coalesce(tr.description, en.description) as description,
        tr.short_description is null and en.short_description is not null as fallback
      from products p
      join product_translations en on en.product_id = p.id and en.language_code = 'en'
      left join product_translations tr on tr.product_id = p.id and tr.language_code = ${lang}
      where p.product_code = ${code}`,
    sql<{ label: string; value: string }[]>`select d.label, a.value_text as value from product_attribute_values a
      join product_attribute_definitions d on d.id = a.attribute_definition_id
      join products p on p.id = a.product_id where p.product_code = ${code} order by d.display_order`,
    sql<{ sku: string; label: string; price: string; inStock: boolean }[]>`
      select v.sku, v.variant_label as label, vp.selling_price as price, variant_in_stock(v.id) as "inStock"
      from product_variants v join variant_prices vp on vp.variant_id = v.id
      join products p on p.id = v.product_id where p.product_code = ${code} order by v.sku`,
    sql<{ key: string; type: 'image' | 'video'; alt: string }[]>`
      select m.object_key as key, m.media_type as type, m.alt_text as alt from product_media m
      join products p on p.id = m.product_id where p.product_code = ${code} order by m.sort_order`,
    sql`select product_type from products where product_code = ${code}`,
  ]);
  const card = toCard(row);
  return {
    ...card, returnable: kind?.product_type !== 'earphone', summary: text!.summary as string | null, description: text!.description as string | null,
    fallback: card.fallback || Boolean(lang !== 'en' && text!.fallback), attributes: [...attributes],
    variants: [...variants], media: [...media],
  };
}

/** Cards for a saved list, in the list's order. Unavailable products stay, with their status. */
export async function byCodes(codes: string[], lang: Lang) {
  if (!codes.length) return [];
  const sql = db();
  const rows = await sql`select * from (${cards(lang)} where p.product_code in ${sql(codes)}) c`;
  return codes.flatMap((code) => rows.filter((r) => r.id === code).map(toCard));
}

/** DB-011: up to eight in-stock alternatives by category, then type or brand, then closest price. */
export async function alternativesTo(code: string, lang: Lang) {
  const sql = db();
  const rows = await sql`
    with me as (${cards(lang)} where p.product_code = ${code}),
    others as (${cards(lang)} where p.publication_state = 'published' and p.product_code <> ${code})
    select o.* from others o cross join me
    join categories mc on mc.id = me.primary_category_id
    where o.in_stock and o.primary_category_id in (
      select id from categories
      where id = mc.id or id = mc.parent_id or parent_id = mc.id or parent_id = mc.parent_id)
    order by (o.primary_category_id = me.primary_category_id) desc,
      (o.product_type is not distinct from me.product_type) desc,
      (o.brand_id is not distinct from me.brand_id) desc,
      abs(o.price - me.price), o.id
    limit 8`;
  return rows.map(toCard);
}

export async function suggest(q: string, lang: Lang) {
  if (normalise(q).length < 2) return [];
  const { items } = await search({ q, category: null, filters: {}, sort: 'relevance', page: 1, pageSize: 6 }, lang);
  return items.map(({ handle, name }) => ({ handle, name }));
}

/** Public addresses for the sitemap: active categories and published products. */
export async function sitemapEntries() {
  const sql = db();
  const [tree, rows] = await Promise.all([
    categories('en'),
    sql`select * from (${cards('en')} where p.publication_state = 'published') c order by c.id limit 45000`,
  ]);
  return { categories: tree.map((c) => c.key), products: rows.map((r) => handleFor(r.slug, r.id)) };
}
