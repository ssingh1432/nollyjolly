-- Owners add, rename and hide categories. Nothing is deleted except an emptied translation.
grant insert, update on categories, category_translations to owner_app;
grant delete on category_translations to owner_app;
grant insert on product_attribute_definitions to owner_app;
do $$ declare t text; begin
  foreach t in array array['categories','category_translations'] loop
    execute format('create trigger audit_row after insert or update or delete on %I for each row execute function audit.record()', t);
  end loop;
end $$;
