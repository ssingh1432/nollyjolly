-- A price set on the Prices screen records its margin, and the cost when no purchase has given one.
alter table price_proposals add column entered_cost numeric(18,4) check (entered_cost > 0),
  add column margin_percent numeric(5,2) check (margin_percent >= 0 and margin_percent < 100);
