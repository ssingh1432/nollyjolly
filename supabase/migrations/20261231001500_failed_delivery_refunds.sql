-- A failed delivery can be sent again (two attempts in all) or taken back into stock,
-- and a refund that is due can be recorded as paid.
alter table orders add column delivery_attempts integer not null default 0;
alter table orders add column refund_reference text;
update orders set delivery_attempts = 1 where fulfilment_status in ('handed_to_courier','delivered','failed');
alter table orders drop constraint orders_payment_status_check;
alter table orders add constraint orders_payment_status_check
  check (payment_status in ('awaiting','paid_test','refund_due','refunded','not_paid'));
alter table inventory_movements drop constraint inventory_movements_movement_type_check;
alter table inventory_movements add constraint inventory_movements_movement_type_check
  check (movement_type in ('opening','receipt','adjustment','sale','return'));

-- Stock leaves the shelf at the first handover only, and comes back when the parcel does.
create or replace function advance_order(p_order uuid, p_to text) returns void language plpgsql security definer set search_path = public as $$
declare o orders; i record;
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'shop:missing'; end if;
  if o.order_status not in ('confirmed','processing') or not (
      (o.fulfilment_status = 'unpacked' and p_to = 'packed') or
      (o.fulfilment_status = 'packed' and p_to = 'handed_to_courier') or
      (o.fulfilment_status = 'handed_to_courier' and p_to in ('delivered','failed')) or
      (o.fulfilment_status = 'failed' and p_to = 'returned') or
      (o.fulfilment_status = 'failed' and p_to = 'handed_to_courier' and o.delivery_attempts < 2)) then
    raise exception 'shop:not_allowed'; end if;
  if p_to = 'returned' then
    for i in select * from order_items where order_id = o.id loop
      insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
        values (i.variant_id, i.warehouse_id, 'return', i.quantity, o.id, 'return-' || i.id,
          current_setting('app.actor', true), 'Order ' || o.order_number || ' returned');
    end loop;
    update orders set order_status = 'cancelled',
      payment_status = case when payment_status = 'paid_test' then 'refund_due' else 'not_paid' end where id = o.id;
    return;
  end if;
  if p_to = 'handed_to_courier' and o.fulfilment_status = 'packed' then
    perform release_hold(o.id);
    for i in select * from order_items where order_id = o.id loop
      insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, reference_id, idempotency_key, actor, reason)
        values (i.variant_id, i.warehouse_id, 'sale', -i.quantity, o.id, 'sale-' || i.id,
          current_setting('app.actor', true), 'Order ' || o.order_number);
    end loop;
  end if;
  update orders set fulfilment_status = p_to,
    delivery_attempts = delivery_attempts + (p_to = 'handed_to_courier')::int,
    order_status = case when p_to = 'delivered' then 'completed' else 'processing' end,
    delivered_at = case when p_to = 'delivered' then now() end where id = o.id;
end $$;

-- Records that the money was sent back; it does not move any money.
create function mark_refunded(p_order uuid, p_reference text) returns void language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(p_reference, '')) not between 3 and 100 then raise exception 'shop:invalid'; end if;
  update orders set payment_status = 'refunded', refund_reference = p_reference
    where id = p_order and payment_status = 'refund_due';
  if not found then raise exception 'shop:not_allowed'; end if;
end $$;
revoke all on function mark_refunded(uuid, text) from public;
grant execute on function mark_refunded(uuid, text) to owner_app;
