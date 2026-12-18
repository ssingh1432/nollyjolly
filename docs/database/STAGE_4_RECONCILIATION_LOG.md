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
  - `API_CONTRACTS.md` on main contains sections 13–14 (request/response shapes and contract-to-schema mapping); the old PR branch version ends at section 12.
  - `DOMAIN_MODEL.md` on main contains the core ERD; the old PR branch version does not.
  - `ACCESS_CONTROL_RLS.md` on main contains a table-by-table policy assignment appendix; the old PR branch version does not.
- The clean reconciliation branch was created from current main. No merge was performed.
- Do not merge PR #4 merely to clear the GitHub warning. Its content must be treated as historical input; the newer main versions are the current comparison baseline.

## 2. Changes made on the reconciliation branch

1. Corrected the working-branch reference in `docs/database/DATABASE_BACKEND_DESIGN.md` to `docs/phase-3-database-backend-reconciled`.
2. Renamed the out-of-order heading in `docs/database/ACCESS_CONTROL_RLS.md` to `Appendix A. Table-by-table policy assignment`. This corrects the misleading section numbering without changing policy content.
3. Created and linked this reconciliation log.

These are documentation-only edits. They do not resolve or merge the historical PR.

## 3. Verified consistency findings

### 3.1 RLS table coverage — corrected finding

The earlier audit statement that only 51 of 92 tables had individual policy assignments was incorrect for the current branch version. A fresh programmatic comparison of the current files found:

- Core data dictionary: **92 table definitions**.
- RLS appendix: **92 table policy assignments**.
- Missing assignments: **0**.
- Extra/unknown assignments: **0**.

The prior list of 41 supposedly missing tables is therefore withdrawn and must not be used as a current finding.

This does **not** mean RLS is implementation-ready. The appendix defines intended policy classes and outcomes, but concrete GRANT/REVOKE statements, per-operation SELECT/INSERT/UPDATE/DELETE policies (or explicit server-only access decisions), safe column exposure, helper design and negative tests remain open. In particular, PostgreSQL RLS filters rows, not columns. Public/customer-safe access to mixed-sensitivity rows must use column-limited grants, reviewed security-invoker views or server-side projections; a row policy alone cannot hide internal columns.

High-priority rows requiring explicit safe-projection treatment include:
- `promotion_campaigns`: public campaign display must not expose `budget_cap`, `approval_reference` or internal creator metadata.
- `preorder_rules`: public preorder terms must not expose supplier, purchase-order, approval or internal cap-management fields.
- `delivery_rate_rules`: public delivery fee calculation must not expose internal approval/configuration metadata.
- `approval_requests` and `approval_decisions`: requester/approver access must be field-filtered and purpose-limited; sensitive payload snapshots and internal reasons must not be returned indiscriminately.
- Mixed customer/finance records such as `payment_attempts`, `refunds`, `order_documents`, `order_promotions` and `data_subject_requests` must remain behind the documented server-safe projections where column-level disclosure differs by actor.

### 3.2 Schema catalogue and data dictionary

A fresh name-level comparison found:
- Core data dictionary: **92 table definitions**.
- Schema catalogue: all **92** table names are present.
- The five additional schema namespace rows (`public`, `app_private`, `integration`, `audit`, `reporting`) are namespaces, not table definitions.

This confirms table-name coverage only. It does not prove matching field names, SQL types, nullability, defaults, foreign keys, delete behaviour or constraints. The schema catalogue intentionally uses abbreviated summaries in some rows; those summaries need a final field-level alignment pass against the detailed dictionary.

### 3.3 Index and constraint catalogue alignment

The index/constraint catalogue contains several logical aliases or scope fields that are not yet represented explicitly in the detailed data dictionary:

- `checkout_sessions`: uniqueness is described as `(actor_scope, idempotency_key)`, but no `actor_scope` column is defined. Specify the exact unique scope using the existing customer/guest identity fields or add a justified canonical scope field.
- `inventory_movements`: uniqueness is described using `source_scope`, but no such column is defined. Specify the concrete key, likely using source reference fields and idempotency key, without weakening deduplication.
- `shipments`: the index catalogue says `(provider, tracking_reference)`; the dictionary uses `courier_provider_id`. Align the terminology and exact unique key.
- `landed_cost_allocations`: the index catalogue uses `expense_id` and `po_item_id`; the dictionary uses `landed_cost_expense_id` and `purchase_order_item_id`. Align the names.
- `coupon_redemptions`: the catalogue requires a unique idempotency scope, but the dictionary has no explicit idempotency key or defined unique redemption key. Specify the exact concurrency-safe uniqueness rule.
- Several uniqueness rules are described semantically (for example, non-overlapping price periods and exactly-one-owner rules) but still need concrete constraint/index definitions and transaction enforcement.

These are documentation alignment items, not reasons to add columns automatically. The chosen design must preserve the approved business behaviour and be reflected consistently in all canonical documents.

### 3.4 Actor identity and audit model

Actor identity is not yet canonical across the data model:
- `refunds.requested_by` is a required UUID FK to `profiles.id`, but its rule says “or system actor model”.
- `approval_requests.requested_by` and `approval_decisions.decided_by` are profile FKs, while the approved AI/worker model permits agents and workers to propose or initiate bounded workflow requests but not approve themselves.
- `inventory_movements`, `stock_reservation_events` and `order_events` use different actor-type vocabularies and optional UUID actor IDs.
- `audit_events` uses generic actor type/ID without a declared principal relationship.

