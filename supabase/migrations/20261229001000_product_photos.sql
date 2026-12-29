-- Product photos. For the local test build the files live in the database; before launch they move to
-- object storage (the media row already holds an opaque key).
create table product_media_files (
  media_id uuid primary key references product_media(id) on delete cascade,
  full_image bytea not null,
  thumbnail bytea not null
);
alter table product_media_files enable row level security;
revoke all on product_media_files from anon;
grant select on product_media_files to anon, owner_app;
grant insert on product_media_files to owner_app;
create policy owner_all on product_media_files to owner_app using (true) with check (true);
-- Visible only when its media row is visible: published photo of a product the public may see.
create policy public_read on product_media_files for select to anon
  using (exists (select 1 from product_media m where m.id = media_id));
grant insert, update, delete on product_media to owner_app;
create trigger audit_row after insert or update or delete on product_media
  for each row execute function audit.record();
