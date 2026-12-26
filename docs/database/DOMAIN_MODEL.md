> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# Current PR #132 merge-status clarification — 24 December 2026

PR #132 **merged on 23 December 2026** (merge commit `4a9241ce5eff5f0a421beb5e02bcf6687e21f3d4`). Earlier dated sentences in this document stating that PR #132 remains open/unmerged, must not be merged, or is pending merge authorisation are preserved as historical checkpoints and are superseded for current PR status by this addendum. They must not be read as a current instruction to keep PR #132 open.

This clarification does not close F-12, F-20 or any LTI; it does not convert owner review into independent qualified security assurance; it does not authorise implementation, migrations, integrations, test execution or launch. The Business Owner's reported review of security/access-control found no correction to request, but the separately required independent qualified review remains open where specified.

---

# NollyJolly — Database Domain Model

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; implementation validation remains a future gate  
**Scope:** Logical data model and module boundaries; documentation only

> This document describes the intended data model. It does not create a Supabase project, database objects, migrations, application code or integrations.

## 1. Design objectives

The database must support a Nepal-focused, single-vendor commerce business with a small launch operation and a staged path to the wider capabilities approved in DB-001 through DB-230.

It must preserve accepted commercial facts; separate current state from immutable history; support guest and registered checkout; track stock by variant and warehouse; support NPR/INR/USD supplier costs; enforce customer ownership and staff permissions; and keep future modules separate from the launch-critical core.

## 2. Logical module boundaries

These are logical domains inside the approved modular monolith, not separate microservices.

| Domain | Responsibility | Main records |
|---|---|---|
| Identity and access | Customer identity, staff membership, roles, permissions and approvals | profiles, staff_members, roles, permissions, role_permissions, user_role_assignments, approval_requests |
| Catalogue | Product discovery and purchasable configurations | categories, products, translations, product_categories, product_variants, attributes, media, size charts |
| Supplier and procurement | Supplier records, purchase orders, receipts and landed costs | suppliers, supplier_documents, purchase_orders, purchase_order_items, goods_receipts, landed_cost_batches |
| Inventory | Physical stock, reservations, movement history and counts | warehouses, inventory_balances, inventory_movements, stock_reservations, stock_counts |
| Pricing and promotions | Approved selling prices, price history, discounts and coupons | variant_prices, price_history, promotions, coupons, coupon_redemptions |
| Customer and checkout | Addresses, carts, guest checkout and preferences | customer_addresses, carts, cart_items, checkout_sessions, notification_preferences |
| Orders and fulfilment | Order snapshots, shipments, delivery and exceptions | orders, order_items, order_events, shipments, shipment_items, tracking_events |
| Payments and refunds | Payment attempts, verified events, COD and refunds | payment_attempts, payment_events, refunds, refund_items, cod_remittances |
| Returns and service | Returns, warranty, complaints and support cases | return_requests, return_items, warranty_cases, complaint_cases |
| Communications | Transactional notifications and message delivery | notification_outbox, notification_attempts, notification_templates |
| Integration operations | Webhook intake, idempotency, jobs and provider references | webhook_inbox, idempotency_records, background_jobs, integration_accounts |
| Audit and governance | Security/business audit, data rights and configuration history | audit_events, access_reviews, data_subject_requests, configuration_versions |

## 3. Core entity relationships

- One Supabase Auth user maps to one application profile.
- A profile may have a staff membership and/or a customer profile; a guest order does not require a profile.
- A product belongs to exactly one primary category and may have additional category links.
- A product has one or more purchasable variants; each variant has its own SKU and stock identity.
- A variant is stocked at one or more warehouses; each balance is supported by movement-ledger entries.
- A customer or guest cart contains cart items that reference variants.
- An order has one or more immutable order-item snapshots.
- An order may have multiple payment attempts, shipments, events, return requests and refunds.
- A shipment contains one or more order-item quantities and receives tracking events.
- A supplier has purchase orders; a purchase order has items and may have multiple goods receipts.
- A goods receipt may generate inventory movements and feed landed-cost allocation.
- External provider events enter through a durable webhook inbox before they can change internal state.
- Important business and security actions create audit events.