Define one consistent actor reference for human users, provider identities, background workers and AI agents. Human approval must remain attributable to a real authorised person; a service/agent identity must never be represented as a fake profile or approve its own request.

### 3.5 Checkout quote, reservation and order ownership

The documents need one explicit end-to-end contract for the checkout quote and reservation lifecycle:

- API contract returns a `quote_id`, but does not explicitly state whether it is the `checkout_sessions.id` or another persisted identifier.
- `checkout_sessions` stores a status, delivery snapshot, idempotency key and request hash, but no explicit quote snapshot/version reference. Clarify which quote facts are persisted and which are always recalculated.
- `stock_reservations` requires exactly one owner: `checkout_session_id` or `order_id`. The checkout workflow creates a reservation and then an order, but no atomic ownership-transfer step is defined.
- Specify how a checkout-owned reservation is transferred to the created order in the same transaction, what happens on rollback/retry, and how the one-owner invariant is enforced at every point.
- Define how `inventory_balances.reserved` is incremented/decremented from reservation items on create, consume, release and expiry. A reservation is not a physical stock movement; the reserved projection must reconcile to active reservation quantities independently of the physical movement ledger.

### 3.6 Payment webhook deduplication boundary

Both `webhook_inbox` and `payment_events` have unique provider/event identities. The design does not yet define:
- whether the inbox row is the durable transport receipt and the payment event is the normalised verified business fact;
- the FK/reference linking a processed inbox item to its resulting domain event;
- which record owns duplicate acknowledgement, replay handling and retention;
- how non-payment provider events are handled without forcing them into `payment_events`.

Define a single, explicit deduplication and lineage contract. One provider event must not create duplicate internal payment transitions or lose the link to its original receipt.

### 3.7 COD reconciliation data gap

The workflow requires separate facts for expected COD, amount collected by the courier, amount remitted by the courier and amount actually received/verified by NollyJolly. The current `cod_remittances` dictionary defines only `expected_amount` and `received_amount`, while its state machine includes collected and remitted stages.

The data model therefore cannot yet evidence all reconciliation stages unambiguously. Add the necessary amount/evidence fields or a linked append-only remittance-event/statement model, and define how differences are investigated and corrected. Do not treat a courier “delivered” event as proof of business receipt.

### 3.8 Workflow and API contract gaps

- The workflow document defines order, payment-attempt, refund, return, purchase-order, shipment, reservation and COD transitions, but does not provide an explicit goods-receipt transition table even though goods receipt states are listed.
- Order-level `payment_status` and `fulfilment_status` are stored separately, but their allowed values and mapping from payment-attempt, shipment and COD facts are not fully specified.
- The order-completion rule remains unresolved against delivery, COD remittance/reconciliation and open return/complaint exceptions.
- The API defines both `/cancel-requests` and general `/change-requests` (whose request type includes cancellation), plus a separate `/address-change-requests`. Consolidate to one canonical route strategy or clearly define why the operations are separate.
- API paths alternate between `{orderNumber}` and `{id}`. Choose one public order reference convention and document how internal IDs are kept out of customer-facing contracts.
- API `quote_id`, cart version and inventory-adjustment `expected_balance_version` need explicit mappings to persisted fields or a documented server-managed version mechanism.

### 3.9 Additional relationship and lifecycle checks

- `refunds` links to an order and optional payment attempt, but not to a return request. Decide whether a refund should optionally reference the originating return/service case while still supporting goodwill refunds.
- `shipment_items` must enforce that shipped quantities across all shipments cannot exceed the ordered quantity; this is a cross-row transactional invariant, not a simple row CHECK.
- `goods_receipt_items` correctly distinguishes received, accepted, damaged and rejected quantities, but the workflow/state transition and inventory posting boundary need a complete definition.
- Profile email/phone fields are display/contact copies of Supabase Auth identity. Define synchronisation, verification and change lifecycle so stale or unverified profile values cannot become an authentication authority.
- Staff warehouse scope and future business-location scope must remain distinct unless a documented relationship is approved.
- Confirm the public/customer-facing projections for catalogue, availability, promotions, delivery fees and preorder terms so internal stock, supplier and approval data cannot leak.

## 4. Required next review steps

1. Complete field-level comparison across schema catalogue, core data dictionary, index/constraint catalogue and domain model.
2. Finalise concrete RLS/grant operations for all 92 tables, including column-safe public/customer projections and negative-test cases.
3. Reconcile actor identity and audit references across all event, approval, refund and inventory records.
4. Define checkout quote persistence, reservation ownership transfer and reserved-balance reconciliation.
5. Define webhook inbox/domain-event lineage and deduplication.
6. Complete COD amount/evidence stages and goods-receipt transitions.
7. Align all state machines, API routes, request/response fields and persisted columns.
8. Review integration inbox/outbox, worker retry/dead-letter, storage access, migration, seed, backup, restore and rollback specifications.
9. Verify DB-001 through DB-230 traceability, distinguishing launch requirements from future approved capabilities.
10. Run a final cross-document consistency audit before presenting Stage 4 to the Business Owner.

## 5. Approval boundary

This log is an internal review record, not a request for Business Owner approval. Stage 4 remains incomplete. No code, SQL, production data, provider credentials or live infrastructure may be changed as part of this review.
