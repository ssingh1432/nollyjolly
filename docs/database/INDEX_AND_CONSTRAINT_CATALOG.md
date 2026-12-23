# NollyJolly — Index and Constraint Catalogue

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; physical indexes and constraints require engineering validation against the selected PostgreSQL version and query plans before migrations  
**Scope:** Logical index, uniqueness and integrity requirements; no SQL is created

> Indexes and constraints below are design requirements. Final physical definitions must be checked against the selected Supabase PostgreSQL version, real query plans and workload before migrations are written.

## 1. Primary key and identifier strategy

DB-113 approves stable UUID primary keys for major business records, with separate human-readable references for orders, invoices, purchase orders, shipments, returns, support cases and accounting documents.

- Use UUID primary keys for business entities and records.
- UUIDs are internal identifiers, not customer-facing proof of access.
- Prefer time-ordered UUIDv7 where the selected PostgreSQL/Supabase version supports a verified generator without an unapproved extension. Otherwise use the verified supported UUID generator and document the performance trade-off.
- Do not add pg_uuidv7 or another extension without checking Supabase support, version, migration/restore compatibility and owner approval.
- Business references are separate text values with database uniqueness constraints and safe concurrency control. Do not implement read-then-increment counters in application code.
- Define prefix, issuing scope, reset/financial-year behaviour and collision handling for each reference series before implementation.

## 2. Constraint principles

Use the strongest practical database constraint for static invariants:
- PRIMARY KEY for record identity.
- FOREIGN KEY for relationships and controlled deletion behaviour.
- UNIQUE for stable identifiers, one-per-owner records and provider event identity.
- CHECK for positive/non-negative values, valid ranges and allowed state values.
- NOT NULL for mandatory business facts.
- Partial unique indexes for conditions such as one default address or one active unique assignment.

Cross-row or cross-table invariants require a transactionally controlled domain operation and, where appropriate, a trigger or carefully designed database function. A CHECK constraint cannot safely validate another table's changing state.

Never use a database constraint as a substitute for server authorization or RLS.

## 3. Required uniqueness and check constraints

| service_principals | PK id; UQ principal_key; CHECK principal_type | Namespaced non-human actor identity; active scope is owner/security controlled |

