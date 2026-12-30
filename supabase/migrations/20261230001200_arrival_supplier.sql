-- Who each shipment was bought from, and the number on their bill. Shipments saved earlier have neither.
alter table arrivals add column supplier_id uuid references suppliers(id);
alter table arrivals add column bill_number text check (length(bill_number) <= 60);
