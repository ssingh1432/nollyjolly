-- LOCAL PostgreSQL only. The website's logins: no rights of their own, each can become only its one role.
-- On a hosted database create these with strong passwords kept outside the repository.
do $$ declare l text[]; begin
  foreach l slice 1 in array array[['web_public','anon'],['web_shop','shop_app'],['web_owner','owner_app']] loop
    if not exists (select 1 from pg_roles where rolname = l[1]) then
      execute format('create role %I login noinherit password ''local_only''', l[1]);
    end if;
    execute format('grant %I to %I', l[2], l[1]);
  end loop;
end $$;