| Entity/table | Constraint | Rule |
|---|---|---|
| profiles | PK/FK id | One application profile per Auth user |
| roles | UQ role_key | Stable unique role key |
| permissions | UQ permission_key | Stable unique permission key |
| role_permissions | composite PK | One role/permission mapping |
| categories | UQ category_key | Stable category identity |
| category_translations | composite PK category/language | One translation per language |
| product_translations | UQ(language_code, slug) | Unique published URL per language |
| products | UQ product_code | Stable internal product code |
| product_variants | UQ sku | SKU unique across business |
| product_variants | partial UQ barcode | Barcode unique when present |
| product_categories | composite PK | No duplicate additional category assignment |
| variant_prices | non-overlapping effective period | One deterministic effective price per variant/currency/time |
| price_history | append-only identity | Never update/delete published price history |
| size_chart_versions | UQ(template_id, product_id, version_number), nulls not distinct | Unique chart revision |
| product_attribute_options | UQ(attribute_definition_id, option_key) | One key per choice |
| stock_thresholds | PK(variant_id, warehouse_id) | One level per SKU and location |
| goods_receipts | CHECK receipt_state allow-list | Valid receipt states |
| size_chart_values | UQ(chart_version_id, size_label, measurement_id) | One value per chart/size/measurement |
| customer_addresses | partial UQ customer_id where is_default | At most one default address per customer |
| carts | exactly one identity owner | Either customer_id or guest_session_hash, never both/neither |
| cart_items | UQ(cart_id, variant_id) | One line per variant in a cart |
| checkout_sessions | UQ(actor_scope_hash, idempotency_key) | actor_scope_hash is a server-generated keyed hash of authenticated customer identity or verified guest capability; same key/different request hash returns conflict |
| warehouses | UQ warehouse_code | Stable warehouse code |
| inventory_balances | composite PK variant_id/warehouse_id | One balance per variant/location |
| inventory_movements | UQ(reference_type, reference_id, idempotency_key) | Exact source identity plus operation key; no undefined source_scope alias |
| stock_reservations | NN order_id; UQ(idempotency_key) | Reservation is created only with an order; checkout quote never owns a stock hold |
| stock_reservation_items | UQ(reservation_id, variant_id, warehouse_id) | One reservation line per stock location |
| orders | UQ order_number | Unique human-readable order reference |
| orders | non-negative money checks | All total components non-negative unless a documented credit model requires otherwise |
| orders | total reconciliation | Grand total equals subtotal minus discounts plus tax, delivery and explicit other charges |
| order_items | quantity > 0 | No zero/negative purchased quantity |
| order_items | item total reconciliation | Line totals follow documented currency rounding |
| payment_attempts | amount > 0 | Attempt amount must match server-validated order allocation |
| payment_attempts | partial UQ provider reference | Unique provider transaction reference when present |
| payment_events | UQ(provider_key, provider_event_id); partial UQ(webhook_inbox_id) | One normalised payment fact per provider event and at most one payment fact per inbox receipt |
| refunds | amount > 0; FK index on return_request_id | Successful refund cannot exceed refundable amount; optional originating return case supports goodwill refunds too |
| shipments | partial UQ(courier_provider_id, tracking_reference) | Courier provider and tracking reference unique when tracking_reference is present |
| shipment_items | quantity > 0 | Shipment quantity positive |
| suppliers | UQ supplier_code | Stable supplier identity |
| purchase_orders | UQ po_number | Unique human-readable PO reference |
| purchase_order_items | quantity > 0, unit_cost >= 0 | Valid purchase quantity/cost |
| goods_receipt_items | quantity checks | accepted + damaged + rejected <= received while inspection is open; equality required when inspection is final |
| landed_cost_allocations | UQ(landed_cost_expense_id, purchase_order_item_id) | One allocation per expense/item pair; names match dictionary FKs |
| coupons | UQ code_hash | Redeemable secret code unique; store hash only |
| coupon_redemptions | UQ(idempotency_key) plus UQ(coupon_id, order_id) | Retry dedupe plus at most one redemption of a given coupon on an order; per-customer/global caps are transactionally enforced under coupon-row lock |
| promotion_campaigns | ends_at > starts_at | Valid effective period |
| webhook_inbox | UQ(provider_key, provider_event_id) | Durable transport receipt and provider-delivery deduplication boundary; raw receipt is not itself a payment fact |
| idempotency_records | UQ(scope_key, idempotency_key) | Same key cannot represent different request body |
| outbox_events | UQ idempotency_key | External effect is not enqueued twice |
| background_jobs | UQ idempotency_key | Duplicate scheduled action prevented |
| notification_outbox | UQ dedupe_key | Avoid duplicate customer messages |
| audit_events | append-only privileges | Application cannot update/delete historical evidence |

## 4. Foreign-key indexing policy

PostgreSQL does not automatically create an index on the referencing side of a foreign key. Every FK column must therefore be:
- covered by the leading column(s) of an existing composite index; or
- given a dedicated index; or
- explicitly documented as an exception after query volume, table size and delete/update patterns are reviewed.

At minimum, review indexes for:
- every customer_id/user_id FK used for ownership or RLS;
- order_id on order items, events, payments, shipments, returns, refunds and documents;
- variant_id on stock, price, supplier quote and attribute tables;
- warehouse_id on balances, movements, counts and transfers;
- supplier_id on supplier contacts/documents/products/purchase orders;
- reservation_id, shipment_id, purchase_order_id and goods_receipt_id on their child tables;
- actor_profile_id, actor_service_principal_id, assigned_to and approver/requester IDs used in staff queues and audit queries.

