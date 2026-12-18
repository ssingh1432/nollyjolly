# Stage 4 — Reconciliation and Technical Review Log

**Status:** In progress — internal review only; not approved for implementation.
**Working branch:** `docs/phase-3-database-backend-reconciled`
**Baseline:** Current `main` at the time this review branch was created.
**Boundary:** Documentation only. No application code, SQL migrations, database objects, integrations, infrastructure or deployment changes are authorised.

## 1. Pull request and branch reconciliation

- Historical PR #4 (`docs/phase-3-database-backend-design` → `main`) is divergent and reports merge conflicts.
- The old branch is 247 commits ahead and 44 behind the current main baseline.
- The current main branch already contains the Phase 3 document set, including later and more detailed versions of several files than those on the old PR branch.
- Examples verified by content comparison:
  - `API_CONTRACTS.md` on main contains sections 13–14 (request/response shapes and contract-to-schema mapping); the old branch version ends at section 12.
  - `DOMAIN_MODEL.md` on main contains the core ERD; the old branch version does not.
  - `ACCESS_CONTROL_RLS.md` on main contains a table-by-table policy assignment appendix; the old branch version does not.
- The clean reconciliation branch was created from current main. It initially had zero divergence from main. No merge was performed.
- Do not merge PR #4 merely to clear the GitHub warning. Its content must be treated as historical input; the newer main versions are the current comparison baseline.

## 2. Changes made on the reconciliation branch

1. Corrected the working-branch reference in `docs/database/DATABASE_BACKEND_DESIGN.md` to `docs/phase-3-database-backend-reconciled`.
2. Renamed the out-of-order heading `## 5.1 Table-by-table policy assignment` in `docs/database/ACCESS_CONTROL_RLS.md` to `## Appendix A. Table-by-table policy assignment`. This corrects the misleading section numbering without changing policy content.

These are documentation-only edits. They do not resolve or merge the historical PR.

## 3. Initial verified consistency findings

### 3.1 RLS table coverage is incomplete

A programmatic comparison of the 92 table headings in `CORE_COMMERCE_DATA_DICTIONARY.md` against the table-by-table policy assignment in `ACCESS_CONTROL_RLS.md` found only 51 explicit table assignments. The following 41 tables do not yet have an individual policy-class row:

- payment_attempts, payment_events, refunds
- shipments, shipment_items, tracking_events
- product_attribute_definitions, product_attribute_values, variant_attribute_values
- product_media
- size_chart_templates, size_chart_versions, size_chart_measurements, size_chart_values, product_size_chart_assignments
- promotion_campaigns, coupons, coupon_redemptions, order_promotions
- supplier_documents
- landed_cost_batches, landed_cost_expenses, landed_cost_allocations
- delivery_zones
- return_requests, return_items
- cod_remittances
- customer_consent_events
- notification_attempts
- brands
- order_change_requests, order_documents, delivery_rate_rules
- preorder_rules, preorder_allocations
- approval_requests, approval_decisions
- refund_items
- complaint_cases, warranty_cases
- data_subject_requests

This is a Phase 3 closure blocker. Each table needs an explicit policy class and intended operations, or a documented private/server-only access decision. Do not infer permissions from neighbouring tables.

### 3.2 Data dictionary and schema catalogue

- The 92 launch/support table headings in the core data dictionary were all found in the schema catalogue.
- The catalogue also contains schema namespace rows; those are not tables.
- This name-level match does not yet prove field-level consistency. A field-by-field comparison of types, nullability, defaults, keys, constraints and relationships remains required.

### 3.3 Known design questions requiring resolution

- Define one canonical actor model for human, system, provider and worker actions. In particular, `refunds.requested_by` currently mixes a profile FK with a system-actor alternative in prose.
- Define the exact relationship and deduplication boundary between `webhook_inbox` and `payment_events`; provider event identity must not be processed twice.
- Specify how a stock reservation moves from a checkout session to an order while preserving the “exactly one owner reference” invariant, including transaction and failure cases.
- Specify precisely how `inventory_balances.reserved` is changed when reservation items are created, consumed, released or expired, and how this reconciles to the movement/event records.
- Define currency-specific precision and rounding for NPR, INR and USD, including line-level versus order-level rounding and landed-cost allocation tolerances.
- Complete explicit transition tables and mapping rules for order, payment attempt, order payment, fulfilment, return, refund, purchase order, goods receipt, reservation and COD states.
- Reconcile the order completion condition with delivery confirmation, COD remittance/reconciliation and open return or complaint cases.
- Review identity duplication between Supabase Auth and profile display/contact fields, including verification and update lifecycle.
- Clarify whether business locations and stock warehouses are distinct domain concepts and ensure staff scope FKs point to the correct entity.
- Ensure all referenced approval, promotion, pricing and operational records have complete dictionary definitions and consistent FK relationships.

## 4. Required next review steps

1. Complete field-level comparison across the schema catalogue, core data dictionary, index/constraint catalogue and domain model.
2. Complete all 92 RLS assignments and define the required GRANT/REVOKE plus SELECT/INSERT/UPDATE/DELETE policy behaviour.
3. Cross-check every workflow state and transition against the API contracts and table fields.
4. Verify every API operation has a documented actor, permission, validation, transaction, idempotency, audit and error contract.
5. Review integration inbox/outbox, worker retry/dead-letter, storage access, migration, seed, backup, restore and rollback specifications.
6. Verify DB-001 through DB-230 traceability, distinguishing launch requirements from future approved capabilities.
7. Run a final cross-document consistency audit before presenting Stage 4 to the Business Owner.

## 5. Approval boundary

This log is an internal review record, not a request for Business Owner approval. Stage 4 remains incomplete. No code, SQL, production data, provider credentials or live infrastructure may be changed as part of this review.
