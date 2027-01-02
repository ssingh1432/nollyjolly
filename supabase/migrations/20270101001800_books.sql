-- Owner books: a numbered bill for every sale, receipts with photos, and money seen in the business account.
-- A bill is written once and never changed; a refund adds a credit note.
create table sales_bills (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('bill','credit_note')),
  number integer not null,
  order_id uuid not null references orders(id),
  issued_at timestamptz not null default now(),
  buyer text not null, address text not null,
  lines jsonb not null,
  total numeric(18,4) not null,
  unique (kind, number)
);
create unique index one_bill_per_order on sales_bills (order_id) where kind = 'bill';

create function issue_bill(p_order uuid, p_kind text, p_total numeric) returns void
language plpgsql security definer set search_path = public as $$
begin
  -- One at a time, so numbers have no gaps.
  perform pg_advisory_xact_lock(hashtext('sales_bills'));
  if p_kind = 'bill' and exists (select 1 from sales_bills where order_id = p_order and kind = 'bill') then return; end if;
  insert into sales_bills (kind, number, order_id, buyer, address, lines, total)
  select p_kind, (select coalesce(max(number), 0) + 1 from sales_bills where kind = p_kind), o.id,
    o.recipient_name, o.address_line || ', ' || o.district,
    case when p_kind = 'bill' then (select coalesce(jsonb_agg(jsonb_build_object('name', i.name_snapshot, 'sku', i.sku_snapshot,
      'quantity', i.quantity, 'price', i.unit_price) order by i.sku_snapshot), '[]'::jsonb) from order_items i where i.order_id = o.id)
    else '[]'::jsonb end,
    p_total
  from orders o where o.id = p_order;
end $$;

create function bill_on_payment() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.payment_status is distinct from old.payment_status then
    if new.payment_status = 'paid_test' then perform issue_bill(new.id, 'bill', new.total);
    elsif new.payment_status = 'refunded' then perform issue_bill(new.id, 'credit_note', coalesce(new.refund_amount, new.total));
    end if;
  end if;
  return null;
end $$;
create trigger sales_bill after update on orders for each row execute function bill_on_payment();
revoke all on function issue_bill(uuid, text, numeric), bill_on_payment() from public;

-- Orders paid before this change get their bill now.
select issue_bill(id, 'bill', total) from orders where payment_status in ('paid_test','refund_due','refunded') order by placed_at;
select issue_bill(id, 'credit_note', coalesce(refund_amount, total)) from orders where payment_status = 'refunded' order by placed_at;

-- Costs that do not come from a shipment, and bank statements. Crossed out, never deleted.
create table book_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('courier','ads','packaging','rent','other','statement')),
  entry_date date not null,
  party text not null check (length(party) between 2 and 120),
  reference text not null default '' check (length(reference) <= 60),
  amount numeric(18,2) check (amount > 0),
  created_by text not null references staff_accounts,
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  check (kind = 'statement' or amount is not null)
);

create table book_payments (
  order_id uuid primary key references orders(id),
  received_into text not null check (received_into in ('bank','esewa','khalti')),
  reference text not null check (length(reference) between 3 and 60),
  received_on date not null,
  created_by text not null references staff_accounts,
  created_at timestamptz not null default now()
);

-- Photos of bills, receipts, statements and payment proofs. "ref" is the row the photo belongs to.
create table book_files (
  id uuid primary key default gen_random_uuid(),
  ref uuid not null,
  image bytea not null,
  thumbnail bytea not null,
  created_by text not null references staff_accounts,
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
create index book_files_ref on book_files (ref) where removed_at is null;

do $$ declare t text; begin
  foreach t in array array['sales_bills','book_entries','book_payments','book_files'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('create policy owner_all on %I to owner_app using (true) with check (true)', t);
    execute format('grant select on %I to owner_app', t);
  end loop;
  foreach t in array array['book_entries','book_payments'] loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
  end loop;
end $$;
grant insert on book_entries, book_payments, book_files to owner_app;
grant update (removed_at) on book_entries, book_files to owner_app;
grant update (received_into, reference, received_on, created_by) on book_payments to owner_app;
