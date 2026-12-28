-- Build step 6 without offers (D-044): reviews, questions, support cases, message outbox.
create table product_reviews (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references order_items(id),
  order_id uuid not null references orders(id),
  product_id uuid not null references products(id),
  rating integer not null check (rating between 1 and 5),
  body text not null check (length(body) between 3 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  rejection_reason text,
  appeal text,
  submitted_at timestamptz not null default now(),
  decided_by text references staff_accounts, decided_at timestamptz
);
create index product_reviews_product_idx on product_reviews (product_id) where status = 'approved';
create index product_reviews_order_idx on product_reviews (order_id);
create table product_questions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  guest_hash text not null,
  body text not null check (length(body) between 5 and 500),
  answer text,
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  asked_at timestamptz not null default now(),
  decided_by text references staff_accounts
);
create index product_questions_product_idx on product_questions (product_id) where status = 'published';
create table support_cases (
  id uuid primary key default gen_random_uuid(),
  reference bigint generated always as identity (start with 5001) unique,
  guest_hash text,
  contact text not null,
  channel text not null check (channel in ('website','phone','whatsapp','email','messenger','instagram')),
  category text not null check (category in ('order','delivery','return','product','safety','account','privacy','other')),
  subject text not null check (length(subject) between 3 and 120),
  status text not null default 'new' check (status in ('new','open','waiting','resolved','closed','reopened')),
  received_at timestamptz not null default now(),
  -- LTI-003 (open): 15 calendar days from first receipt until a lawyer confirms the counting.
  due_at timestamptz not null default now() + interval '15 days',
  first_reply_at timestamptz
);
create table support_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references support_cases(id),
  from_staff boolean not null,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index support_messages_case_idx on support_messages (case_id, created_at);

-- Messages that a provider would send. Nothing is sent in this version.
create table outbox (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  event text not null,
  channel text not null check (channel in ('sms','email')),
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  created_at timestamptz not null default now(),
  unique (order_id, event, channel)
);
create function queue_order_message() returns trigger language plpgsql security definer set search_path = public as $$
declare e text;
begin
  if new.order_status is distinct from old.order_status and new.order_status in ('confirmed','cancelled') then e := new.order_status; end if;
  if new.fulfilment_status is distinct from old.fulfilment_status and new.fulfilment_status in
      ('handed_to_courier','delivered','failed') then e := new.fulfilment_status; end if;
  if e is not null then
    insert into outbox (order_id, event, channel)
      values (new.id, e, case when new.contact like '%@%' then 'email' else 'sms' end) on conflict do nothing;
  end if;
  return null;
end $$;
create trigger order_message after update on orders for each row execute function queue_order_message();

-- Only the buyer of a delivered item may review it. Editing sends it for approval again.
create function submit_review(p_item uuid, p_rating integer, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid; p uuid;
begin
  select i.order_id, v.product_id into o, p from order_items i join orders ord on ord.id = i.order_id
    join product_variants v on v.id = i.variant_id
    where i.id = p_item and ord.fulfilment_status = 'delivered';
  if o is null or not owns_order(o) then raise exception 'shop:not_allowed'; end if;
  insert into product_reviews (order_item_id, order_id, product_id, rating, body) values (p_item, o, p, p_rating, p_body)
    on conflict (order_item_id) do update set rating = excluded.rating, body = excluded.body, status = 'pending',
      rejection_reason = null, appeal = null, submitted_at = now(), decided_by = null, decided_at = null;
end $$;

create function appeal_review(p_item uuid, p_text text) returns void language plpgsql security definer set search_path = public as $$
begin
  update product_reviews set appeal = p_text, status = 'pending', submitted_at = now()
    where order_item_id = p_item and status = 'rejected' and appeal is null and owns_order(order_id);
  if not found then raise exception 'shop:not_allowed'; end if;
end $$;

-- What anyone may see: no order, buyer or contact details.
create view public_reviews with (security_barrier) as
  select product_id, rating, body, submitted_at from product_reviews where status = 'approved';
create view public_questions with (security_barrier) as
  select product_id, body, answer, asked_at from product_questions where status = 'published';
grant select on public_reviews, public_questions to anon;

-- A case belongs to the browser that opened it, or to an account holding its contact.
create function owns_case(c uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from support_cases s where s.id = c and (s.guest_hash = guest()
    or s.contact in (select contact from account_contacts where account_id = my_account())))
$$;
create function open_case(p_contact text, p_category text, p_subject text, p_body text) returns bigint
language plpgsql security definer set search_path = public as $$
declare c support_cases;
begin
  if not exists (select 1 from guest_verifications where guest_hash = guest() and contact = p_contact
      and verified_at > now() - interval '30 minutes') then raise exception 'shop:not_verified'; end if;
  if (select count(*) from support_cases where contact = p_contact and received_at > now() - interval '1 day') >= 5 then
    raise exception 'shop:too_many_cases'; end if;
  insert into support_cases (guest_hash, contact, channel, category, subject)
    values (guest(), p_contact, 'website', p_category, p_subject) returning * into c;
  insert into support_messages (case_id, from_staff, body) values (c.id, false, p_body);
  return c.reference;
end $$;
-- A reply to a resolved or closed case asks for further review.
create function reply_case(p_reference bigint, p_body text) returns void language plpgsql security definer set search_path = public as $$
declare c support_cases;
begin
  select * into c from support_cases where reference = p_reference for update;
  if not found or not owns_case(c.id) then raise exception 'shop:missing'; end if;
  insert into support_messages (case_id, from_staff, body) values (c.id, false, p_body);
  update support_cases set status = case when status in ('resolved','closed') then 'reopened'
    when status = 'waiting' then 'open' else status end where id = c.id;
end $$;

do $$ declare t text; begin
  foreach t in array array['product_reviews','product_questions','support_cases','support_messages','outbox'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon', t);
    execute format('create policy owner_all on %I to owner_app using (true) with check (true)', t);
    execute format('grant select on %I to owner_app', t);
  end loop;
  foreach t in array array['product_reviews','product_questions','support_cases'] loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
  end loop;
end $$;
grant update on product_reviews, product_questions, support_cases to owner_app;
grant insert on support_cases, support_messages to owner_app;
create policy own on product_reviews for select to shop_app using (owns_order(order_id));
create policy own on product_questions to shop_app using (guest_hash = guest()) with check (guest_hash = guest() and status = 'pending' and answer is null);
create policy own on support_cases for select to shop_app using (owns_case(id));
create policy own on support_messages for select to shop_app using (owns_case(case_id));
grant select on product_reviews, support_cases, support_messages to shop_app;
grant select, insert on product_questions to shop_app;

do $$ declare f text; begin
  foreach f in array array['submit_review(uuid,integer,text)','appeal_review(uuid,text)','owns_case(uuid)',
    'open_case(text,text,text,text)','reply_case(bigint,text)','queue_order_message()'] loop
    execute format('revoke all on function %s from public', f);
  end loop;
end $$;
grant execute on function submit_review(uuid,integer,text), appeal_review(uuid,text), owns_case(uuid),
  open_case(text,text,text,text), reply_case(bigint,text) to shop_app;