Do not create duplicate indexes where a primary key, unique constraint or composite index already covers the same leading key.

## 5. Composite indexes for expected query patterns

Column order is based on equality filters first, then range/order columns. Final names are proposals.

| Proposed index | Query/use case |
|---|---|
| product_translations(language_code, slug) UNIQUE | Resolve localized product page |
| product_translations(language_code, product_id) | Load product translations |
| products(publication_state, published_at DESC) | Public published catalogue and recent products |
| product_variants(product_id, is_active) | Load active variants for product |
| variant_prices(variant_id, currency_code, effective_from DESC) | Resolve current/scheduled price |
| customer_addresses(customer_id, is_default DESC, created_at DESC) | Customer address book/default |
| carts(customer_id, status, updated_at DESC) | Resume registered customer cart |
| carts(guest_session_hash, status) | Resolve guest cart by hashed capability |
| orders(customer_id, placed_at DESC) | Customer order history |
| orders(order_status, placed_at) | Staff order queue |
| orders(payment_status, placed_at) | Payment exception/reconciliation queue |
| order_items(order_id) | Order detail |
| payment_attempts(order_id, created_at DESC) | Order payment history |
| payment_events(payment_attempt_id, received_at DESC) | Payment attempt event timeline |
| inventory_movements(variant_id, warehouse_id, occurred_at DESC) | Variant/warehouse stock history |
| inventory_movements(reference_type, reference_id) | Trace stock movement to source |
| stock_reservations(status, expires_at) partial active | Find expired active reservations |
| stock_reservation_items(variant_id, warehouse_id) | Reconcile reserved quantity |
| shipments(order_id, created_at) | Order fulfilment history |
| tracking_events(shipment_id, received_at DESC) | Shipment tracking timeline |
| purchase_orders(supplier_id, status, created_at DESC) | Supplier procurement queue |
| goods_receipts(purchase_order_id, received_at DESC) | PO receipt history |
| promotion_targets(target_type, target_id) | Find promotions for an item |
| supplier_products(supplier_id, variant_id, valid_from DESC) | Current supplier quote |
| return_requests(status, requested_at) | Returns work queue |
| refunds(status, created_at) | Refund approval/execution queue |
| webhook_inbox(processing_status, received_at) | Webhook processing/recovery |
| outbox_events(created_at) partial unpublished | Claim pending external effects |
| background_jobs(status, run_after) partial pending/retry | Claim due jobs |
| notification_outbox(status, scheduled_at) partial pending | Dispatch due notifications |
| audit_events(resource_type, resource_id, occurred_at DESC) | Resource audit history |
| audit_events(actor_id, occurred_at DESC) | Actor audit history |
| approval_requests(status, created_at) | Approval queue |
| complaint_cases(status, priority, opened_at) | Customer support queue |

## 6. Partial-index rules

Use partial indexes only when the application query always includes the same predicate and the subset is materially smaller. Candidate predicates:
- active stock reservations;
- unpublished outbox events;
- pending/retry background jobs;
- pending notification jobs;
- active catalogue records;
- unresolved complaints/returns/approvals;
- non-null provider references.

Do not use time-dependent predicates such as WHERE expires_at > now() in an index definition. Index stable status/null predicates and compare expiry time in the query.

## 7. RLS performance requirements

- Index every column used in ownership/scope predicates, especially user_id/customer_id, warehouse_id and assignment keys.
- Where policies call stable identity functions such as auth.uid(), use the scalar subquery form (select auth.uid()) so the value can be evaluated once per statement where supported by the planner.
- Avoid correlated per-row permission lookups and unbounded joins inside RLS policies.
- Keep the permission helper narrowly scoped and index its assignment/role/permission lookup columns.
- Prefer simple ownership policies; use the private permission helper only for staff scope that cannot be expressed safely without it.
- Inspect EXPLAIN (ANALYZE, BUFFERS) on representative queries after implementation with RLS enabled; test as anon, customer, staff and owner roles.
- Measure policy latency and query plans with realistic row counts before release.