### 3.1 Core entity relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : maps_to
  PROFILES ||--o| CUSTOMER_PROFILES : has
  PROFILES ||--o| STAFF_MEMBERS : may_be
  PROFILES ||--o{ CUSTOMER_ADDRESSES : owns
  PROFILES ||--o{ CARTS : owns
  PROFILES ||--o{ ORDERS : places
  CATEGORIES ||--o{ PRODUCTS : primary_category
  PRODUCTS ||--o{ PRODUCT_CATEGORIES : additionally_classified
  CATEGORIES ||--o{ PRODUCT_CATEGORIES : includes
  PRODUCTS ||--|{ PRODUCT_VARIANTS : has
  PRODUCTS ||--o{ PRODUCT_MEDIA : displays
  PRODUCT_VARIANTS ||--o{ VARIANT_PRICES : priced_by
  PRODUCT_VARIANTS ||--o{ INVENTORY_BALANCES : stocked_as
  WAREHOUSES ||--o{ INVENTORY_BALANCES : stores
  PRODUCT_VARIANTS ||--o{ INVENTORY_MOVEMENTS : moves
  WAREHOUSES ||--o{ INVENTORY_MOVEMENTS : records_at
  CARTS ||--o{ CART_ITEMS : contains
  PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected
  ORDERS ||--|{ ORDER_ITEMS : snapshots
  ORDERS ||--o{ PAYMENT_ATTEMPTS : paid_by
  PAYMENT_ATTEMPTS ||--o{ PAYMENT_EVENTS : receives
  ORDERS ||--o{ SHIPMENTS : fulfilled_by
  SHIPMENTS ||--o{ SHIPMENT_ITEMS : contains
  SHIPMENTS ||--o{ TRACKING_EVENTS : tracks
  ORDERS ||--o{ RETURN_REQUESTS : may_have
  RETURN_REQUESTS ||--o{ RETURN_ITEMS : contains
  SUPPLIERS ||--o{ PURCHASE_ORDERS : receives
  PURCHASE_ORDERS ||--|{ PURCHASE_ORDER_ITEMS : contains
  PURCHASE_ORDERS ||--o{ GOODS_RECEIPTS : received_by
```

The ERD is a core relationship view, not an exhaustive diagram of every approved future capability. Exact keys, nullability, delete behaviour and constraints are defined in the schema catalogue and core data dictionary.

## 4. Identity and ownership

### 4.1 Supabase Auth relationship
- auth.users.id is the identity-provider key; public.profiles.id is a one-to-one foreign key to it.
- Profiles store application-facing identity only, never passwords or authentication secrets.
- Customer-specific, staff-specific and business-specific data belongs in separate domain tables.
- Never use user-editable Supabase user_metadata for authorization.
- Authorization claims in app_metadata can be stale until token refresh; revalidate sensitive actions against current permission records.

### 4.2 Launch ownership and future marketplace-seller boundary
NollyJolly launches as a single-vendor business. The Business Owner has approved a future marketplace-seller facility, but it remains disabled at launch. The approved Phase 3 schema is single-vendor; adding marketplace-seller tables, tenant ownership or seller ownership columns requires a separate documented design, legal/provider clearance and explicit approval under B-001 before implementation. Staff access is constrained by permissions and, where relevant, assigned warehouse/location.

### 4.3 Guest customers
A guest order is valid without a registered profile. Store only the contact and delivery information needed to fulfil it, linked to the order and protected by server-mediated access. Do not create fake Auth users for guests.

If a guest later registers, linking old orders requires proof of control of the relevant verified contact channel and an audited linking event. A matching unverified email or phone number is insufficient.

## 5. Product, variant and measurement model

- Attribute labels and choices have their own translations; attribute changes are versioned and impactful ones need owner approval.
- A size-chart override belongs to one product. Promotions list their target items and may combine; pricing rules hold margin percentages.
- Products hold shared product identity and descriptive content.
- Product variants represent independently purchasable configurations and own the SKU.
- Variant-defining attributes (size, colour, storage capacity, plug type) are distinct from descriptive product attributes.
- Product-category links support one primary and optional additional categories. Exactly one primary assignment is enforced.
- Category attribute definitions provide typed, validated specifications.
- Size charts use reusable category templates and versioned product-level overrides. Published chart versions are immutable; corrections create a new version.
- Nepali, English and Hindi translations are separate language-specific records. A customer's saved language preference takes priority over browser detection.

## 6. Inventory and procurement model

- Low-stock thresholds are set per variant and warehouse (stock_thresholds).
- Stock is counted per product variant and warehouse.
- inventory_movements is the authoritative append-only history of stock changes.
- inventory_balances is a transactionally maintained availability projection; it must reconcile to the movement ledger.
- Reservations are separate from physical on-hand stock and have explicit expiry/release handling.
- Purchase orders represent authorised supplier commitments; AI recommendations do not create commitments.
- Goods receipts record physical arrivals, shortages, damage and rejected units.
- Landed costs retain source expenses, FX evidence and allocation method; allocated totals reconcile to the batch total within a documented rounding tolerance.

## 7. Order, payment and fulfilment model

Keep these lifecycles separate:
1. Order lifecycle: customer/business handling state.
2. Payment lifecycle: payment attempt and verified settlement state.
3. Fulfilment lifecycle: picking, packing, dispatch and delivery.
4. Return/refund lifecycle: post-sale remedy and financial reversal.

A single overloaded status field is prohibited. Order and item records preserve product name, SKU, selected options, quantity, unit price, discount allocation, tax treatment, delivery allocation and totals accepted at checkout. Catalogue edits never rewrite historical order facts.

Provider callbacks and courier events are external evidence. Verify authenticity, deduplicate them and map them to internal transitions. A browser redirect is never proof of payment.

## 8. Financial model

- Customer-facing order currency is NPR at launch.
- Supplier/import costs may be NPR, INR or USD.
- Every monetary amount has an explicit ISO currency code.
- Use PostgreSQL exact numeric types; never floating point.
- Preserve original supplier currency/amount and applied FX rate/source/date when conversion is used.
- Preserve source costs and allocation rules for landed cost.
- Store order-time pricing, tax and promotion snapshots.
- Posted accounting entries are corrected by reversal/adjustment, not silent edit or deletion.
- Tax rules and invoice behaviour require qualified Nepal accountant/legal verification before launch.

## 9. Data classification

| Class | Examples | Default handling |
|---|---|---|
| Public | Published catalogue, public business details | Public read only after publication approval |
| Internal | Operational configuration, supplier catalogue and staff procedures | Staff permission required |
| Confidential | Orders, customer contacts/addresses, supplier terms, finance and staff records | Least-privilege access; no public exposure |
| Restricted | Security evidence, credentials/tokens, recovery data and incident evidence | Narrow privileged access, separate audit and strict retention |

Classification controls database grants, RLS, server authorization, storage, logs, exports, retention and AI-provider disclosure.

## 10. Future capability extensions

The approved vision includes accounting, HR, CRM, helpdesk, loyalty, subscriptions, referrals, reviews, Q&A, customer community, AI, BI, fleet, compliance and multi-location operations. Add these as separate modules reusing shared identity, permissions, audit, notification, document and integration foundations.

Approval of a capability does not make it launch scope. Each capability needs an approved release scope, legal/provider validation, cost estimate, data model, API contract, test plan and Business Owner approval.

## 11. Traceability

This model is based on DB-001–DB-018 (platform/catalogue/inventory), DB-019–DB-048 (orders and delivery), DB-063–DB-096 (supplier/finance/workforce/enterprise), DB-108–DB-148 (data governance/resilience), DB-153–DB-170 (integrations/API governance) and DB-201–DB-230 (customer extensions).

Related specifications:
- [SCHEMA_CATALOG.md](SCHEMA_CATALOG.md) — logical tables, module coverage, constraints and indexes.
- [CORE_COMMERCE_DATA_DICTIONARY.md](CORE_COMMERCE_DATA_DICTIONARY.md) — launch-critical field types, nullability and defaults.
- [TRACEABILITY_MATRIX.md](TRACEABILITY_MATRIX.md) — approved decision-to-design coverage.
- [ACCESS_CONTROL_RLS.md](ACCESS_CONTROL_RLS.md) — identity, permissions and RLS.
- [COMMERCE_WORKFLOWS.md](COMMERCE_WORKFLOWS.md) — state machines and transaction rules.
- [API_CONTRACTS.md](../api/API_CONTRACTS.md) — server API boundaries and contracts.
- [INTEGRATIONS_STORAGE_TESTING.md](INTEGRATIONS_STORAGE_TESTING.md) — external events, jobs, storage, migrations and tests.


## 12. Canonical relationship and transaction contracts

### 12.1 Actor identity and approval separation

- Human identities are Auth users mapped one-to-one to `profiles.id`.
- Non-human identities are registered in `service_principals`, with stable `principal_key`, immutable `principal_type` (worker/provider/ai), active/revoked status and owner/security-approved scope.
- Event actors use `actor_profile_id` (FK to `profiles.id`) for human actors or `actor_service_principal_id` (FK to `service_principals.id`) for worker/provider/AI actors. Exactly one reference is populated and `actor_type` must match; this is enforced by foreign keys and a CHECK constraint.
- Human requester/approver fields such as refund requester, approval requester, approval decision and reviewer always reference a real profile. AI/worker principals can draft recommendations and supporting evidence but cannot impersonate a human or approve their own proposal.

### 12.2 Checkout quote and order-owned stock

- `checkout_sessions.id` is the canonical `quote_id`; the session persists an immutable indicative quote snapshot and expiry.
- A quote is not an order and does not reserve stock.
- Order placement atomically creates the order, order snapshots, order-owned stock reservation, reservation items, reserved-balance projection changes, payment/COD record, events, outbox records and idempotency result.
- `stock_reservations.order_id` is mandatory. A checkout session is never the owner of a stock reservation.

### 12.3 Inventory projection

- Physical on-hand quantity is derived from append-only `inventory_movements`.
- Reserved quantity is derived from active `stock_reservation_items`; damaged quantity is separately tracked as unavailable stock.
- `inventory_balances` is a transactionally maintained projection with a monotonically increasing `version`.
- A reservation is not a physical stock movement. Dispatch consumes the reservation and decrements on-hand in one transaction.

### 12.4 Payment and webhook relationship

- `webhook_inbox` records the durable provider delivery and owns provider-delivery deduplication.
- `payment_events` records the verified normalised payment business fact and optionally references its inbox receipt using `webhook_inbox_id`.
- Non-payment provider events remain inbox records and are handled by their own event processors.
- Payment attempts, verified events, order payment projection and refunds are separate lifecycle facts.

### 12.5 COD and goods receipt

- COD settlement distinguishes expected, collected, remitted and independently received amounts. Evidence references and each transition are audited; delivery tracking is not proof of cash receipt.
- Goods receipt line quantities distinguish received, accepted, damaged and rejected. Only accepted quantities become sellable stock; final inspection must reconcile the full received quantity.


## Catalogue and promotion policy precedence clarification — 23 December 2026

The earlier summary sentence in Section 5 stating that promotions “may combine” is retained as historical wording but is superseded by the later Business Owner-approved DB-017 exclusive-campaign policy recorded in `DECISIONS.md`, `COMMERCE_WORKFLOWS.md`, `CATALOGUE_INVENTORY_GAP_DESIGN.md` and the DB-017 closure review. The controlling launch behaviour is:

- Promotions do not automatically combine; only one eligible promotion may apply to each order line.
- The launch `stacking_policy` value is `exclusive` only; no sequential or additive discount calculation is authorised.
- Where multiple campaigns are eligible, apply the approved explicit-priority selection and tie-handling rules. Eligibility and exclusion rules are evaluated as specified in the DB-017 decisions.

This addendum clarifies precedence without deleting or rewriting the historical sentence and does not create a new policy decision. It does not authorise implementation, migration or test execution. No test is claimed executed or passed; PR #132 remains open and unmerged pending its independent review and other outstanding readiness gates.
