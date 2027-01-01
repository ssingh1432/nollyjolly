-- Each accountant file download is written into the history (Phase 14 section 5).
create function record_accountant_download(p_month text) returns void language plpgsql security definer set search_path = audit, public as $$
begin
  insert into audit.events (actor, action, table_name, after)
    values (coalesce(nullif(current_setting('app.actor', true), ''), 'system'), 'download', 'accountant_file',
      jsonb_build_object('month', p_month));
end $$;
revoke all on function record_accountant_download(text) from public;
grant execute on function record_accountant_download(text) to owner_app;
