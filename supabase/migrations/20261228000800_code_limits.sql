-- Security test findings: one stranger must not be able to use up a customer's codes, and codes to
-- many numbers need a ceiling before a provider charges for them.
-- `source` is a hash of the visitor address, kept for one hour, and empty when no address is trusted.
alter table guest_verifications add column source text;
create index guest_verifications_recent_idx on guest_verifications (created_at);

drop function code_allowed(text);
create function code_allowed(p_contact text, p_source text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  -- One request is counted at a time, so parallel requests cannot pass the limits together.
  perform pg_advisory_xact_lock(1003);
  update guest_verifications set source = null where source is not null and created_at < now() - interval '1 hour';
  return (
    select count(*) < 300
      and count(*) filter (where contact = p_contact) < 10
      and count(*) filter (where source = p_source) < 20
      and count(*) filter (where source = p_source and contact = p_contact) < 3
      and not coalesce(bool_or(contact = p_contact and guest_hash = guest()
        and created_at > now() - interval '60 seconds'), false)
    from guest_verifications where code_hash <> '' and created_at > now() - interval '1 hour');
end $$;
revoke all on function code_allowed(text, text) from public;
grant execute on function code_allowed(text, text) to shop_app;