## 8. Concurrency and transaction rules

- Checkout locks variant/warehouse balance rows in a deterministic sorted order to reduce deadlocks.
- A transaction locks only the rows needed and performs no external network request while locks are held.
- Use atomic updates/conditional predicates for stock reservation and coupon usage caps.
- Use optimistic concurrency for admin edits where a stale write could overwrite another user's changes.
- Use SKIP LOCKED only for worker queue claiming, with a lease/lock expiry and idempotent handler.
- Retry deadlock/serialization failures only when the operation is safe and idempotent; retries are bounded.
- Never rely on a prior read alone to guarantee stock, payment, refund, coupon or approval state.

## 9. Migration implementation notes (future; not executable now)

When implementation is authorised:
- Verify current Supabase changelog, PostgreSQL version, CLI version and Data API exposure settings first.
- Discover commands with supabase --help and relevant subcommand --help; do not assume flags.
- Create every new migration with supabase migration new <descriptive_name> before writing migration content.
- Do not use ADD CONSTRAINT IF NOT EXISTS; PostgreSQL does not support it. Use a reviewed existence check or a controlled migration strategy.
- Add constraints safely for existing data; validate/backfill before making columns NOT NULL.
- Review migration lock duration and table rewrite risk; prefer expand-and-contract.
- Run database advisors and migration checks after implementation, and test fresh database creation plus upgrade from the prior schema.
- Never run SQL or create a migration during this documentation-only phase.



## 10. Exact logical scope and cross-row integrity contracts

The following definitions replace ambiguous shorthand in the earlier index list.

- **Checkout idempotency scope:** server-derived `actor_operation_scope` is the authenticated customer UUID or a hash of the verified guest capability, combined with the endpoint operation. Raw guest tokens are never stored in the key scope. `checkout_sessions.id` is the canonical `quote_id`.
- **Inventory movement uniqueness:** use `(reference_type, reference_id, idempotency_key)`; a source reference is mandatory and stable. The same key with a different request hash is a conflict, not a second movement.
- **Reservation ownership:** `stock_reservations.order_id` is required. A quote never reserves inventory. Reservation creation, order creation and reserved-balance projection update commit atomically.
- **Shipment tracking uniqueness:** use `(courier_provider_id, tracking_reference)` where tracking_reference is non-null.
- **Landed-cost allocation uniqueness:** use `(landed_cost_expense_id, purchase_order_item_id)`.
- **Coupon redemption:** use a unique idempotency key and unique `(coupon_id, order_id)`. Enforce global and per-customer usage caps while holding the coupon row lock in the same transaction as redemption creation. Guest identity uses the verified guest-order scope hash, not raw contact data or raw capability tokens.
- **Payment webhook lineage:** `webhook_inbox` owns delivery deduplication. A verified payment business event references its source receipt through `payment_events.webhook_inbox_id`; a partial unique index permits at most one normalised payment event per inbox receipt. The provider/event unique key on `payment_events` remains a second domain-event guard. Non-payment provider events remain in the inbox and are processed by their own handler; they do not create payment_events.
- **COD amounts:** expected, courier-collected, courier-remitted and business-received amounts are separate values in one currency. Amount changes and evidence references are audited as immutable audit-event snapshots. `received` requires independent bank/cash evidence; delivery tracking is not settlement proof.
- **Shipment item aggregate:** total quantities across all shipment_items for an order_item cannot exceed its ordered quantity. Enforce in the shipment-creation transaction with row locking/conditional aggregate validation; a row CHECK is insufficient.
- **Goods receipt aggregate:** each receipt line must satisfy accepted + damaged + rejected <= received while inspection is open; when inspection is final, the quantities must reconcile exactly. Only accepted quantities post sellable inventory.
- **Approval actor rule:** requester may be a human or a registered non-human principal, but every approval/rejection decision is attributed to an authorised human profile; requester/approver separation is enforced for actions requiring it.
- **Actor UUID convention:** event actor_id is a profile UUID for human actors and a stable registered service-principal UUID for worker/provider/AI actors. Non-human principals are never represented by fabricated profiles; the application validates the actor-type/identity mapping against its restricted principal registry.

