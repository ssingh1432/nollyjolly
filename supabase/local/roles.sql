-- Local PostgreSQL only: Supabase already provides this role.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
end $$;
