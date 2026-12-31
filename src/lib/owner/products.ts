import 'server-only';
import { Refused, type Tx } from './db';

export const STATES = ['draft', 'published', 'discontinued', 'withdrawn', 'archived'] as const;
export type State = (typeof STATES)[number];

export interface ProductInput {
  category: string; type: string | null; colour: string | null;
  names: { en: string; ne: string | null; hi: string | null }; summary: string | null;
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';

async function saveContent(tx: Tx, id: string, code: string, input: ProductInput, live: boolean) {
  const state = live ? 'approved' : 'draft';
  let slug = slugify(input.names.en);
  const [clash] = await tx`select 1 from product_translations where slug = ${slug} and product_id <> ${id}`;
  if (clash) slug = `${slug}-${code.toLowerCase()}`;
  for (const lang of ['en', 'ne', 'hi'] as const) {
    // A cleared Nepali or Hindi name falls back to the English one.
    const name = input.names[lang] ?? input.names.en;
    const summary = lang === 'en' ? input.summary : null;
    await tx`insert into product_translations (product_id, language_code, name, slug, short_description, content_state)
      values (${id}, ${lang}, ${name}, ${slug}, ${summary}, ${state})
      on conflict (product_id, language_code) do update set name = excluded.name, slug = excluded.slug,
        short_description = excluded.short_description, content_state = excluded.content_state, updated_at = now()`;
  }
  if (input.colour) {
    const [definition] = await tx`select id from product_attribute_definitions
      where category_id = ${input.category} and attribute_key = 'colour'`;
    if (definition) await tx`insert into product_attribute_values (product_id, attribute_definition_id, value_text)
      values (${id}, ${definition.id}, ${input.colour})
      on conflict (product_id, attribute_definition_id) do update set value_text = excluded.value_text`;
  }
}

export async function createProduct(tx: Tx, input: ProductInput) {
  // Serialise code numbering.
  await tx`select pg_advisory_xact_lock(1001)`;
  const [next] = await tx`select 'NJ' || (coalesce(max(substr(product_code, 3)::int), 1000) + 1) as code from products`;
  const code = next!.code as string;
  const [p] = await tx`insert into products (product_code, primary_category_id, product_type)
    values (${code}, ${input.category}, ${input.type}) returning id`;
  await saveContent(tx, p!.id, code, input, false);
  // Inactive until its first price is approved.
  await tx`insert into product_variants (product_id, sku, variant_label, is_active)
    values (${p!.id}, ${code + '-01'}, 'Standard', false)`;
  return code;
}

export async function addVariant(tx: Tx, code: string, label: string) {
  const [p] = await tx`select id from products where product_code = ${code} for update`;
  if (!p) throw new Refused('missing');
  const [n] = await tx`select count(*)::int + 1 as n from product_variants where product_id = ${p.id}`;
  await tx`insert into product_variants (product_id, sku, variant_label, is_active)
    values (${p.id}, ${`${code}-${String(n!.n).padStart(2, '0')}`}, ${label}, false)`;
}

/** `version` is the one the owner was looking at: a newer save is never overwritten. */
export async function updateProduct(tx: Tx, code: string, version: number, input: ProductInput) {
  const [p] = await tx`update products set primary_category_id = ${input.category}, product_type = ${input.type},
      version = version + 1, updated_at = now()
    where product_code = ${code} and version = ${version} returning id, publication_state`;
  if (!p) throw new Refused('changed');
  await saveContent(tx, p.id, code, input, p.publication_state !== 'draft');
}

const MOVES: Record<State, State[]> = {
  draft: ['published', 'archived'],
  published: ['discontinued', 'withdrawn'],
  discontinued: ['published', 'archived'],
  withdrawn: ['published', 'archived'],
  archived: ['draft'],
};
export const movesFrom = (state: State) => MOVES[state];

export async function setState(tx: Tx, code: string, version: number, to: State) {
  const [p] = await tx`select id, publication_state as state, version from products where product_code = ${code} for update`;
  if (!p) throw new Refused('missing');
  if (p.version !== version) throw new Refused('changed');
  if (!MOVES[p.state as State].includes(to)) throw new Refused('not_allowed');
  if (to === 'published') {
    const [priced] = await tx`select 1 from product_variants v join variant_prices vp on vp.variant_id = v.id
      where v.product_id = ${p.id} and v.is_active and vp.effective_until is null`;
    if (!priced) throw new Refused('needs_price');
    await tx`update product_translations set content_state = 'approved' where product_id = ${p.id}`;
  }
  await tx`update products set publication_state = ${to}, version = version + 1, updated_at = now(),
      published_at = case when ${to} = 'published' then coalesce(published_at, now())
        when ${to} = 'draft' then null else coalesce(published_at, now()) end
    where id = ${p.id}`;
}

export async function setFeatured(tx: Tx, code: string, featured: boolean) {
  const [p] = await tx`select id from products where product_code = ${code}`;
  if (!p) throw new Refused('missing');
  if (featured) await tx`insert into featured_products (product_id) values (${p.id}) on conflict do nothing`;
  else await tx`delete from featured_products where product_id = ${p.id}`;
}

export const listProducts = (tx: Tx, q: string, state: string, page: number) => tx`
  select p.product_code as code, t.name, p.publication_state as state, count(*) over()::int as total
  from products p join product_translations t on t.product_id = p.id and t.language_code = 'en'
  where (${q} = '' or strpos(lower(t.name || ' ' || p.product_code), lower(${q})) > 0)
    and (${state} = '' or p.publication_state = ${state})
  order by p.product_code desc limit 20 offset ${(page - 1) * 20}`;

export async function getProduct(tx: Tx, code: string) {
  const [p] = await tx`select p.id, p.product_code as code, p.version, p.publication_state as state,
      p.primary_category_id as category, p.product_type as type,
      en.name as en, nullif(ne.name, en.name) as ne, nullif(hi.name, en.name) as hi, en.short_description as summary,
      exists (select 1 from featured_products f where f.product_id = p.id) as featured,
      (select value_text from product_attribute_values a join product_attribute_definitions d
        on d.id = a.attribute_definition_id where a.product_id = p.id and d.attribute_key = 'colour' limit 1) as colour
    from products p
    join product_translations en on en.product_id = p.id and en.language_code = 'en'
    left join product_translations ne on ne.product_id = p.id and ne.language_code = 'ne'
    left join product_translations hi on hi.product_id = p.id and hi.language_code = 'hi'
    where p.product_code = ${code}`;
  if (!p) return null;
  const variants = await tx`select sku, variant_label as label, is_active as active from product_variants
    where product_id = ${p.id} order by sku`;
  const row = p as unknown as {
    code: string; version: number; state: State; en: string; featured: boolean;
  } & Record<string, unknown>;
  return { ...row, variants: [...variants] };
}
