-- Build step 3: cart, checkout, orders, wishlist (Phase 5 and 6). Test payments only.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'shop_app') then create role shop_app nologin; end if;
end $$;
grant anon to shop_app;

alter table products add column max_per_order integer not null default 5 check (max_per_order between 1 and 100);
alter table inventory_movements drop constraint inventory_movements_movement_type_check;
alter table inventory_movements add constraint inventory_movements_movement_type_check
  check (movement_type in ('opening','receipt','adjustment','sale'));

-- Guests are identified by the hash of a random cookie; the raw value is never stored.
create function guest() returns text language sql stable as $$ select nullif(current_setting('app.guest', true), '') $$;

create table cart_items (
  guest_hash text not null,
  variant_id uuid not null references product_variants(id),
  quantity integer not null check (quantity > 0),
  added_at timestamptz not null default now(),
  primary key (guest_hash, variant_id)
);
create table wishlist_items (
  guest_hash text not null, product_id uuid not null references products(id),
  added_at timestamptz not null default now(), primary key (guest_hash, product_id)
);
create table wishlist_shares (
  token_hash text primary key, guest_hash text not null,
  created_at timestamptz not null default now(), revoked_at timestamptz
);
create table guest_verifications (
  id uuid primary key default gen_random_uuid(),
  guest_hash text not null, contact text not null, code_hash text not null,
  attempts integer not null default 0, expires_at timestamptz not null, verified_at timestamptz,
  created_at timestamptz not null default now()
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 10001) unique,
  guest_hash text not null,
  idempotency_key text not null,
  contact text not null,
  recipient_name text not null,
  district text not null check (district in ('Kathmandu','Lalitpur','Bhaktapur')),
  address_line text not null,
  total numeric(18,4) not null,
  currency_code char(3) not null default 'NPR',
  order_status text not null default 'pending_confirmation' check (order_status in
    ('pending_confirmation','confirmed','processing','completed','cancelled')),
  payment_status text not null default 'awaiting' check (payment_status in ('awaiting','paid_test','refund_due','not_paid')),
  fulfilment_status text not null default 'unpacked' check (fulfilment_status in
    ('unpacked','packed','handed_to_courier','delivered','failed')),
  hold_expires_at timestamptz,
  delivered_at timestamptz,
  placed_at timestamptz not null default now(),
  unique (guest_hash, idempotency_key)
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  variant_id uuid not null references product_variants(id),
  warehouse_id uuid not null references warehouses(id),
  name_snapshot text not null, sku_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(18,4) not null,
  returnable boolean not null
);
-- A second device gains access to an order only after proving the same contact.
create table order_access (guest_hash text not null, order_id uuid not null references orders(id), primary key (guest_hash, order_id));
create table order_change_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  request_type text not null check (request_type in ('cancel','address_change','return_faulty','exchange','change_of_mind')),
  reason text not null check (length(reason) between 3 and 500),
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  decided_by text references staff_accounts,
  created_at timestamptz not null default now()
);
create unique index one_open_request on order_change_requests (order_id, request_type) where status = 'pending';

create function owns_order(o uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from orders where id = o and guest_hash = guest())
      or exists (select 1 from order_access where order_id = o and guest_hash = guest())
$$;

