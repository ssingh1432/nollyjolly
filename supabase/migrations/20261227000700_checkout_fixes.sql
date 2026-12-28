-- Fixes found by simulated users.
-- Unpaid orders must not lock stock: one at a time per contact and per browser or account.
create function one_unpaid_order() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.contact));
  if exists (select 1 from orders where order_status = 'pending_confirmation' and hold_expires_at > now()
      and (contact = new.contact or guest_hash = new.guest_hash)) then
    raise exception 'shop:unpaid_order';
  end if;
  return new;
end $$;
create trigger one_unpaid before insert on orders for each row execute function one_unpaid_order();
revoke all on function one_unpaid_order() from public;

-- Whether a quantity can be supplied, without revealing the stock level.
create function can_supply(v uuid, q integer) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(sum(b.on_hand - b.reserved - b.damaged), 0) >= q
  from inventory_balances b join warehouses w on w.id = b.warehouse_id and w.is_active where b.variant_id = v
$$;
revoke all on function can_supply(uuid, integer) from public;
grant execute on function can_supply(uuid, integer) to shop_app;
