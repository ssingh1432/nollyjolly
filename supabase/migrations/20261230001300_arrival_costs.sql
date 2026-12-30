-- More shipment costs, shared between items like freight. Shipments saved earlier had none.
alter table arrivals add column insurance numeric(18,4) not null default 0 check (insurance >= 0);
alter table arrivals add column handling numeric(18,4) not null default 0 check (handling >= 0);
alter table arrivals add column other_cost numeric(18,4) not null default 0 check (other_cost >= 0);