create function release_hold(o uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update inventory_balances b set reserved = b.reserved - i.quantity, version = b.version + 1, updated_at = now()
    from order_items i where i.order_id = o and i.variant_id = b.variant_id and i.warehouse_id = b.warehouse_id;
end $$;

-- Unpaid orders lose their 15-minute hold. Called before stock is read for an order.
create function release_expired_holds() returns integer language plpgsql security definer set search_path = public as $$
declare o uuid; n integer := 0;
begin
  for o in select id from orders where order_status = 'pending_confirmation' and hold_expires_at < now() for update skip locked loop
    perform release_hold(o);
    update orders set order_status = 'cancelled', payment_status = 'not_paid', hold_expires_at = null where id = o;
    n := n + 1;
  end loop;
  return n;
end $$;

-- Price, limit, stock and total are all decided here; nothing priced comes from the browser.
create function place_order(p_key text, p_contact text, p_name text, p_district text, p_address text, p_expected numeric)
returns bigint language plpgsql security definer set search_path = public as $$
declare g text := guest(); o orders; line record; w uuid; v_total numeric := 0; v_lines integer := 0;
begin
  if g is null then raise exception 'shop:invalid'; end if;
  -- One checkout at a time per guest, so a double submit cannot create two orders.
  perform pg_advisory_xact_lock(hashtext(g));
  select * into o from orders where guest_hash = g and idempotency_key = p_key;
  if found then return o.order_number; end if;
  perform release_expired_holds();
  if not exists (select 1 from guest_verifications where guest_hash = g and contact = p_contact
      and verified_at > now() - interval '30 minutes') then raise exception 'shop:not_verified'; end if;
  insert into orders (guest_hash, idempotency_key, contact, recipient_name, district, address_line, total, hold_expires_at)
    values (g, p_key, p_contact, p_name, p_district, p_address, 0, now() + interval '15 minutes') returning * into o;
  for line in
    select c.variant_id, c.quantity, v.sku, t.name, p.max_per_order, p.id as product_id, p.publication_state, v.is_active,
      coalesce(p.product_type, '') <> 'earphone' as returnable, vp.selling_price
    from cart_items c join product_variants v on v.id = c.variant_id join products p on p.id = v.product_id
    join product_translations t on t.product_id = p.id and t.language_code = 'en'
    left join variant_prices vp on vp.variant_id = v.id and vp.effective_from <= now()
      and (vp.effective_until is null or vp.effective_until > now())
    where c.guest_hash = g order by c.variant_id
  loop
    if line.publication_state <> 'published' or not line.is_active or line.selling_price is null then
      raise exception 'shop:unavailable'; end if;
    if (select sum(c.quantity) from cart_items c join product_variants v on v.id = c.variant_id
        where c.guest_hash = g and v.product_id = line.product_id) > line.max_per_order then
      raise exception 'shop:limit'; end if;
    -- The row lock makes the last item go to one buyer only.
    select b.warehouse_id into w from inventory_balances b where b.variant_id = line.variant_id
      and b.on_hand - b.reserved - b.damaged >= line.quantity limit 1 for update;
    if w is null then raise exception 'shop:out_of_stock'; end if;
    update inventory_balances set reserved = reserved + line.quantity, version = version + 1, updated_at = now()
      where variant_id = line.variant_id and warehouse_id = w;
    insert into order_items (order_id, variant_id, warehouse_id, name_snapshot, sku_snapshot, quantity, unit_price, returnable)
      values (o.id, line.variant_id, w, line.name, line.sku, line.quantity, line.selling_price, line.returnable);
    v_total := v_total + line.selling_price * line.quantity;
    v_lines := v_lines + 1;
  end loop;
  if v_lines = 0 then raise exception 'shop:empty'; end if;
  if v_total <> p_expected then raise exception 'shop:price_changed'; end if;
  update orders set total = v_total where id = o.id;
  delete from cart_items where guest_hash = g;
  return o.order_number;
end $$;

create function pay_test(p_number bigint, p_success boolean) returns void language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  perform release_expired_holds();
  select * into o from orders where order_number = p_number for update;
  if not found or not owns_order(o.id) then raise exception 'shop:missing'; end if;
  if o.payment_status = 'paid_test' then return; end if;
  if o.order_status <> 'pending_confirmation' then raise exception 'shop:not_allowed'; end if;
  if p_success then
    update orders set payment_status = 'paid_test', order_status = 'confirmed', hold_expires_at = null where id = o.id;
  end if;
end $$;

-- Before packing a cancellation is immediate; afterwards it is only a request.
create function request_change(p_number bigint, p_type text, p_reason text) returns text
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where order_number = p_number for update;
  if not found or not owns_order(o.id) then raise exception 'shop:missing'; end if;
  if p_type = 'cancel' then
    if o.order_status in ('cancelled','completed') or o.fulfilment_status in ('delivered','failed') then
      raise exception 'shop:not_allowed'; end if;
    if o.fulfilment_status = 'unpacked' then
      perform release_hold(o.id);
      update orders set order_status = 'cancelled', hold_expires_at = null,
        payment_status = case when payment_status = 'paid_test' then 'refund_due' else 'not_paid' end where id = o.id;
      return 'cancelled';
    end if;
  elsif p_type = 'address_change' then
    if o.order_status = 'cancelled' or o.fulfilment_status not in ('unpacked','packed') then raise exception 'shop:not_allowed'; end if;
  else
    if o.fulfilment_status <> 'delivered' then raise exception 'shop:not_allowed'; end if;
    -- Faulty or mismatched goods are accepted for review at any time.
    if p_type <> 'return_faulty' and (o.delivered_at < now() - interval '7 days'
        or not exists (select 1 from order_items where order_id = o.id and returnable)) then
      raise exception 'shop:not_returnable'; end if;
  end if;
  insert into order_change_requests (order_id, request_type, reason) values (o.id, p_type, p_reason)
    on conflict (order_id, request_type) where status = 'pending' do nothing;
  return 'requested';
end $$;

-- Owner steps. Stock leaves the shelf when the parcel is handed to the courier.
create function advance_order(p_order uuid, p_to text) returns void language plpgsql security definer set search_path = public as $$
declare o orders; i record;
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'shop:missing'; end if;
  if o.order_status not in ('confirmed','processing') or not (
      (o.fulfilment_status = 'unpacked' and p_to = 'packed') or
      (o.fulfilment_status = 'packed' and p_to = 'handed_to_courier') or
      (o.fulfilment_status = 'handed_to_courier' and p_to in ('delivered','failed'))) then
    raise exception 'shop:not_allowed'; end if;
  if p_to = 'handed_to_courier' then
    perform release_hold(o.id);
    for i in select * from order_items where order_id = o.id loop
      insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
        values (i.variant_id, i.warehouse_id, 'sale', -i.quantity, o.id, 'sale-' || i.id,
          current_setting('app.actor', true), 'Order ' || o.order_number);
    end loop;
  end if;
  update orders set fulfilment_status = p_to,
    order_status = case when p_to = 'delivered' then 'completed' else 'processing' end,
    delivered_at = case when p_to = 'delivered' then now() end where id = o.id;
end $$;

-- Approval carries out a cancellation or new address while the parcel is still here.
-- Returns and exchanges are only recorded; refunds come in step 5.
create function decide_request(p_id uuid, p_accept boolean) returns void language plpgsql security definer set search_path = public as $$
declare r order_change_requests; o orders;
begin
  select * into r from order_change_requests where id = p_id and status = 'pending' for update;
  if not found then raise exception 'shop:missing'; end if;
  select * into o from orders where id = r.order_id for update;
  if p_accept and r.request_type in ('cancel','address_change') then
    if o.order_status = 'cancelled' or o.fulfilment_status not in ('unpacked','packed') then raise exception 'shop:not_allowed'; end if;
    if r.request_type = 'cancel' then
      perform release_hold(o.id);
      update orders set order_status = 'cancelled', hold_expires_at = null,
        payment_status = case when payment_status = 'paid_test' then 'refund_due' else 'not_paid' end where id = o.id;
    else
      update orders set address_line = r.reason where id = o.id;
    end if;
  end if;
  update order_change_requests set status = case when p_accept then 'accepted' else 'rejected' end,
    decided_by = current_setting('app.actor', true) where id = p_id;
end $$;

create function shared_wishlist(p_token_hash text) returns table (product_code text)
language sql stable security definer set search_path = public as $$
  select p.product_code from wishlist_shares s join wishlist_items w on w.guest_hash = s.guest_hash
    join products p on p.id = w.product_id
  where s.token_hash = p_token_hash and s.revoked_at is null order by w.added_at desc
$$;

-- Grants access only when the order's contact was verified by this guest just now.
create function claim_order(p_number bigint, p_contact text) returns boolean
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if not exists (select 1 from guest_verifications where guest_hash = guest() and contact = p_contact
      and verified_at > now() - interval '30 minutes') then return false; end if;
  select id into o from orders where order_number = p_number and contact = p_contact;
  if o is null then return false; end if;
  insert into order_access (guest_hash, order_id) values (guest(), o) on conflict do nothing;
  return true;
end $$;

do $$ declare t text; begin
  foreach t in array array['cart_items','wishlist_items','wishlist_shares','guest_verifications','orders','order_items',
    'order_access','order_change_requests']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('create policy owner_all on %I to owner_app using (true) with check (true)', t);
  end loop;
  foreach t in array array['cart_items','wishlist_items','wishlist_shares','guest_verifications'] loop
    execute format('create policy own on %I to shop_app using (guest_hash = guest()) with check (guest_hash = guest())', t);
    execute format('grant select, insert, update, delete on %I to shop_app', t);
  end loop;
  foreach t in array array['orders','order_change_requests'] loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
  end loop;
end $$;
create policy own on orders for select to shop_app using (owns_order(id));
create policy own on order_items for select to shop_app using (owns_order(order_id));
create policy own on order_change_requests for select to shop_app using (owns_order(order_id));
grant select on orders, order_items, order_change_requests to shop_app;
grant select on orders, order_items, order_change_requests to owner_app;

do $$ declare f text; begin
  foreach f in array array['release_hold(uuid)','claim_order(bigint,text)','release_expired_holds()','owns_order(uuid)','shared_wishlist(text)',
    'place_order(text,text,text,text,text,numeric)','pay_test(bigint,boolean)','request_change(bigint,text,text)','advance_order(uuid,text)','decide_request(uuid,boolean)']
  loop execute format('revoke all on function %s from public', f); end loop;
end $$;
grant execute on function claim_order(bigint,text), owns_order(uuid), release_expired_holds(), shared_wishlist(text),
  place_order(text,text,text,text,text,numeric), pay_test(bigint,boolean), request_change(bigint,text,text) to shop_app;
grant execute on function advance_order(uuid,text), decide_request(uuid,boolean), release_expired_holds() to owner_app;
