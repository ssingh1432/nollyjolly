-- Build step 1: public catalogue (Schema Catalogue sections 3, 5, 7; DB-011, BIZ-007).
create extension if not exists pg_trgm;

create table categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references categories(id) on delete restrict,
  category_key text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create table category_translations (
  category_id uuid not null references categories(id) on delete cascade,
  language_code text not null check (language_code in ('ne','en','hi')),
  name text not null,
  description text,
  updated_at timestamptz not null default now(),
  primary key (category_id, language_code)
);
create table brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  website_url text,
  verification_state text not null default 'unverified' check (verification_state in ('unverified','verified')),
  created_at timestamptz not null default now()
);
create table products (
  id uuid primary key default gen_random_uuid(),
  product_code text not null unique check (product_code ~ '^NJ[0-9]{4,}$'),
  primary_category_id uuid not null references categories(id) on delete restrict,
  brand_id uuid references brands(id) on delete restrict,
  product_type text,
  publication_state text not null default 'draft'
    check (publication_state in ('draft','published','discontinued','withdrawn','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (publication_state = 'draft' or published_at is not null)
);
create index products_category_idx on products (primary_category_id);
create table product_translations (
  product_id uuid not null references products(id) on delete cascade,
  language_code text not null check (language_code in ('ne','en','hi')),
  name text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text,
  description text,
  content_state text not null default 'draft' check (content_state in ('draft','approved')),
  updated_at timestamptz not null default now(),
  primary key (product_id, language_code),
  unique (language_code, slug)
);
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete restrict,
  sku text not null unique,
  barcode text unique,
  variant_label text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index product_variants_product_idx on product_variants (product_id);
create table product_attribute_definitions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete restrict,
  attribute_key text not null check (attribute_key ~ '^[a-z][a-z0-9_]*$'),
  label text not null,
  is_filterable boolean not null default false,
  display_order integer not null default 0,
  unique (category_id, attribute_key)
);
-- Launch subset: text values only. Numeric, date and option tables arrive with the owner screens.
create table product_attribute_values (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  attribute_definition_id uuid not null references product_attribute_definitions(id) on delete restrict,
  value_text text not null,
  unique (product_id, attribute_definition_id)
);
create table product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  object_key text not null unique,
  media_type text not null check (media_type in ('image','video')),
  alt_text text not null,
  sort_order integer not null default 0,
  publication_state text not null default 'draft' check (publication_state in ('draft','published'))
);
create table variant_prices (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants(id) on delete restrict,
  currency_code char(3) not null default 'NPR',
  selling_price numeric(18,4) not null check (selling_price > 0),
  effective_from timestamptz not null default now(),
  effective_until timestamptz,
  created_at timestamptz not null default now(),
  check (effective_until is null or effective_until > effective_from)
);
create extension if not exists btree_gist;
alter table variant_prices add constraint variant_prices_no_overlap exclude using gist
  (variant_id with =, currency_code with =, tstzrange(effective_from, effective_until) with &&);
create table warehouses (
  id uuid primary key default gen_random_uuid(),
  warehouse_code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table inventory_balances (
  variant_id uuid not null references product_variants(id) on delete restrict,
  warehouse_id uuid not null references warehouses(id) on delete restrict,
  on_hand integer not null default 0 check (on_hand >= 0),
  reserved integer not null default 0 check (reserved >= 0),
  damaged integer not null default 0 check (damaged >= 0),
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (variant_id, warehouse_id),
  check (reserved + damaged <= on_hand)
);
create table featured_products (
  product_id uuid primary key references products(id) on delete cascade,
  sort_order integer not null default 0,
  set_at timestamptz not null default now()
);
-- Owner-reviewable dictionary for Romanised Nepali/Hindi and spelling variants.
create table search_aliases (
  alias text not null check (alias = lower(alias)),
  term text not null check (term = lower(term)),
  primary key (alias, term)
);

-- DB-011: at most three category levels, no cycles.
create function enforce_category_depth() returns trigger language plpgsql set search_path = public as $$
declare above integer := 0; below integer; cursor_id uuid := new.parent_id;
begin
  while cursor_id is not null loop
    if cursor_id = new.id then raise exception 'category cycle'; end if;
    above := above + 1;
    if above > 2 then raise exception 'category depth exceeds three levels'; end if;
    select parent_id into cursor_id from categories where id = cursor_id;
  end loop;
  with recursive tree(id, d) as (
    select id, 1 from categories where parent_id = new.id
    union all select c.id, t.d + 1 from categories c join tree t on c.parent_id = t.id where t.d < 4
  ) select coalesce(max(d), 0) into below from tree;
  if above + 1 + below > 3 then raise exception 'category depth exceeds three levels'; end if;
  return new;
end $$;
create trigger categories_depth before insert or update of parent_id on categories
  for each row execute function enforce_category_depth();

-- DB-011: the product ID in the public address never changes. The address is resolved by ID,
-- so any old name in a shared link redirects to the current one.
create function lock_product_code() returns trigger language plpgsql set search_path = public as $$
begin
  if new.product_code <> old.product_code then raise exception 'product_code is permanent'; end if;
  return new;
end $$;
create trigger products_code_locked before update on products for each row execute function lock_product_code();

-- Availability label only: exact stock is never exposed (API Contracts section 5).
-- SECURITY DEFINER so anon can learn yes/no without reading balances.
create function variant_in_stock(v uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from inventory_balances b
    join warehouses w on w.id = b.warehouse_id and w.is_active
    join product_variants pv on pv.id = b.variant_id and pv.is_active
    join products p on p.id = pv.product_id and p.publication_state = 'published'
    where b.variant_id = v and b.on_hand - b.reserved - b.damaged > 0)
$$;

-- Row level security: the public reads published, approved data only.
do $$ declare t text; begin
  foreach t in array array['categories','category_translations','brands','products','product_translations',
    'product_variants','product_attribute_definitions','product_attribute_values','product_media','variant_prices',
    'warehouses','inventory_balances','featured_products','search_aliases']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
  end loop;
end $$;
revoke all on function variant_in_stock(uuid) from public;
grant execute on function variant_in_stock(uuid) to anon;
grant usage on schema public to anon;
grant select on categories, category_translations, brands, products, product_translations, product_variants,
  product_attribute_definitions, product_attribute_values, product_media, variant_prices, featured_products,
  search_aliases to anon;

create policy public_read on categories for select to anon using (is_active);
create policy public_read on category_translations for select to anon
  using (exists (select 1 from categories c where c.id = category_id));
create policy public_read on brands for select to anon using (true);
-- Discontinued and withdrawn products keep their address (DB-011).
create policy public_read on products for select to anon
  using (publication_state in ('published','discontinued','withdrawn'));
create policy public_read on product_translations for select to anon
  using (content_state = 'approved' and exists (select 1 from products p where p.id = product_id));
create policy public_read on product_variants for select to anon
  using (is_active and exists (select 1 from products p where p.id = product_id));
create policy public_read on product_attribute_definitions for select to anon using (true);
create policy public_read on product_attribute_values for select to anon
  using (exists (select 1 from products p where p.id = product_id));
create policy public_read on product_media for select to anon
  using (publication_state = 'published' and exists (select 1 from products p where p.id = product_id));
create policy public_read on variant_prices for select to anon
  using (effective_from <= now() and (effective_until is null or effective_until > now())
    and exists (select 1 from product_variants v where v.id = variant_id));
create policy public_read on featured_products for select to anon
  using (exists (select 1 from products p where p.id = product_id));
create policy public_read on search_aliases for select to anon using (true);
