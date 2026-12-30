-- Arrival screen: one shipment, its shared costs, and the cost and price worked out for each item.
create table arrivals (
  id uuid primary key,
  tax numeric(18,4) not null check (tax >= 0),
  tax_claimable boolean not null,
  customs numeric(18,4) not null check (customs >= 0),
  freight numeric(18,4) not null check (freight >= 0),
  delivery_per_piece numeric(18,4) not null check (delivery_per_piece >= 0),
  packaging_per_piece numeric(18,4) not null check (packaging_per_piece >= 0),
  store_per_piece numeric(18,4) not null check (store_per_piece >= 0),
  received_by text not null references staff_accounts,
  received_at timestamptz not null default now()
);
create table arrival_lines (
  id uuid primary key default gen_random_uuid(),
  arrival_id uuid not null references arrivals(id),
  variant_id uuid not null references product_variants(id),
  quantity integer not null check (quantity > 0),
  goods_cost numeric(18,4) not null check (goods_cost > 0),
  unit_cost numeric(18,4) not null check (unit_cost > 0),
  margin_percent numeric(5,2) not null check (margin_percent >= 0 and margin_percent < 100),
  selling_price numeric(18,4) not null check (selling_price > 0),
  unique (arrival_id, variant_id)
);
create index arrival_lines_variant_idx on arrival_lines (variant_id);

do $$ declare t text; begin
  foreach t in array array['arrivals','arrival_lines'] loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('create policy owner_all on %I to owner_app using (true) with check (true)', t);
    -- A saved shipment is history: it can be added, never changed.
    execute format('grant select, insert on %I to owner_app', t);
  end loop;
end $$;
