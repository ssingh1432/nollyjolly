# Database Standards

- Every schema change is a reviewed, numbered SQL migration. Never edit an applied migration in place.
- Use explicit types, foreign keys, unique/check constraints and NOT NULL where appropriate.
- Store timestamps in UTC; format Nepal local time in UI.
- Index based on query patterns; review query plans.
- Use transactions for multi-step commerce operations.
- Do not cascade-delete financial/order history without approved retention policy.
- Track stock per variant where relevant; each stock change creates ledger entry with delta, reason, actor and reference.
- Preserve order item name/SKU/variant/price snapshots.
- Use integer minor units or exact decimal arithmetic for money, never binary floating point.
- Payment events are idempotent and retain provider references/status history.
- Landed-cost records retain source expenses and allocation method.
- Use explicit status transitions.
- Enable RLS for client-exposed tables and test anonymous/customer/staff/admin access.
- Service-role credentials are server-only; never use them to bypass application authorization.
- Document table purpose, sensitive fields, relationships, indexes, RLS and retention.