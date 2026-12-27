-- Build step 2: owner screens for products, prices, stock and purchasing (Phases 8 and 9, D-036).
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'owner_app') then create role owner_app nologin; end if;
end $$;
create schema audit;

-- Two named owner logins only (D-036). Real sign-in replaces the local stand-in in step 4.
create table staff_accounts (
  role_key text primary key check (role_key in ('business_owner','developer')),
  display_name text not null
);
insert into staff_accounts values ('business_owner','Business Owner'), ('developer','Developer');

alter table products add column version integer not null default 1;

create table price_proposals (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants(id),
  new_price numeric(18,4) not null check (new_price > 0),
  old_price numeric(18,4),
  reason text not null check (length(reason) between 3 and 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  proposed_by text not null references staff_accounts, proposed_at timestamptz not null default now(),
  decided_by text references staff_accounts, decided_at timestamptz
);
create unique index one_pending_price on price_proposals (variant_id) where status = 'pending';

create table stock_thresholds (
  variant_id uuid not null references product_variants(id),
  warehouse_id uuid not null references warehouses(id),
  low_stock_quantity integer not null check (low_stock_quantity >= 0),
  primary key (variant_id, warehouse_id)
);
create table stock_adjustments (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants(id),
  warehouse_id uuid not null references warehouses(id),
  kind text not null check (kind in ('count','damage','loss','found')),
  on_hand_delta integer not null default 0,
  damaged_delta integer not null default 0,
  balance_version bigint not null,
  reason text not null check (length(reason) between 3 and 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  requested_by text not null references staff_accounts, requested_at timestamptz not null default now(),
  decided_by text references staff_accounts, decided_at timestamptz
);
create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants(id),
  warehouse_id uuid not null references warehouses(id),
  movement_type text not null check (movement_type in ('opening','receipt','adjustment')),
  on_hand_delta integer not null,
  damaged_delta integer not null default 0,
  reference_id uuid,
  idempotency_key text not null unique,
  actor text,
  reason text not null,
  occurred_at timestamptz not null default now()
);

-- Balances change only through movements. The balance checks reject impossible stock.
create function apply_movement() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into inventory_balances (variant_id, warehouse_id) values (new.variant_id, new.warehouse_id)
    on conflict do nothing;
  update inventory_balances set on_hand = on_hand + new.on_hand_delta, damaged = damaged + new.damaged_delta,
    version = version + 1, updated_at = now()
    where variant_id = new.variant_id and warehouse_id = new.warehouse_id;
  return new;
end $$;
create trigger movement_applied after insert on inventory_movements for each row execute function apply_movement();

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_code text not null unique,
  legal_name text not null,
  country_code char(2) not null check (country_code in ('NP','IN','CN')),
  supplier_state text not null default 'unverified' check (supplier_state in ('unverified','verified','blocked')),
  verification_note text,
  created_at timestamptz not null default now(),
  check (supplier_state <> 'verified' or length(coalesce(verification_note,'')) > 0)
);
create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  po_number bigint generated always as identity unique,
  supplier_id uuid not null references suppliers(id),
  status text not null default 'draft'
    check (status in ('draft','approved','sent','accepted','received','cancelled')),
  approved_by text references staff_accounts,
  created_at timestamptz not null default now()
);
create table purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references purchase_orders(id),
  variant_id uuid not null references product_variants(id),
  quantity_ordered integer not null check (quantity_ordered > 0),
  unit_cost numeric(18,4) not null check (unit_cost > 0),
  unique (purchase_order_id, variant_id)
);
create table goods_receipts (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references purchase_orders(id),
  warehouse_id uuid not null references warehouses(id),
  received_by text not null references staff_accounts,
  received_at timestamptz not null default now()
);
create table goods_receipt_items (
  id uuid primary key default gen_random_uuid(),
  goods_receipt_id uuid not null references goods_receipts(id),
  purchase_order_item_id uuid not null references purchase_order_items(id),
  quantity_received integer not null check (quantity_received >= 0),
  quantity_accepted integer not null check (quantity_accepted >= 0),
  quantity_damaged integer not null check (quantity_damaged >= 0),
  quantity_rejected integer not null check (quantity_rejected >= 0),
  check (quantity_received = quantity_accepted + quantity_damaged + quantity_rejected)
);

-- Append-only history: who, when, before and after (Phase 9 section 2).
create table audit.events (
  id bigint generated always as identity primary key,
  actor text not null, action text not null, table_name text not null,
  before jsonb, after jsonb, occurred_at timestamptz not null default now()
);
create function audit.record() returns trigger language plpgsql security definer set search_path = audit, public as $$
begin
  insert into audit.events (actor, action, table_name, before, after) values (
    coalesce(nullif(current_setting('app.actor', true), ''), 'system'), tg_op, tg_table_name,
    case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['products','product_translations','product_variants','product_attribute_values',
    'variant_prices','featured_products','price_proposals','stock_thresholds','stock_adjustments',
    'inventory_movements','suppliers','purchase_orders','purchase_order_items','goods_receipts','goods_receipt_items']
  loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
  end loop;
  -- New tables are closed to the public.
  foreach t in array array['staff_accounts','price_proposals','stock_thresholds','stock_adjustments',
    'inventory_movements','suppliers','purchase_orders','purchase_order_items','goods_receipts','goods_receipt_items']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
  end loop;
  -- Owner role: policies on every table; what it may change is limited by grants below.
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('create policy owner_all on %I to owner_app using (true) with check (true)', t);
    execute format('grant select on %I to owner_app', t);
  end loop;
end $$;

grant usage on schema public, audit to owner_app;
grant select on audit.events to owner_app;
grant insert, update on products, product_translations, product_variants, product_attribute_values,
  variant_prices, price_proposals, stock_thresholds, stock_adjustments, suppliers, purchase_orders,
  purchase_order_items, brands to owner_app;
grant insert on goods_receipts, goods_receipt_items, inventory_movements, featured_products to owner_app;
grant delete on featured_products, purchase_order_items to owner_app;
grant execute on function variant_in_stock(uuid) to owner_app;
