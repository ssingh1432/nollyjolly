-- Security test finding 6: discarding the browser cookie must not allow endless questions or replies.
create function limit_questions() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(1004);
  if (select count(*) from product_questions where status = 'pending') >= 100 then
    raise exception 'shop:too_many_cases';
  end if;
  return new;
end $$;
create trigger limit_questions before insert on product_questions for each row execute function limit_questions();

-- At most 10 customer messages on one case in an hour.
create function limit_replies() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.case_id::text));
  if (select count(*) from support_messages where case_id = new.case_id and not from_staff
      and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'shop:too_many_cases';
  end if;
  return new;
end $$;
create trigger limit_replies before insert on support_messages for each row
  when (not new.from_staff) execute function limit_replies();

revoke all on function limit_questions() from public;
revoke all on function limit_replies() from public;
