# Database Standards

These standards apply to every NollyJolly database design and later implementation. The Phase 3 design documents are authoritative for the proposed detailed model:
- [Database design index](DATABASE_BACKEND_DESIGN.md)
- [Domain model](DOMAIN_MODEL.md)
- [Schema catalogue](SCHEMA_CATALOG.md)
- [Access control and RLS](ACCESS_CONTROL_RLS.md)
- [Commerce workflows](COMMERCE_WORKFLOWS.md)
- [Integration, storage and testing](INTEGRATIONS_STORAGE_TESTING.md)

## Core standards

- Every schema change is a reviewed, ordered migration. Never edit an applied migration in place.
- Use explicit PostgreSQL types, foreign keys, unique/check constraints and NOT NULL where required.
- Use UUID identifiers for application entities unless a documented exception is approved.
- Store instants as timestamptz in UTC; display Nepal local time in the customer/admin interface.
- Use exact numeric monetary values with an explicit ISO currency code; never binary floating point.
- Document currency-specific rounding and quantity precision.
- Use transactions for multi-step commerce operations and atomic stock reservations.
- Inventory movement history is append-only; current balance is a reconciled projection.
- Preserve order item name, SKU, variant, quantity, price, discount, tax and currency snapshots.
- Payment/webhook processing is idempotent and retains verified provider references/status history.
- Landed-cost records retain source expenses, original currency/FX evidence and allocation method.
- Use separate order, payment, fulfilment and return/refund state machines.
- Do not cascade-delete order, payment, stock movement, posted accounting or audit history.
- Enable RLS on every table in an exposed schema; define explicit table grants and test anonymous/customer/staff/owner access.
- Service-role credentials are server-only; service_role bypass of RLS must not replace application authorization.
- Views and privileged functions require explicit RLS/security review.
- Document table purpose, owner, sensitive fields, relationships, constraints, indexes, RLS, retention and deletion behaviour.
- Test concurrency, duplicate events, negative authorization, migration upgrades and restore/reconciliation before release.

No standard in this file authorises database creation or SQL execution during the documentation programme.
