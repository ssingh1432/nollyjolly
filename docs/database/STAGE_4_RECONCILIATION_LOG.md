# Stage 4 — Reconciliation and Technical Review Log

**Status:** Completed and approved by the Business Owner; merged to `main` through PR #5 on 18 December 2026.  
**Merged branch:** `docs/phase-3-database-backend-reconciled`  
**Baseline:** Current `main` at the time the clean reconciliation branch was created.  
**Boundary:** Documentation only. No application code, SQL migrations, database objects, integrations, infrastructure, provider accounts or deployments have been created or changed.

## 1. Branch and historical PR reconciliation

- Historical PR #4 (`docs/phase-3-database-backend-design` → `main`) is closed and was not merged; PR #5 is the approved replacement.
- The old branch was previously verified as 247 commits ahead and 44 behind the main baseline.
- Main already contained later and more complete versions of several documents in the old PR change set, including API contract sections 13–14, the core domain ERD and the table-by-table RLS appendix.
- The clean working branch `docs/phase-3-database-backend-reconciled` was created from current main and is the only branch used for this reconciliation.
- PR #4 is closed and superseded by PR #5. Do not reopen the old branch; it remains historical input only and was not merged to `main`.

## 2. Canonical documents reconciled

The following documents were reviewed and updated on the clean branch:

1. `docs/database/CORE_COMMERCE_DATA_DICTIONARY.md` — typed fields, nullability, defaults, actor identity, checkout quote, reservations, COD, refunds, cart concurrency and order status projections.
2. `docs/database/SCHEMA_CATALOG.md` — exhaustive ordered field-name list for every dictionary table.
3. `docs/database/INDEX_AND_CONSTRAINT_CATALOG.md` — exact uniqueness keys, FK index requirements, idempotency, currency precision, rounding and cross-row transaction invariants.
4. `docs/database/DOMAIN_MODEL.md` — actor principal relationships, checkout/reservation ownership, inventory projections, webhook lineage and COD/receipt relationships.
5. `docs/database/ACCESS_CONTROL_RLS.md` — 93 table assignments, explicit direct-client grant outcomes, server/worker paths, service principals and public field allow-lists.
6. `docs/database/COMMERCE_WORKFLOWS.md` — atomic checkout, order-owned reservations, balance projection changes, payment/COD mapping, goods-receipt transitions and order completion/closure.
7. `docs/api/API_CONTRACTS.md` — canonical customer order-number routes, quote identifier mapping, cart/balance versions, unified change-request route and route-by-route permission/operation matrix.
8. `docs/database/INTEGRATIONS_STORAGE_TESTING.md` — specific schema, actor, checkout, stock, payment, COD, procurement, authorization, money and recovery acceptance tests.
9. `docs/database/TRACEABILITY_MATRIX.md` — DB-001 through DB-230 mapping and explicit DB-007/DB-008 approval state.
10. `docs/database/STANDARDS.md` and `docs/database/DATABASE_BACKEND_DESIGN.md` — updated authoritative links, design status and engineering consistency rules.

## 3. Verified consistency checks

### 3.1 Table and field coverage

A fresh comparison of the current branch found:

- Core data dictionary: **93 table definitions**.
- Schema catalogue: all **93 table names** are present.
- Schema catalogue field-name lists: **93/93 exactly match** the ordered field names in the data dictionary.
- Missing tables: **0**.
- Extra table definitions: **0**. The five additional schema rows are namespaces (`public`, `app_private`, `integration`, `audit`, `reporting`), not tables.

The data dictionary is authoritative for SQL types, nullability, defaults and field rules. The schema catalogue is authoritative for table inventory and ordered field-name lists.

### 3.2 RLS and direct-client access assignment

- Data dictionary tables: **93**.
- Table-by-table RLS assignments: **93**.
- Missing assignments: **0**.
- Unknown/extra assignments: **0**.
- Every assignment has an explicit direct-client grant outcome and an authorised server/worker path.
- Public catalogue fields have explicit column allow-lists; route-only, finance/security, worker and private tables revoke direct `anon`/`authenticated` table privileges.
- The design explicitly distinguishes row-level RLS from column-level protection. RLS alone does not hide internal columns.
- Service-role bypass is not the normal customer request path. The proposed restricted server database role must not have `BYPASSRLS`; its exact identity-context mechanism must be validated against current Supabase documentation and negative tests before implementation.

This is a complete policy/grant design assignment, not evidence that SQL grants or RLS policies have been implemented or tested against a live database.

### 3.3 Index and constraint alignment

- The index/constraint catalogue references only known dictionary tables.
- A field-name comparison found no undefined index/constraint columns.
- The previously ambiguous aliases were resolved:
  - checkout idempotency uses persisted `actor_scope_hash` plus `idempotency_key`;
  - inventory movement deduplication uses `reference_type`, `reference_id` and `idempotency_key`;
  - shipment tracking uses `courier_provider_id` and `tracking_reference`;
  - landed-cost allocation uses `landed_cost_expense_id` and `purchase_order_item_id`;
  - coupon redemption has explicit idempotency and coupon/order uniqueness.
- Cross-row invariants are assigned to locked transactions/domain operations rather than incorrectly expressed as row CHECK constraints.
- Currency storage, minor-unit rounding points, FX evidence and landed-cost allocation reconciliation are specified. Nepal statutory tax/invoice treatment remains subject to professional review.

### 3.4 Actor identity and approval controls

- Four event/audit table families use explicit `actor_profile_id` and `actor_service_principal_id` foreign keys.
- Exactly one actor reference is populated and must match `actor_type`.
- Non-human identities are registered in `service_principals` and scoped to named purposes.
- Human requester, approver, reviewer and refund requester fields reference real Auth-linked profiles.
- AI/worker/provider identities cannot impersonate humans, self-approve, grant themselves permissions or bypass human approval.

