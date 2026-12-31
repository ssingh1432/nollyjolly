-- Approving a return or exchange only agrees to it. Stock and money change when the item is back and checked.
alter table order_items add column returned_quantity integer not null default 0 check (returned_quantity >= 0),
  add column exchanged_quantity integer not null default 0 check (exchanged_quantity >= 0),
  add constraint order_items_back_check check (returned_quantity + exchanged_quantity <= quantity);
-- What is owed back. Empty means the whole order.
alter table orders add column refund_amount numeric(18,4);
alter table order_change_requests drop constraint order_change_requests_status_check;
alter table order_change_requests add constraint order_change_requests_status_check
  check (status in ('pending','accepted','rejected','received'));

-- p_lines: [{"item": uuid, "good": n, "damaged": n, "send": variant uuid for an exchange}]
create function receive_return(p_request uuid, p_lines jsonb) returns void language plpgsql security definer set search_path = public as $$
declare r order_change_requests; o orders; i order_items; l record; v_qty integer; v_owed numeric := 0; v_any boolean := false;
begin
  select * into r from order_change_requests where id = p_request and status = 'accepted'
    and request_type in ('return_faulty','exchange','change_of_mind') for update;
  if not found then raise exception 'shop:not_allowed'; end if;
  select * into o from orders where id = r.order_id for update;
  for l in select * from jsonb_to_recordset(p_lines) as x(item uuid, good integer, damaged integer, send uuid) loop
    v_qty := coalesce(l.good, 0) + coalesce(l.damaged, 0);
    if coalesce(l.good, 0) < 0 or coalesce(l.damaged, 0) < 0 then raise exception 'shop:invalid'; end if;
    continue when v_qty = 0;
    select * into i from order_items where id = l.item and order_id = o.id;
    if not found then raise exception 'shop:missing'; end if;
    if v_qty > i.quantity - i.returned_quantity - i.exchanged_quantity
        or (r.request_type = 'exchange' and i.exchanged_quantity > 0) then raise exception 'shop:too_many'; end if;
    if r.request_type <> 'return_faulty' and not i.returnable then raise exception 'shop:not_returnable'; end if;
    v_any := true;
    insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, damaged_delta, reference_id, idempotency_key, actor, reason)
      values (i.variant_id, i.warehouse_id, 'return', v_qty, coalesce(l.damaged, 0), o.id, 'rr-' || r.id || '-' || i.id,
        current_setting('app.actor', true), 'Order ' || o.order_number || ' returned');
    if r.request_type <> 'exchange' then
      update order_items set returned_quantity = returned_quantity + v_qty where id = i.id;
      v_owed := v_owed + i.unit_price * v_qty;
      continue;
    end if;
    -- The replacement is another size or colour of the same product at the same price.
    if not exists (select 1 from product_variants n join product_variants was on was.product_id = n.product_id
        left join variant_prices np on np.variant_id = n.id and np.effective_from <= now() and (np.effective_until is null or np.effective_until > now())
        left join variant_prices wp on wp.variant_id = was.id and wp.effective_from <= now() and (wp.effective_until is null or wp.effective_until > now())
        where n.id = l.send and was.id = i.variant_id and (n.id = was.id or np.selling_price = wp.selling_price)) then
      raise exception 'shop:invalid'; end if;
    perform 1 from inventory_balances b where b.variant_id = l.send and b.warehouse_id = i.warehouse_id
      and b.on_hand - b.reserved - b.damaged >= v_qty for update;
    if not found then raise exception 'shop:out_of_stock'; end if;
    insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
      values (l.send, i.warehouse_id, 'sale', -v_qty, o.id, 'ex-' || r.id || '-' || i.id,
        current_setting('app.actor', true), 'Order ' || o.order_number || ' replacement');
    update order_items set exchanged_quantity = exchanged_quantity + v_qty where id = i.id;
  end loop;
  if not v_any then raise exception 'shop:invalid'; end if;
  if v_owed > 0 and o.payment_status in ('paid_test','refund_due','refunded') then
    update orders set refund_amount = v_owed + case when o.payment_status = 'refund_due' then coalesce(o.refund_amount, o.total) else 0 end,
      payment_status = 'refund_due', refund_reference = null where id = o.id;
  end if;
  update order_change_requests set status = 'received', decided_by = current_setting('app.actor', true) where id = r.id;
end $$;

-- For an item that never arrives, or that fails the check.
create function close_return(p_request uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update order_change_requests set status = 'rejected', decided_by = current_setting('app.actor', true)
    where id = p_request and status = 'accepted' and request_type in ('return_faulty','exchange','change_of_mind');
  if not found then raise exception 'shop:not_allowed'; end if;
end $$;
revoke all on function receive_return(uuid, jsonb), close_return(uuid) from public;
grant execute on function receive_return(uuid, jsonb), close_return(uuid) to owner_app;
