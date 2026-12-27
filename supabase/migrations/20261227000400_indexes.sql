-- Lookups that had no index. Primary keys and unique constraints already cover the rest.
create index orders_open_idx on orders (placed_at) where order_status in ('confirmed','processing');
create index orders_hold_idx on orders (hold_expires_at) where order_status = 'pending_confirmation';
create index order_items_order_idx on order_items (order_id);
create index order_requests_order_idx on order_change_requests (order_id);
create index order_access_order_idx on order_access (order_id);
create index guest_verifications_guest_idx on guest_verifications (guest_hash, contact, created_at desc);
create index wishlist_shares_guest_idx on wishlist_shares (guest_hash);
create index product_media_product_idx on product_media (product_id, sort_order);