### 3.5 Checkout, cart and inventory

- `checkout_sessions.id` is the canonical API `quote_id`.
- Quotes persist an indicative snapshot and expiry; quote creation does not reserve stock or guarantee a price.
- `carts.version` and `inventory_balances.version` support optimistic concurrency.
- Order placement atomically creates the order, order snapshots, order-owned reservation, reservation items, reserved-balance projection updates, payment/COD record, events, outbox and idempotency outcome.
- `stock_reservations.order_id` is mandatory; checkout-session-owned reservations have been removed from the launch model.
- Physical stock movement, active reservation projection and damaged stock are distinct concepts. Reservation consume/release/expiry operations update projections transactionally.

### 3.6 Payment, webhook and COD

- `webhook_inbox` is the durable provider-delivery receipt and deduplication boundary.
- A normalised `payment_events` row links to its source inbox receipt; non-payment webhooks do not create payment events.
- Payment attempts, verified payment facts, order payment projection and refunds are separate lifecycles.
- COD stores expected, courier-collected, courier-remitted and independently business-received amounts with separate evidence references.
- Delivery tracking is never treated as proof of business receipt. Variances require evidence, reason and Business Owner-authorised financial resolution.

### 3.7 Procurement, fulfilment and customer API

- Goods receipt has an explicit state transition table; final inspection requires accepted + damaged + rejected quantities to equal received quantity.
- Only accepted receipt quantities create sellable stock movements.
- Shipment quantities across all shipments cannot exceed the ordered quantity; this is enforced transactionally.
- Order payment and fulfilment projections have canonical values and mappings from verified source facts.
- Customer order endpoints consistently use `{orderNumber}`; internal UUIDs are not interchangeable public identifiers.
- Cancellation, address, contact and quantity changes use one canonical change-request route; submitting a request does not execute it.
- The API route catalogue contains **49 route entries** and the route-level operation matrix contains **54 controls** because combined GET/POST admin entries are split into their individual operations. All route paths are mapped, and every mapped permission key exists in the RLS permission vocabulary.

### 3.8 Integration and test design

The integration/test document now specifies acceptance cases for:
- schema/FK/constraint and actor-principal integrity;
- concurrent checkout, reservation projection and idempotency;
- webhook lineage, duplicates, invalid signatures and contradictory events;
- COD collection/remittance/receipt evidence and variance;
- partial receipts, damaged stock, partial shipments and quantity limits;
- RLS, column allow-lists, direct Data API denial and service-principal scope;
- currency rounding, API conflicts, migrations, backup/restore and external-effect recovery.

These tests are written specifications. They have not been executed because no database or application implementation exists.

## 4. Remaining external verification dependencies and deferred scope

These items are explicitly documented and must be resolved before the affected implementation or release:

1. **Implementation verification:** DB-007 RLS and DB-008 API/workflow designs are approved. Their negative authorization, integration and contract tests remain mandatory during later implementation, before release.
2. **Nepal legal/accounting review:** consumer return/warranty wording, tax/invoice/credit-note fields, statutory numbering, retention, legal holds and cross-border data handling.
3. **Provider onboarding:** official current eSewa/Khalti/bank/courier API versions, merchant eligibility, webhook signatures, tracking/COD mappings, fees and settlement evidence.
4. **Supabase project creation:** verify Mumbai-region availability, plan, exposed-schema configuration, backup/PITR capability, pricing and supported server database-role/identity-context design.
5. **Business-owner decisions:** staff role bundles, approval thresholds, supplier/importer-of-record evidence route and SKU/barcode issuance convention.
6. **Future modules:** future capability tables remain planning placeholders until their own complete schema, API, RLS, workflow and test designs are approved.

These are not silently guessed or represented as already verified.

## 5. Stage 4 exit status

The documentation reconciliation pass has resolved the identified cross-document technical inconsistencies and the latest structural checks pass:

- [x] 93/93 dictionary tables appear in the schema catalogue.
- [x] 93/93 schema field-name lists match the dictionary.
- [x] 93/93 tables have explicit RLS/direct-client access assignments.
- [x] Index/constraint field references match defined dictionary columns.
- [x] Event actor identity uses explicit human/service-principal FKs.
- [x] Checkout quote, order reservation and inventory projection rules align.
- [x] Webhook/payment and COD evidence models align.
- [x] Goods-receipt, payment and fulfilment lifecycle rules are specified.
- [x] Customer order routes and route-level permission controls align.
- [x] Integration, migration, backup, restore and negative-test requirements are documented.
- [x] DB-001 through DB-230 traceability is retained.
- [x] Business Owner reviewed and explicitly approved the Stage 4 technical design; PR #5 was merged to `main`.

**Stage 4 documentation is complete, formally approved and merged. Approval is for the design only; it does not authorise implementation.**

## 6. Absolute implementation boundary

No coding, application development, SQL, migration generation/application, Supabase project creation, database object creation, R2 bucket creation, provider integration, infrastructure purchase, DNS change or deployment may begin until the full documentation programme is complete, consolidated, cross-audited and explicitly approved by the Business Owner.


## 7. Business Owner approval and merge record

- Approved replacement PR: [#5 — Stage 4: Reconciled database and backend design](https://github.com/ssingh1432/nollyjolly/pull/5).
- PR #5 was closed as merged on 18 December 2026. Merge commit: `29ee64bf80f81e96b67360bd8cfc9e596456feba`.
- GitHub verification confirmed `main` points to the same merge commit.
- Historical PR #4 is closed and was not merged. PR #5 is the approved replacement; do not reopen or merge the superseded PR #4 branch.
