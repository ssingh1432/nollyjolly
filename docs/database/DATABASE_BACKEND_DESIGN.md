# NollyJolly — Database and Backend Design

**Phase:** 3 — Database and Backend Design  
**Status:** In progress — design only  
**Architecture baseline:** Approved Phase 2 Architecture Design Document  
**Date opened:** 16 December 2026

> This document is a design workspace. No Supabase project has been selected or created for NollyJolly through this phase, and no production database, table, policy, migration, API or application code is being changed by this document.

## 1. Phase 3 objective

Translate the approved architecture into a reviewable, secure and implementable database/backend specification before application development.

## 2. Deliverables

1. Database region and environment strategy.
2. Domain model and entity relationship diagram.
3. Table catalogue with purpose, columns, types, nullability and defaults.
4. Primary keys, foreign keys, unique constraints, checks and indexes.
5. Tenant/business ownership and staff/customer identity model.
6. Supabase Auth integration and profile lifecycle.
7. Row Level Security (RLS) policy matrix and role/permission model.
8. Inventory ledger, reservations, transfers and reconciliation design.
9. Order, checkout, payment, refund and COD state machines.
10. Currency, pricing, tax and landed-cost data model.
11. API route catalogue, request/response contracts and error conventions.
12. Webhook verification, idempotency, retries and background-job design.
13. Storage bucket and object-access policy.
14. Migration, seed-data, backup and rollback strategy.
15. Automated database, authorization, integration and workflow tests.

## 3. Fixed architecture constraints

- PostgreSQL through Supabase; Supabase Auth for identity.
- Next.js server-side application layer; browser is untrusted.
- Modular monolith; no separate backend service at launch without a documented reason.
- Customer-facing currency NPR; supplier/import currencies NPR, INR and USD.
- Exact monetary representation; no floating-point arithmetic for money.
- Immutable order-item commercial snapshots.
- Append-only inventory movement history and auditable financial corrections.
- Idempotent payment and webhook processing.
- RLS on every table in exposed schemas; policies must implement actual row-level authorization, not merely require an authenticated session.
- No service-role or secret keys in browser code.
- Human approval for sensitive financial, legal, pricing and privileged-access actions.
- Separate development, staging and production credentials/data.
- No production customer data in development or test environments.

## 4. Design rules

- Use explicit, lowercase snake_case identifiers.
- Prefer UUID primary keys for application entities unless a documented reason supports another type.
- Use timestamptz for event timestamps and store instants consistently.
- Use numeric(p,s) or integer minor units for money, with an explicit ISO currency code; final precision/scale is to be decided and documented.
- Use foreign keys and database constraints to enforce invariants.
- Index foreign-key columns and measured query paths; avoid speculative over-indexing.
- Keep high-value transactional data relational. Use JSONB only for genuinely flexible attributes or provider payload snapshots with validation and retention rules.
- Avoid hard deletes for orders, payment records, stock movements, posted accounting entries and audit records.
- Use explicit state machines and transition validation for orders, payments, returns and purchase orders.
- Design RLS by actor and operation (customer, staff role, service process), including ownership and branch/warehouse scope where relevant.
- Views exposed to clients must not accidentally bypass RLS; use security-invoker semantics where supported and test them.
- Any privileged database function requires a specific security review, constrained execution privileges and tests.

## 5. Current design status

No detailed schema has been approved yet. Entity lists in the Phase 2 architecture are conceptual only and must be normalised and validated in this phase. Do not create database objects from the conceptual list without an approved schema and migration plan.

## 6. Decision log

| ID | Decision | Status |
|---|---|---|
| DB-001 | PostgreSQL is the approved database engine; Supabase is the selected managed platform | Approved by Business Owner in Phase 3 |
| DB-002 | Supabase Auth is the selected identity provider | Approved in Phase 2 |
| DB-003 | Plan for the Mumbai, India region, subject to confirmation that it is available for the chosen Supabase plan at project-creation time | Selected; availability verification pending |
| DB-004 | Environment/project separation and cost model | Open |
| DB-005 | Identity/profile and staff authorization model | Open |
| DB-006 | Detailed schema, constraints and indexes | Open |
| DB-007 | RLS policy matrix | Open |
| DB-008 | API and workflow contracts | Open |

## 7. Approval gate

At the end of Phase 3, the Business Owner reviews and approves the database/backend specification. Approval is required before creating or modifying a Supabase project, applying migrations, implementing APIs, or deploying backend code.
