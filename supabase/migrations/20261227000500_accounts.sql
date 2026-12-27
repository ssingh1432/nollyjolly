-- Build step 4, LOCAL TEST VERSION (D-043): no passwords, no messages sent, no identity provider.
-- To be revisited after the LTI-002 legal advice and before Supabase Auth replaces it.
create table accounts (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default '',
  language text not null default 'en' check (language in ('en','ne','hi')),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create table account_contacts (
  contact text primary key,
  account_id uuid not null references accounts(id),
  verified_at timestamptz not null default now()
);
create index account_contacts_account_idx on account_contacts (account_id);
create table customer_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  account_id uuid not null references accounts(id),
  device text not null,
  signed_in_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index customer_sessions_account_idx on customer_sessions (account_id);

-- A signed-in customer's rows are keyed 'acct:<id>'. A cookie hash can never look like this.
create function my_account() returns uuid language sql stable as $$
  select case when guest() like 'acct:%' then substr(guest(), 6)::uuid end
$$;

-- Code limits that hold across browsers, not only within one.
create function code_allowed(p_contact text) returns boolean language sql stable security definer set search_path = public as $$
  select count(*) < 5 and not coalesce(bool_or(guest_hash = guest() and created_at > now() - interval '60 seconds'), false)
  from guest_verifications where contact = p_contact and created_at > now() - interval '1 hour'
$$;

-- Turns a just-verified guest into a session, and moves what the guest had into the account.
create function sign_in(p_contact text, p_token_hash text, p_device text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g text := guest(); a uuid; k text;
begin
  -- Each code signs in once.
  delete from guest_verifications where guest_hash = g and contact = p_contact
    and verified_at > now() - interval '10 minutes';
  if not found or g like 'acct:%' then raise exception 'shop:not_verified'; end if;
  perform pg_advisory_xact_lock(hashtext(p_contact));
  select account_id into a from account_contacts where contact = p_contact;
  if a is null then
    insert into accounts default values returning id into a;
    insert into account_contacts (contact, account_id) values (p_contact, a);
  end if;
  k := 'acct:' || a;
  insert into cart_items (guest_hash, variant_id, quantity, added_at)
    select k, variant_id, quantity, added_at from cart_items where guest_hash = g
    on conflict (guest_hash, variant_id) do update set quantity = greatest(cart_items.quantity, excluded.quantity);
  insert into wishlist_items select k, product_id, added_at from wishlist_items where guest_hash = g on conflict do nothing;
  delete from cart_items where guest_hash = g;
  delete from wishlist_items where guest_hash = g;
  delete from wishlist_shares where guest_hash = g;
  -- This browser's orders, plus every order placed with the contact just proven.
  insert into order_access (guest_hash, order_id)
    select k, id from orders where guest_hash = g or contact = p_contact
    union select k, order_id from order_access where guest_hash = g
    on conflict do nothing;
  insert into customer_sessions (token_hash, account_id, device) values (p_token_hash, a, left(p_device, 120));
  insert into audit.events (actor, action, table_name, after) values (k, 'sign_in', 'accounts', jsonb_build_object('id', a));
  return a;
end $$;

create function session_account(p_token_hash text) returns uuid language sql security definer set search_path = public as $$
  update customer_sessions s set last_seen_at = now() from accounts a
  where s.token_hash = p_token_hash and s.revoked_at is null and a.id = s.account_id and a.closed_at is null
  returning s.account_id
$$;

-- A signed-in customer does not need a new code at checkout for a contact already proven on the account.
create function use_my_contact(p_contact text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from account_contacts where account_id = my_account() and contact = p_contact) then return false; end if;
  delete from guest_verifications where guest_hash = guest() and contact = p_contact and code_hash = '';
  insert into guest_verifications (guest_hash, contact, code_hash, expires_at, verified_at)
    values (guest(), p_contact, '', now(), now());
  return true;
end $$;

-- Adding or removing contacts and closing need a sign-in in the last 10 minutes.
create function require_recent(p_token_hash text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from customer_sessions where token_hash = p_token_hash and account_id = my_account()
      and revoked_at is null and signed_in_at > now() - interval '10 minutes') then raise exception 'shop:sign_in_again'; end if;
end $$;

create function add_contact(p_contact text, p_token_hash text) returns void language plpgsql security definer set search_path = public as $$
declare other uuid;
begin
  perform require_recent(p_token_hash);
  delete from guest_verifications where guest_hash = guest() and contact = p_contact
    and verified_at > now() - interval '10 minutes';
  if not found then raise exception 'shop:not_verified'; end if;
  select account_id into other from account_contacts where contact = p_contact;
  if other is not null and other <> my_account() then raise exception 'shop:contact_taken'; end if;
  insert into account_contacts (contact, account_id) values (p_contact, my_account()) on conflict do nothing;
  insert into audit.events (actor, action, table_name, after) values (guest(), 'add_contact', 'accounts', jsonb_build_object('id', my_account()));
end $$;

create function remove_contact(p_contact text, p_token_hash text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform require_recent(p_token_hash);
  perform 1 from accounts where id = my_account() for update;
  if (select count(*) from account_contacts where account_id = my_account()) < 2 then raise exception 'shop:last_contact'; end if;
  delete from account_contacts where contact = p_contact and account_id = my_account();
  if found then
    insert into audit.events (actor, action, table_name, after) values (guest(), 'remove_contact', 'accounts', jsonb_build_object('id', my_account()));
  end if;
end $$;

-- Orders are kept (records the law may require); everything else is removed.
create function close_account(p_token_hash text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform require_recent(p_token_hash);
  delete from cart_items where guest_hash = guest();
  delete from wishlist_items where guest_hash = guest();
  delete from wishlist_shares where guest_hash = guest();
  delete from order_access where guest_hash = guest();
  delete from account_contacts where account_id = my_account();
  update customer_sessions set revoked_at = coalesce(revoked_at, now()), device = '' where account_id = my_account();
  update accounts set closed_at = now(), display_name = '' where id = my_account();
  insert into audit.events (actor, action, table_name, after) values (guest(), 'close_account', 'accounts', jsonb_build_object('id', my_account()));
end $$;

-- Staff second step: authenticator code, sessions end after 12 hours or 30 idle minutes.
alter table staff_accounts add column totp_secret text, add column totp_confirmed boolean not null default false,
  add column totp_last_step bigint not null default 0, add column totp_failures integer not null default 0,
  add column locked_until timestamptz;
create table staff_sessions (
  token_hash text primary key,
  role_key text not null references staff_accounts,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz
);

do $$ declare t text; begin
  foreach t in array array['accounts','account_contacts','customer_sessions','staff_sessions'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
  end loop;
end $$;
create policy own on accounts to shop_app using (id = my_account()) with check (id = my_account());
create policy own on account_contacts for select to shop_app using (account_id = my_account());
create policy own on customer_sessions to shop_app using (account_id = my_account()) with check (account_id = my_account());
grant select, update (display_name, language) on accounts to shop_app;
grant select on account_contacts to shop_app;
grant select (id, account_id, token_hash, device, signed_in_at, last_seen_at, revoked_at), update (revoked_at)
  on customer_sessions to shop_app;
create policy owner_all on staff_sessions to owner_app using (true) with check (true);
grant select, insert, update on staff_sessions to owner_app;
grant select, update on staff_accounts to owner_app;

do $$ declare f text; begin
  foreach f in array array['code_allowed(text)','sign_in(text,text,text)','session_account(text)','require_recent(text)',
    'add_contact(text,text)','remove_contact(text,text)','close_account(text)','use_my_contact(text)'] loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to shop_app', f);
  end loop;
end $$;