## 11. Currency precision and rounding contract

- Store monetary values as exact `numeric(18,4)` with an explicit ISO currency code. Never use binary floating point for money.
- The customer-facing payable amount is rounded to the currency's configured minor-unit precision at the documented finalisation point. Currency metadata must be configured and versioned; do not assume every currency has two decimal places.
- Unit prices, landed costs and intermediate allocations may retain four decimal places where required for accurate costing. Persist both the calculation basis and the final rounded line/order amount.
- Round each order line using the currency's configured rule, then calculate the order total as the sum of persisted line totals plus separately rounded shipping/tax/other charges. The persisted order grand total must equal the sum of persisted components exactly.
- FX conversion records source amount/currency, target amount/currency, rate, rate source and timestamp. Never silently revalue an already placed order.
- Landed-cost allocations must reconcile to the source expense exactly at the chosen precision; any residual rounding amount is assigned by a deterministic documented largest-remainder rule and recorded.
- Exact tax treatment, invoice presentation and any legal rounding rule remain subject to Nepal accountant/legal verification before implementation.

- **Cart concurrency:** `carts.version` increments on each committed cart mutation. Mutations with a supplied `expected_cart_version` must match the locked current version or return 409 Conflict; the server must not silently overwrite a newer cart state.


## DB-017 remaining-items closure review — 23 December 2026

This is an additive closure-review record. It does not delete or rewrite earlier text. The approved DB-017 owner policy and Technical Decisions 1–10 remain controlling. Older examples, draft schema notes and test descriptions that conflict with those approvals are historical and must not be treated as launch requirements.

### Item-by-item disposition

1. **Typed target references against the actual database engine and primary-key types — OPEN / BLOCKED.** The approved design direction is PostgreSQL through Supabase, with one-to-one typed references, real foreign keys, exact target-type/ID matching, exactly one matching typed reference, transaction-safe enforcement and `ON DELETE RESTRICT`. The actual database project/schema and referenced primary-key definitions are not available for verification. This is a technical verification dependency, not an owner-policy decision. Close only after the actual schema and engine are available and reviewed. No database object or migration has been created.

2. **Final physical schema, columns and constraints — PARTIALLY RECONCILED / OPEN.** The approved logical requirements are settled: `stacking_policy` is required text with launch default/value `exclusive` only; campaign `priority` is a positive signed 32-bit integer (NULL only while draft); target types are product/variant/category with typed references and the approved integrity rules; and each discounted order line requires immutable purchase-time promotion evidence. Existing logical catalogues and dictionary drafts are not executable or final physical DDL. Exact physical table/column representation, key compatibility, evidence storage fields and any implementation-only indexes/constraints remain for coordinated technical design after the actual schema is available. No new owner decision is identified.

3. **Transactions, concurrency and campaign state transitions — REQUIREMENTS SETTLED / IMPLEMENTATION DESIGN OPEN.** The approved outcomes require target and typed-reference creation/validation to be atomic; order-line placement, discount and evidence snapshot to commit consistently; no incomplete order if required evidence cannot be saved; stale checkout quotes to be rejected and refreshed; retries not to duplicate orders, reservations or financial effects; and affected active campaigns to be review-required/suspended with no promotion applied until owner approval of eligibility-affecting catalogue changes. Exact isolation/locking strategy, trigger/event mechanics, conflict handling, retry implementation and physical state representation remain technical design/verification work. No owner decision is pending for the approved outcomes.

4. **API routes and exact request/response schemas — BEHAVIOUR APPROVED / CONTRACT DETAIL OPEN.** Technical Decision 9 controls server-side campaign validation, checkout revalidation, the existing error envelope/status conventions, approved customer messages, no silent fallback and explicit customer acceptance of a refreshed total. Exact route inventory, request/response JSON schemas, field-level validation payloads and route-specific contract details are not fully specified by that decision and remain open technical documentation. Do not infer new routes or payload fields.

5. **Immutable promotion-evidence storage and retrieval — EVIDENCE REQUIREMENTS APPROVED / PHYSICAL REPRESENTATION OPEN.** Technical Decisions 6 and 10 define the per-discounted-line snapshot contents, purchase-time immutability, historical readability independent of live campaign changes, correction-by-separate-traceable-record, unrounded line evidence and authoritative rounded order payable. Exact physical table/column or JSON representation, serialization/versioning, retrieval/read contract and retention mechanics remain technical design work. DB-016 currency precision and rounding mode remain a dependency.

6. **DB-016 currency precision, rounding mode and accounting advice — OPEN / EXTERNAL DEPENDENCY.** DB-017 does not choose currency minor-unit precision or rounding mode. The related DB-016 pricing/accounting decisions and professional advice remain prerequisites. No default, currency-specific value or rounding mode is inferred here.

7. **Stale DB-017 test drafts — DOCUMENTATION RECONCILIATION COMPLETE; EXECUTION BLOCKED.** Existing rows NJ-PRI-017-01 through NJ-PRI-017-05 are retained as historical draft records, not deleted. Their former sequential/stacked/multiple-campaign expectations are superseded and must not be executed or used as launch pass criteria. The replacement acceptance coverage is: (a) only one selected eligible campaign per order line and `exclusive` launch value; (b) explicit positive priority, highest eligible priority, and no application on missing/invalid/tied highest priority; (c) product/variant/direct-category matching and same-campaign exclusion precedence; (d) typed-reference exactness, one-to-one integrity, invalid-reference blocking and delete restriction; (e) eligibility-affecting catalogue change identifies all affected campaigns, suspends/requires review and prevents application until approval; (f) immutable purchase-time evidence per discounted line and failure-safe order placement; (g) exact decimal arithmetic without intermediate rounding or binary floating point; (h) order-level aggregation/one final payable rounding with unrounded line evidence and no unapproved line allocation; (i) administrative API validation and approved error behaviour; and (j) checkout revalidation, refreshed-total customer acceptance, stale-quote handling and idempotent retry. These are planned coverage requirements only; no test is executed or passed. Numeric margin/currency cases remain blocked by DB-016.

8. **Implementation tests and verification — NOT STARTED / DEFERRED.** No implementation is authorised by this documentation review. Tests cannot be represented as executed or passed until the implementation, actual schema, test environment and applicable DB-016 rules are approved and available. All canonical test rows remain planned or blocked.

9. **Margin guardrails and cost/accounting inputs — OPEN / DB-016 DEPENDENCY.** Actual target/minimum margin values, total-cost composition, cost allocation/accounting treatment and related professional advice remain DB-016 matters. DB-017 does not set numeric margins or create an exception path.

### Overall DB-017 disposition

**The DB-017 documentation reconciliation and remaining-items classification are complete.** All ten owner-approved technical decisions and the owner policy are recorded. No further DB-017 owner-policy decision is awaiting approval in this reconciliation. Items 1–6, 8 and 9 remain explicitly open or blocked as classified above; they are not represented as implemented or technically verified. Item 7's stale-draft precedence and replacement coverage are reconciled, while test execution remains blocked.

This permits the documentation review to proceed to DB-018 without falsely closing DB-017's implementation, DB-016 or professional dependencies. Carry these dependencies forward in project-wide readiness tracking. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. No security/RLS review, implementation, migration, trigger, application code, test execution/pass or professional-gate closure is claimed or authorised. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.
