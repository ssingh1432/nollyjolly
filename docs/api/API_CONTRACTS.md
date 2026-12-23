# NollyJolly — API Contracts and Server Boundaries

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; implementation and provider-specific verification remain future gates  
**Scope:** Logical HTTP/API contract; documentation only

> These contracts describe intended server behaviour. No API routes, handlers or integrations have been implemented.

## 1. API principles

- Next.js Route Handlers/Server Actions are the initial application API boundary; no separate backend service is assumed.
- Browser input is untrusted. All validation, pricing, stock, delivery, tax and permission checks happen server-side.
- Use shared request/response schemas and strict TypeScript types.
- Every operation authenticates where required, authorizes, validates, executes, audits and returns minimum necessary data.
- Use HTTPS only. Do not expose provider secrets, database credentials or internal stack traces.
- Use stable request/correlation IDs and redact personal data/secrets from logs.
- Version public/partner APIs when external compatibility is promised. Internal routes may evolve with the application but must remain documented and tested.
- Mutating requests support idempotency where retries can create duplicate orders, payments, refunds, stock movements or messages.

## 2. Common request rules

- Content type: application/json unless an upload protocol explicitly requires otherwise.
- Validate unknown fields; reject unsupported properties on sensitive operations.
- Limit body size and array sizes.
- Paginate lists with bounded page size; do not permit unbounded customer/order exports.
- Use ISO 8601 timestamps with timezone offsets in API representations.
- Use decimal strings for monetary amounts in JSON to avoid JavaScript floating-point ambiguity; always include currency code.
- Quantities use validated decimal strings or integers according to product unit rules.
- Never accept client-supplied final order totals, payment status, inventory balance, approval status or staff permission as authoritative.
- Use optimistic concurrency/version fields for admin edits where stale writes could overwrite another operator.

## 3. Common response and error model

Successful responses return the requested resource or operation result plus a request_id. Lists include items and pagination metadata.

Errors use a stable envelope:
- code: machine-readable stable identifier;
- message: safe human-readable explanation;
- request_id: support correlation;
- field_errors: optional field-level validation issues;
- retryable: boolean where meaningful.

HTTP mapping:
| Status | Meaning |
|---|---|
| 400 | Malformed request or invalid state transition |
| 401 | Missing/invalid authentication |
| 403 | Authenticated but not authorised |
| 404 | Resource not found or intentionally concealed to prevent enumeration |
| 409 | Conflict, stale version, duplicate idempotency mismatch or unavailable stock |
| 422 | Valid syntax but business-rule validation failed |
| 429 | Rate limit |
| 502/503 | External provider unavailable or service temporarily degraded |
| 500 | Unexpected internal failure; response must not expose internals |

Do not return database error text, SQL, stack traces, provider credentials or private provider payloads to the client.

## 4. Authentication and session endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| POST /api/auth/phone/challenge | Anonymous/customer | Start phone verification | Rate-limited; provider-neutral; never reveal account existence |
| POST /api/auth/phone/verify | Anonymous/customer | Verify OTP | Single-use, short-lived challenge; attempt limits |
| POST /api/auth/account/link | Authenticated | Link verified identity/provider | Require reauthentication; prevent account takeover |
| GET /api/account/profile | Customer | Read own profile | Own profile only |
| PATCH /api/account/profile | Customer | Update allowed profile fields | Whitelist fields; language ne/en/hi; audit sensitive changes |
| GET /api/account/sessions | Customer | List sessions where supported | Own sessions only |
| POST /api/account/sessions/revoke | Customer | Revoke selected session | Reauthentication/CSRF protections as applicable |

Supabase Auth owns core sign-in, password reset and token/session primitives. The application must use current official Supabase SSR/Auth guidance; it must not reimplement password storage.

## 5. Public catalogue endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| GET /api/catalog/categories | Public | Published category tree | Only active/published categories and requested supported language |
| GET /api/catalog/products | Public | Search/filter products | Published products only; bounded pagination; no supplier cost/internal fields |
| GET /api/catalog/products/{slug} | Public | Product detail | Approved translation, variants, size guide, public media and current availability |
| GET /api/catalog/products/{id}/availability | Public | Availability summary | Never expose exact warehouse stock unless owner-approved; recheck at checkout |
| GET /api/catalog/search | Public | Conventional multilingual catalogue search, autocomplete, filters and sorting | Published catalogue only; allow-listed fields; bounded query/page/filter sizes; PostgreSQL full-text plus `pg_trgm`; no external search provider; public projection only |

Product API responses must distinguish missing/untranslated content from fallback language and must not invent product specifications.

The search route accepts a bounded query, optional supported language hint, allow-listed category/attribute filters, approved sort key/direction and bounded pagination. It returns only published public catalogue fields, safe availability labels, safe matched-term highlighting and bounded suggestions. Unknown filter/sort keys are rejected. Query execution is rate-limited and privacy-aware. Detailed behaviour and language rules are specified in [BIZ-007 Advanced Catalogue Search Specification](../business/BIZ_007_ADVANCED_CATALOGUE_SEARCH_SPEC.md). Semantic/AI, image, voice and personalised search are not part of this route's initial-release contract.

## 6. Cart and checkout endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| POST /api/cart | Guest/customer | Create or resume cart | Secure guest capability; no raw token stored |
| GET /api/cart | Guest/customer | Read own cart | Ownership/token scope |
| POST /api/cart/items | Guest/customer | Add/update item | Validate active variant and quantity; cart price is indicative |
| PATCH /api/cart/items/{id} | Guest/customer | Change quantity | Own cart only; server validation |
| DELETE /api/cart/items/{id} | Guest/customer | Remove item | Own cart only |
| POST /api/checkout/quote | Guest/customer | Recalculate quote | Current price, stock, promotion, delivery, tax and total; quote has expiry |
| POST /api/checkout/orders | Guest/customer | Place order | Idempotency key; atomic stock reservation/order snapshot; server totals only |
| POST /api/orders/{orderNumber}/guest-access/challenge | Guest | Start guest-order access verification | Verify contact ownership using approved OTP/email link; rate-limited; order number alone is not proof |
| POST /api/orders/{orderNumber}/guest-access/verify | Guest | Complete guest-order access verification | Issue narrowly scoped, expiring capability; store only token hash; never log reusable raw token |
| GET /api/orders/{orderNumber}/guest-access | Guest with capability | Access guest order | Capability bound to one order/purpose; expiry and revocation checked on every request |

A quote is an indicative calculation snapshot, not a stock reservation or price guarantee. `quote_id` maps to `checkout_sessions.id`; order placement revalidates all commercial and inventory facts and creates the order-owned reservation atomically.

## 7. Customer order and service endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| GET /api/account/orders | Customer | List own orders | Customer ownership; pagination |
| GET /api/orders/{orderNumber} | Customer/guest | Read one order | Own order or valid guest capability |
| POST /api/orders/{orderNumber}/change-requests | Customer/guest | Request cancellation or another allowed order change | request_type allow-list includes cancel/address_change/contact_change/quantity_change; create order_change_request; approval is not execution |


| POST /api/orders/{orderNumber}/returns | Customer/guest | Request return/exchange | Policy/legal rules, evidence and eligible quantity |
| GET /api/account/returns | Customer | List own cases | Ownership |
| POST /api/support/cases | Customer/guest | Create complaint/support case | Minimise data; link eligible order |
| POST /api/products/{id}/questions | Customer/guest | Submit product question | Moderation and anti-spam |

Customer requests create workflow records; they do not automatically guarantee cancellation, refund, exchange or legal outcome.

## 8. Payment and provider endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| POST /api/payments/{provider}/initiate | Customer/guest | Start provider payment | Server derives amount/order; provider credentials server-only |
| POST /api/webhooks/payments/{provider} | Provider | Receive payment event | Signature verification, durable inbox, dedupe, idempotent state transition |
| GET /api/orders/{orderNumber}/payment-status | Customer/guest | Read safe payment state | Own order/capability; never reveal secret payload |
| POST /api/admin/refunds/{id}/approve | Business Owner at launch | Approve refund | Owner approval, applicable threshold, step-up auth, documented separation/compensating review |
| POST /api/admin/refunds/{id}/execute | Authorised workflow | Submit approved refund | Recheck approval/state; idempotency; provider reconciliation |

Provider-specific callback schemas and signature algorithms are intentionally not invented. They must be documented from current official eSewa, Khalti, IME Pay, ConnectIPS and selected-bank documentation after merchant eligibility and API/version are confirmed. The approved method scope is COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer, with QR support required for each method. QR is not assumed to be a uniform protocol or a separate provider; define and verify the exact initiation, presentation, collection and confirmation flow for each method before implementation.

## 9. Admin endpoints

Admin routes are protected by server-side permission checks and immutable audit events. Permission keys identify capabilities; they do not by themselves grant a role or establish who may approve an action.

**Launch authority overlay:** the only internal human roles at launch are the Business Owner and Developer / Technical Lead. The Business Owner is the human approver for reserved business, commercial, financial, supplier, customer-policy and privileged-access decisions. The Developer may prepare records, evidence and technical changes, provision access only after recorded owner approval, and execute approved technical/provider workflows; the Developer is not a business approver and cannot approve their own privileged access. No generic staff, manager or delegated security-administrator role is presumed to exist at launch. Any future delegation requires an explicitly appointed person, approved permission bundle and scope, expiry/review and audit. Until F-12 is closed, unassigned permission keys must be denied rather than inferred from a route name or UI role.

| Method and route | Permission examples | Purpose |
|---|---|---|
| GET/POST /api/admin/products | catalog.product.view/create | Product management |
| PATCH /api/admin/products/{id} | catalog.product.edit | Edit product |
| POST /api/admin/products/{id}/publish | catalog.product.publish | Publish approved content |
| GET/POST /api/admin/categories | catalog.category.view/manage | Category management |
| GET /api/admin/orders | orders.order.view | Order queue |
| POST /api/admin/orders/{id}/actions | orders.order.process | Validated state transition |
| GET /api/admin/inventory/adjustments | inventory.stock.view | Read adjustment queue |
| POST /api/admin/inventory/adjustments | inventory.stock.adjust.request | Submit an adjustment request; no ledger posting |
| POST /api/admin/inventory/adjustments/{id}/approve | inventory.stock.adjust.approve | Business Owner approval for adjustments requiring approval; no monetary/quantity threshold is implied here |
| GET/POST /api/admin/purchase-orders | procurement.po.view/create | Purchase order preparation |
| POST /api/admin/purchase-orders/{id}/approve | procurement.po.approve | Business Owner approval of supplier commitment; Developer may prepare the draft but cannot approve spend |
| GET /api/admin/returns | returns.case.view | Return queue |
| POST /api/admin/returns/{id}/decisions | returns.case.review | Business Owner decision on customer remedy/policy exception; Developer provides technical support only |
| GET /api/admin/reconciliation | finance.reconciliation.view | Payment/COD reconciliation |
| POST /api/admin/reconciliation/{id}/resolve | finance.reconciliation.resolve | Audited discrepancy resolution |
| GET /api/admin/staff/permissions | staff.permission.view | Read access assignments within approved owner/security scope |
| POST /api/admin/staff/permissions | staff.permission.manage | Business Owner authorises person and scope; Developer provisions only the recorded approved assignment and cannot approve or grant their own access |
| GET /api/admin/audit-events | security.audit.view | Restricted audit review |

These route paths and the route-by-route permission matrix are the canonical design baseline. Framework-specific handler organisation may differ, but a path, permission, actor scope or side-effect change requires the contract and traceability documents to be updated before implementation.

### 9.1 Catalogue, pricing and inventory routes (approved design, 22 December 2026)

Keys below are denied until assigned (F-12). Common rules in §2 apply, with version checks, idempotency and audit.

| Method and route | Permission examples | Purpose |
|---|---|---|
| GET/POST /api/admin/size-charts | catalog.size_chart.view/manage | Templates and draft versions |
| POST /api/admin/size-charts/{versionId}/publish | catalog.size_chart.publish | Publish an immutable version |
| PUT /api/admin/products/{id}/size-chart | catalog.product.edit | Assign standard or override |
| GET/POST/PATCH /api/admin/attributes | catalog.attribute.view/manage | Drafts and safe edits |
| POST /api/admin/attributes/{id}/impact-preview | catalog.attribute.manage | List affected records |
| POST /api/admin/attributes/{id}/activate | catalog.attribute.approve | Owner approval and activation |
| POST /api/admin/prices/proposals | pricing.price.propose | Calculate and submit |
| POST /api/admin/prices/proposals/{id}/approve | pricing.price.approve | Owner approval; writes variant_prices and price_history |
| GET/POST /api/admin/goods-receipts | procurement.receipt.view/record | Start a receipt against an approved PO |
| POST /api/admin/goods-receipts/{id}/inspect | procurement.receipt.record | Accepted, damaged and rejected quantities |
| POST /api/admin/goods-receipts/{id}/post | procurement.receipt.post | Post accepted stock once |
| POST /api/admin/goods-receipts/{id}/dispute | procurement.receipt.record | Raise a discrepancy |
| PATCH /api/admin/categories/{id} | catalog.category.manage | Edit; previews affected attributes and size chart |
| POST /api/admin/products/{id}/submit | catalog.product.edit | Submit for review |
| POST /api/admin/products/{id}/unpublish | catalog.product.unpublish | Hide a listing at once |
| POST /api/admin/products/{id}/archive | catalog.product.archive; Business Owner | Archive |
| GET/POST/PATCH /api/admin/promotions | pricing.promotion.view/manage | Draft promotions and targets |
| POST /api/admin/promotions/{id}/approve | pricing.promotion.approve; Business Owner | Approve |
| PUT /api/admin/inventory/thresholds | inventory.threshold.manage | Low-stock levels |

For DB-016 price proposals, category-level target/minimum margin settings are defaults and an explicit product-level setting overrides the category value for that product. The proposal contract must retain the applied rule reference and effective period. No global fallback or numeric margin is implied; unresolved or conflicting rules require clarification rather than silent selection. Cost allocation, suggested-price rounding and accountant validation remain open. The current draft `pricing_rules` field mapping does not yet represent an effective end time; the API contract must not claim that effective-period overlap/expiry is fully specified until this is reconciled. The draft `global` scope is not an approved fallback.

**DB-010 size-chart order contract:** order placement resolves the published chart server-side and stores either explicit absence or a self-contained purchase-time snapshot. It includes revision identity, category-standard/product-override assignment, body/garment subject, unit, size labels and displayed measurements. A chart revision changed during checkout must not yield a mixed snapshot; use one consistent revision or fail for a fresh attempt. Exact payload, retention and concurrency mechanism remain open.

**DB-012/DB-013 attribute contract:** attribute writes validate typed values and stable option keys against the active definition. Conditional rules must be declarative, allow-listed, explicitly applicable and acyclic; unknown dependencies cannot bypass required values. Impact preview must identify affected product/variant values and preserve the prior and proposed complete definition revisions. Activation remains blocked until every affected value has an approved valid/mapped/disposition outcome. The revision storage/value-linkage model, unit normalization, translation fallback/coverage and shared-group applicability remain open; the integer version alone is not historical storage.

**DB-017 promotion contract:** the campaign's `stacking_policy` has no default and controls campaign eligibility only. It does not define campaign order, tie-break or intermediate rounding. Do not use creation time, ID or UI/database order as an implicit tie-break. An ambiguous set of eligible campaigns must not be silently ordered; order snapshot retains every applied campaign and its calculation. Exclusion precedence and below-floor exception authority remain open.

**DB-018 inventory contract:** threshold settings are per variant and warehouse. Available quantity is on_hand − reserved − damaged; no threshold row means no low-stock alert. The threshold endpoint does not yet define durable alert crossing/deduplication/re-arm state or threshold-change trigger behaviour. Receipt inspection must classify every received unit before entering `inspected`; accepted + damaged + rejected must equal received per line. Cumulative receipts per PO line must remain within ordered quantity unless a separately authorised, evidenced over-delivery exception exists. Receipt posting creates sellable stock only for accepted units and does not imply payment.

## 10. Webhook and idempotency contract

Each webhook:
- verifies signature against raw request bytes using current provider documentation;
- validates provider account, merchant, amount, currency, reference and event time;
- stores a durable inbox record with unique provider/event identity;
- acknowledges only after durable receipt according to provider requirements;
- processes state transitions idempotently;
- handles duplicates and out-of-order events;
- avoids logging secrets or unredacted personal/payment data;
- exposes reconciliation state to authorised staff.

For client mutations, an Idempotency-Key is scoped to actor/guest capability and operation. Store request hash and outcome. Reuse with the same request hash returns the original result; reuse with a different request hash returns conflict.

## 11. API documentation and compatibility

Maintain OpenAPI documentation for stable route contracts. Every endpoint specification records:
- purpose and owner module;
- method/path and version;
- authentication and permission;
- request schema and validation;
- response schema and error codes;
- idempotency/concurrency behaviour;
- database side effects and emitted events;
- rate limit and data classification;
- tests and acceptance criteria.

## 12. Open decisions

- Public/partner API versioning and whether partner/developer APIs enter launch scope; current paths and permission mappings are the canonical internal design baseline.
- Exact provider-specific schemas and callback verification after onboarding.
- Exact OTP, login and public endpoint rate limits.
- Guest capability delivery and expiry parameters.
- Public API exposure versus server-only routes for catalogue reads.
- Whether partner/developer APIs are in launch scope; currently future scope only.


## 13. Core request and response shapes

The following shapes define the business contract, not executable TypeScript or provider-specific payloads. All identifiers exposed to customers are opaque public IDs/order references; internal database primary keys are not treated as secrets or authorization tokens.

### 13.1 Product search

**Request query fields**
- q: optional search text.
- category: optional public category slug.
- language: required supported language or resolved from saved preference/browser suggestion.
- sort: allow-listed sort key only.
- page: positive integer; default bounded.
- page_size: positive integer with a server maximum.
- filters: allow-listed category attribute filters only.

**Response**
- items: published product cards with public ID/slug, translated name, image, current price/currency, safe availability label and approved badges.
- pagination: page, page_size, total_count only where affordable/appropriate, has_next.
- language_used and whether fallback translation was used.

No supplier cost, internal stock quantity, unpublished attribute, margin or staff-only note may appear.

### 13.2 Cart item mutation

**Request fields**
- variant_id: UUID/public opaque variant identifier.
- quantity: positive integer for launch piece-count products.
- expected_cart_version: optional optimistic concurrency version mapped to `carts.version`; stale supplied values return 409 Conflict.

**Response**
- cart_id, cart_version, items with current indicative price/currency, availability label and quantity.
- warnings for unavailable, inactive or changed catalogue items.

The server may reject a cart item if the variant is no longer purchasable. Cart display price is indicative and is recalculated at checkout.

### 13.3 Checkout quote

**Request fields**
- cart_id: required.
- delivery_address_id: optional for a saved registered-customer address.
- delivery_address: required for guest/new address; structured fields only.
- coupon_code: optional; treated as untrusted input and never echoed in logs.
- customer_note: optional and length-limited.
- language: supported language for response/customer notices.

**Response fields**
- quote_id and expires_at.
- currency_code.
- items: variant reference, display name, selected options, quantity, unit_price, discount_amount, tax_amount and line_total.
- subtotal, discount_total, tax_total, delivery_total, other_charges_total and grand_total as decimal strings.
- delivery_zone/eligibility summary.
- availability and preorder notices.
- validation warnings and required customer verification steps.

A quote is a calculation snapshot, not an order, payment confirmation or stock reservation. `quote_id` is exactly `checkout_sessions.id`; `quote_snapshot` and `quoted_at` persist the calculation snapshot and `expires_at` controls validity. Stock is not reserved until the order-placement transaction creates an order-owned reservation.

### 13.4 Place order

**Request fields**
- quote_id: required and unexpired; maps to checkout_sessions.id.
- idempotency_key: required; scope is server-derived from authenticated customer or hashed guest capability plus operation.
- The checkout session request_hash must match the original request; same key/different hash returns 409 Conflict.
- payment_method: COD or an enabled/approved provider method.
- customer_contact: required for guest; registered details may be selected/confirmed.
- accepted_terms_version: required policy/checkout terms version.
- customer_note: optional if not already in quote.

**Server-only actions**
- Re-read cart, catalogue, price, promotion, tax and delivery rules.
- Revalidate delivery serviceability and phone-verification/risk requirements.
- Recheck stock and atomically create the order and its order-owned reservation in one transaction.
- Recalculate totals; ignore any client total.
- Create order/item/address/price snapshots and payment attempt/COD due record.
- Store idempotency outcome and transactional outbox events.

**Response fields**
- order_number.
- order_status, payment_status and fulfilment_status.
- currency_code and grand_total.
- payment_next_action: none, provider_redirect or pending_manual_verification.
- provider_redirect_url only when returned by a verified server-side provider initiation.
- guest_access_delivery_state for guest orders; the raw reusable token is not logged or returned as a general API field.
- request_id.

Retrying with the same idempotency key and same request hash returns the original order result. Reuse with a different request hash returns 409 Conflict.

### 13.5 Payment initiation

**Request fields**
- order_number or authorised order reference.
- payment_method/provider path.
- idempotency_key.

The client does not submit an authoritative amount, currency, merchant ID or provider status.

**Response fields**
- payment_attempt_reference.
- status.
- amount and currency copied from the server-validated order.
- provider_redirect_url when required.
- expires_at when provider/session expiry is known.

### 13.6 Payment webhook

Provider-specific raw request schemas are defined only after the selected provider's official API version and merchant account are confirmed. The internal normalised event must contain:
- provider_key and provider_event_id;
- merchant/account identity;
- provider transaction/reference;
- internal order/payment attempt reference;
- amount and currency;
- provider event type/status;
- provider event timestamp where supplied;
- signature verification result and verification timestamp;
- raw payload evidence reference under restricted retention.

A webhook acknowledgement does not mean the payment has been settled in the business ledger. The event is processed/reconciled asynchronously.

### 13.7 Customer cancellation/change request

**Request fields**
- request_type: cancel, address_change, contact_change or another explicitly enabled request.
- reason_code and customer explanation.
- requested_change: strict allow-listed object for the chosen request type.
- order reference and guest capability where applicable.

**Response fields**
- request_id, current request status, submitted_at and next expected step.
- No promise of approval or refund is implied by request acceptance.

### 13.8 Inventory adjustment request

**Request fields**
- variant_id, warehouse_id.
- quantity_delta: non-zero integer.
- movement_reason and supporting evidence reference.
- expected_balance_version: maps to inventory_balances.version and must match the locked current version; stale values return 409 Conflict.
- idempotency_key.

**Response fields**
- adjustment_request_id and approval state.
- No balance change occurs until required approval and atomic ledger posting complete.
- Client cannot write inventory_balances directly.

### 13.9 Refund request/approval

**Request fields**
- order/refund reference.
- reason_code, amount requested, currency and item allocation where applicable.
- evidence reference and requester reason.
- idempotency key for execution submission.

**Response fields**
- refund reference, request/approval/provider state and amount/currency.
- Provider success is reported only after verified provider evidence.
- Approval and execution are distinct operations.

### 13.10 Canonical order and payment status response contract

The `order_status`, `payment_status` and `fulfilment_status` fields returned by order creation, order reads and payment-status reads use the following canonical allow-lists. The same values must be used by the workflow projections and the data-dictionary CHECK definitions; provider-specific raw status strings are never returned as these fields.

- `order_status`: `pending_confirmation`, `confirmed`, `processing`, `partially_fulfilled`, `fulfilled`, `completed`, `on_hold`, `cancellation_requested`, `cancelled`, `closed`.
- `payment_status`: `unpaid`, `pending`, `partially_paid`, `paid`, `due_on_delivery`, `collected_pending_remittance`, `remitted_pending_receipt`, `partially_refunded`, `refunded`, `failed`, `under_review`.
- `fulfilment_status`: `unfulfilled`, `partially_fulfilled`, `fulfilled`, `delivery_in_progress`, `partially_delivered`, `delivered`, `delivery_exception`, `returned_to_sender`.

These are business projections, not provider event values. They are server-derived and cannot be supplied or directly changed by a customer. Customer responses expose only the order-level projection; they do not expose raw courier settlement evidence or internal COD finance case details. The COD projection mapping and order-completion condition remain the currently approved Phase 3 baseline and are blocked from implementation pending LTI-001 written legal/accounting disposition and explicit Business Owner approval of any coordinated amendment.

## 14. Contract-to-schema and workflow mapping

| API operation | Main records | Required workflow/permission |
|---|---|---|
| Catalogue search/detail | categories, products, translations, variants, media, prices | PUB read policy; published content only |
| Cart mutation | carts, cart_items | OWN-SRV; cart ownership/guest capability |
| Checkout quote/order | checkout_sessions, orders, order_items, reservations, idempotency_records | Checkout transaction; atomic stock reservation |
| Payment initiation/webhook | payment_attempts, payment_events, webhook_inbox, outbox_events | Provider verification/idempotency; payment workflow |
| Order read/change/cancel | orders, order_items, order_events, order_change_requests | OWN-SRV; order state and customer/guest verification |
| Return/warranty/support | return_requests, return_items, warranty_cases, complaint_cases | OWN-SRV/STAFF; category policy and case assignment |
| Inventory operations | inventory_balances, inventory_movements, reservations, stock counts/transfers | STAFF; warehouse scope and approval |
| Procurement | suppliers, purchase_orders, receipts, landed-cost records | STAFF/FIN; approval before supplier commitment |
| Refund/COD reconciliation | refunds, refund_items, cod_remittances | FIN; separation of duties and audit |
| Notification dispatch | notification_outbox, notification_attempts, preferences | WORKER; consent/language/frequency checks |



## 15. Canonical API identifier and request rules

- Customer-facing order endpoints use `{orderNumber}` consistently. Internal UUIDs are not accepted as interchangeable aliases in customer routes. Admin routes may use internal UUIDs only where the permission and response contract explicitly says so.
- All customer cancellation, address, contact and quantity changes use `POST /api/orders/{orderNumber}/change-requests` with a strict `request_type` allow-list. There are no separate cancellation or address-change endpoints in the canonical contract.
- A change request records intent only. It never changes the order until an authorised workflow evaluates, approves where required, revalidates stock/price/delivery consequences and executes a separate audited transition.
- The quote endpoint persists `checkout_sessions.id` as `quote_id`; `quote_snapshot`, `quoted_at` and `expires_at` describe the indicative quote. Quote creation does not reserve inventory.
- Order placement creates the order, order-owned stock reservation, balance projection changes, payment/COD record, event/outbox and idempotency result atomically.
- `expected_balance_version` maps to `inventory_balances.version`. Every committed balance projection change increments the version; stale update requests return 409 and must be re-read/re-submitted.
- Customer responses never expose internal supplier cost, warehouse quantities, approval payloads, provider secrets, raw webhook payloads, internal risk signals or unrestricted audit events.


## 16. Route-by-route authorization and operation controls

The permission names below are the canonical permission keys. Public endpoints are rate-limited and expose only approved public data. Customer endpoints require ownership checks; guest endpoints require the scoped capability described in this document. Every mutation validates current state and input inside a transaction. Mutations that can be retried or create a business side effect require an idempotency key (or a single-use challenge nonce for authentication). Sensitive changes and all financial, inventory, approval, staff/security and provider actions create immutable audit evidence. External messages/provider calls are emitted through the outbox after commit.

| Route | Permission / identity scope | Transaction, idempotency and audit requirement |
|---|---|---|
| POST /api/auth/phone/challenge | identity.phone.challenge; anonymous/customer, IP/device/channel rate limits | Create one short-lived challenge; dedupe/rate-limit issuance; security event only; never log OTP |
| POST /api/auth/phone/verify | identity.phone.verify; challenge-bound identity | Single-use nonce, bounded attempts, atomic consume; audit outcome without OTP |
| POST /api/auth/account/link | identity.account.link; authenticated user, reauthentication | Atomic identity link; idempotency; audit before/after identity references |
| GET /api/account/profile | customer.profile.read; own profile | Read own profile; no mutation; safe fields only |
| PATCH /api/account/profile | customer.profile.update; own profile and field whitelist | Atomic update with optimistic version where supplied; audit changed fields; no direct Auth identity edit |
| GET /api/account/sessions | customer.session.read; own sessions | Read supported own-session metadata only |
| POST /api/account/sessions/revoke | customer.session.revoke; own session, reauthentication | Idempotent revocation; audit; confirm session invalidation behaviour |
| GET /api/catalog/categories | public.catalog.read; published rows only | Bounded read; no sensitive audit per request; security/rate-limit telemetry |
| GET /api/catalog/products | public.catalog.read; published rows only | Bounded paginated read; query limits; no supplier/internal fields |
| GET /api/catalog/products/{slug} | public.catalog.read; published translation | Bounded read; language resolution; safe public projection |
| GET /api/catalog/products/{id}/availability | public.catalog.read; public product availability projection | Read safe availability label only; no exact warehouse quantity |
| GET /api/catalog/search | public.catalog.read; published catalogue only | Bounded query and deterministic fallback; rate-limited |
| POST /api/cart | cart.mutate; guest capability or own customer cart | Atomic create/resume; idempotency; guest capability hash only |
| GET /api/cart | cart.read; own customer cart or valid guest capability | Own-cart read; no cross-cart lookup |
| POST /api/cart/items | cart.mutate; own cart/capability | Atomic mutation; idempotency; validate active variant/quantity; increment carts.version |
| PATCH /api/cart/items/{id} | cart.mutate; item belongs to own cart/capability | Atomic mutation; idempotency; expected_cart_version check; increment version |
| DELETE /api/cart/items/{id} | cart.mutate; item belongs to own cart/capability | Atomic deletion; idempotency; expected_cart_version check where supplied; increment version |
| POST /api/checkout/quote | checkout.quote; own cart/capability | Persist checkout_sessions quote snapshot; actor_scope_hash/idempotency; no stock reservation |
| POST /api/checkout/orders | checkout.order.place; own valid quote/cart/capability | Atomic order + order-owned reservation + balance projection + payment/COD + outbox; idempotency required |
| POST /api/orders/{orderNumber}/guest-access/challenge | guest.order_access.challenge; order/contact verification | Rate-limited challenge; order number is not proof; audit security outcome |
| POST /api/orders/{orderNumber}/guest-access/verify | guest.order_access.verify; challenge-bound verified contact | Single-use verification; token hash only; audit issuance/rejection |
| GET /api/orders/{orderNumber}/guest-access | guest.order_access.read; capability bound to one order/purpose | Read safe order projection; verify expiry/revocation every request |
| GET /api/account/orders | customer.order.read; own customer orders | Bounded paginated read |
| GET /api/orders/{orderNumber} | customer.order.read; own order or scoped guest capability | Read safe order projection; conceal unauthorized existence where appropriate |
| POST /api/orders/{orderNumber}/change-requests | customer.order.change.request; own order or scoped guest capability | Atomic request record; idempotency; no order change until approved/executed workflow |
| POST /api/orders/{orderNumber}/returns | customer.return.request; own order or scoped guest capability | Atomic return request; idempotency; eligibility and statutory rights checked |
| GET /api/account/returns | customer.return.read; own cases | Bounded paginated read |
| POST /api/support/cases | customer.support.create; verified customer/guest context | Atomic case creation; idempotency; minimise evidence and personal data |
| POST /api/products/{id}/questions | customer.product_question.create; guest/customer with rate limits | Atomic moderated submission; idempotency; untrusted content treated as data |
| POST /api/payments/{provider}/initiate | customer.payment.initiate; own order or scoped guest capability | Server-derived amount; idempotency; provider call via outbox/controlled integration; audit |
| POST /api/webhooks/payments/{provider} | integration.payment_webhook.receive; provider credential/signature identity | Durable inbox insert and dedupe before acknowledgement; async idempotent processing; audit invalid/duplicate events |
| GET /api/orders/{orderNumber}/payment-status | customer.payment_status.read; own order or scoped guest capability | Read safe payment projection; never expose raw provider payload |
| POST /api/admin/refunds/{id}/approve | orders.refund.approve; Business Owner approval at launch; requester separation where applicable | Atomic owner decision; step-up auth; immutable audit; AI/worker and Developer as business approver forbidden; use the Responsibility Matrix compensating-review procedure if internal separation is unavailable |
| POST /api/admin/refunds/{id}/execute | orders.refund.execute; authorised workflow after approval | Recheck approval and refundable balance; idempotency; provider reconciliation; audit |
| GET /api/admin/products | catalog.product.view; staff permission and scope | Read scoped catalogue records |
| POST /api/admin/products | catalog.product.create; staff permission and scope | Atomic draft creation; idempotency; audit |
| PATCH /api/admin/products/{id} | catalog.product.edit; staff permission and scope | Optimistic concurrency; audit changed fields; price/publish actions remain separate |
| POST /api/admin/products/{id}/publish | catalog.product.publish; approved publisher scope | Validate content/media/translation; Business Owner approval for material claims or policy-sensitive publication; Developer may operate only the approved publication workflow; idempotency and audit |
| GET /api/admin/categories | catalog.category.view; staff permission and scope | Read scoped category records |
| POST /api/admin/categories | catalog.category.manage; staff permission and scope | Atomic category creation; idempotency and audit |
| GET /api/admin/orders | orders.order.view; staff assignment/location scope | Bounded queue read; redact financial/customer fields by role |
| POST /api/admin/orders/{id}/actions | orders.order.process; assigned order and action-specific permission | Atomic state transition; expected state/version; idempotency and audit; discretionary customer/business exceptions require Business Owner decision, not Developer discretion |
| GET /api/admin/inventory/adjustments | inventory.stock.view; assigned warehouse scope | Read adjustment queue |
| POST /api/admin/inventory/adjustments | inventory.stock.adjust.request; assigned warehouse scope | Create request only; idempotency; no ledger posting before required approval |
| POST /api/admin/inventory/adjustments/{id}/approve | inventory.stock.adjust.approve; Business Owner at launch | Record owner decision, reason and evidence snapshot; step-up and immutable audit; apply only through a separately validated workflow |
| GET /api/admin/purchase-orders | procurement.po.view; supplier/warehouse scope | Read procurement queue |
| POST /api/admin/purchase-orders | procurement.po.create; procurement scope | Draft PO only; idempotency; no supplier commitment |
| POST /api/admin/purchase-orders/{id}/approve | procurement.po.approve; Business Owner at launch | Approval separation; step-up and immutable audit; send to supplier only after owner approval |
| GET /api/admin/returns | returns.case.view; assigned case scope | Read returns queue with field filtering |
| POST /api/admin/returns/{id}/decisions | returns.case.review; Business Owner at launch, case scope | Atomic owner decision; policy/legal checks; audit; remedy execution is separate |
| GET /api/admin/reconciliation | finance.reconciliation.view; Business Owner full scope; Developer / Technical Lead only masked technical diagnostics if expressly granted | Read masked reconciliation evidence; full financial detail is Business Owner-only at launch |
| POST /api/admin/reconciliation/{id}/resolve | finance.reconciliation.resolve; Business Owner approval only | Atomic evidence-backed resolution; idempotency and immutable audit; Developer / Technical Lead may prepare evidence but cannot approve the financial resolution |
| GET /api/admin/staff/permissions | staff.permission.view; Business Owner; future delegate only if explicitly appointed | Read permission assignments; never expose secrets |
| POST /api/admin/staff/permissions | staff.permission.manage; Business Owner approval and Developer provisioning at launch | Provision/revoke only an owner-approved assignment with scope/expiry; step-up and immutable audit; no self-grant or self-approval |
| GET /api/admin/audit-events | security.audit.view; restricted security/owner scope | Bounded read; immutable records; redact sensitive snapshots by role |

Any route not listed above is not implicitly authorised. A new route must be added to this matrix before implementation. Permission keys are checked against current server-side role/scope data, not user-editable metadata or stale UI state.


## Future conditional marketplace-seller, payment collection and settlement requirements (disabled at launch)

No marketplace-seller-facing registration, marketplace-seller product management, marketplace-seller checkout or marketplace-seller payout endpoint/workflow/table is part of the launch implementation. NollyJolly launches as a single-vendor store. This section records future requirements only; it does not approve schema/API changes or implementation.

If the marketplace-seller facility is legally authorised and explicitly activated later:
- Applicants must be Nepal-registered businesses. Verify identity, registration, PAN, VAT where applicable, authorised representative, verified bank account and all other legally required evidence. Maintain review status, evidence references, reviewer, decision and re-verification/expiry controls.
- marketplace sellers propose products and selling prices; the Business Owner approves listings and proposed prices before publication. Marketplace-seller-submitted content is untrusted data and never grants access or approval.
- NollyJolly collects customer payments through merchant arrangements expressly approved for the marketplace-seller model. Existing single-vendor provider accounts must not be presumed sufficient. Keep order payment, marketplace-seller payable, platform commission, refund/chargeback, reserve/hold and payout ledgers distinct and auditable.
- Apply only an agreed, clearly disclosed and legally permissible commission and other contractually agreed adjustments. The six open decisions must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification plus the exact required government registration, listing, licence or authorisation.
- Release net marketplace-seller payout only to the verified marketplace-seller bank account after applicable fulfilment, delivery, return/refund, dispute and reconciliation conditions. Generate marketplace-seller statements with gross amount, discounts/funding, commission, statutory/other deductions, adjustments, net payable and payout evidence.
- Owner controls marketplace-seller admission, listing/price approval, commission terms, suspension, settlement policy and exceptions. Use least privilege, immutable event/evidence history, maker-checker or compensating independent review, reconciliation and dispute workflows.
- Before implementation, obtain Nepal legal/tax/accounting advice and written payment-provider/bank approval; complete government registration/listing/authorisation, marketplace-seller contracts, customer disclosures, privacy terms, product/logistics/consumer obligations, financial controls and end-to-end test specifications. Contracts must not remove NollyJolly's statutory duties or customers' rights.

The future operating model may be legally classified as a marketplace or intermediary. Do not represent the future model as legally exempt based on branding. No activation or implementation is authorised by this design note.


## Catalogue and inventory design reconciliation (PR #132; proposed)

This appendix maps the proposed routes in [the catalogue and inventory amendment](../database/CATALOGUE_INVENTORY_GAP_DESIGN.md) to business outcomes. It is a documentation proposal, not an implementation contract approved for release. Existing route and approval rules remain in force. The developer prepares drafts; Business Owner approval is required for reserved actions. No permission grant is implied.

| Route group | Input and precondition | Result and failure boundary | Planned acceptance |
|---|---|---|---|
| Size charts and product assignment | Category template, measurement subject, version and product-specific override; assignment identifies the product | Publish a new immutable version after approval; other products retain their assignment; placed orders retain their snapshot. Reject mismatched product/override state. | NJ-CAT-010-01/02 |
| Category change | Product, proposed primary category, preview and confirmed version | Report missing/incompatible attributes; retain values; block publication with missing required data. Additional categories do not change defaults; reject cycles; category depth is configurable and attribute inheritance is explicit, not implicit. | NJ-CAT-011-01, NJ-CAT-011-02, NJ-CAT-011-03, NJ-CAT-011-04 |
| Attribute draft and impact preview | Category, stable key, type, unit, validation, translations, required/filter/variant flags | Validate values; return affected products and variants; do not silently convert existing data. Attribute inheritance is explicit; conditional rules, shared groups and normalization remain to be specified. | NJ-CAT-012-01, NJ-CAT-012-02, NJ-CAT-012-03, NJ-CAT-012-04, NJ-CAT-012-07 |
| Attribute activation | Reviewed version, impact and conversion plan, owner approval | Block unresolved invalid values or stale approval; preserve historical definition versions and values. Activation is not a destructive rewrite. | NJ-CAT-013-01, NJ-CAT-013-02, NJ-CAT-013-04 |
| Catalogue actions | Product, action, current version, approval where required | Developer may draft/submit and immediately unpublish; owner approves publication, republishing and archive. Configurable assignment scope and exceptions require owner decision. | NJ-CAT-015-01/02 |
| Price proposal and approval | Cost breakdown, currency, target margin, effective time and approval | Show calculation; proposal does not change live price. Approval records price history; placed orders retain price. Reject invalid margin; cost allocation and thresholds remain open. | NJ-PRI-016-01/02/03 |
| Promotion draft and approval | Targets, exclusions, dates, percentage, stacking policy and limits | Require approval before activation; apply sequential discounts and check combined margin; expire automatically. Unsettled precedence, rounding and exception authority block final contract. | NJ-PRI-017-01/02 |
| Stock threshold | Variant, warehouse and nonnegative threshold | Store per variant/location; one alert per crossing; no threshold means no low-stock alert. Define reset and available-stock projection before final approval. | NJ-INV-018-01/05 |
| Goods receipt inspection, posting and dispute | Approved PO, warehouse, receipt lines, quantities, evidence and retry identity | Reconcile quantities; post accepted units once; segregate damaged units; reject unapproved over-delivery; record dispute and human resolution. Closed receipts use separate corrections. Receipt does not imply payment. | NJ-INV-018-02/03/04 |
| Replenishment | Advisory suggestion and proposed PO | No supplier commitment without required human approval and recorded send/acceptance. External supplier/import evidence remains a separate gate. | NJ-INV-018-06 |

Common write behaviour follows §2: validate current state and version, reject unknown fields, use idempotency and retain audit evidence. Approval is not execution; recheck the approved snapshot and current state before execution. Exact request/response schemas, error codes and unresolved policies must be agreed before implementation. Planned cases are not executed tests. This appendix does not change F-12, F-20, LTI-001, LTI-004, COD deferral or external-advice gates.


### Order placement and chart snapshot reconciliation (proposed)

The core dictionary's order_items.variant_snapshot contains selected options, not an explicit size guide. The chart proposal therefore requires an approved order snapshot contract; do not infer that the current field already satisfies it. At placement, resolve the published chart for the product, validate any product override and capture the applicable guide (version, assignment type, subject, unit, size labels, measurement keys and values, and displayed guide content), or explicit absence. The exact field and payload remain subject to review. Do not accept client-supplied chart content as authoritative.

Order reads must return the stored purchase-time guide where the caller is entitled to see the order, not a live catalogue lookup. A subsequent chart revision, retirement or product archive must not change it. A mismatched product override or cross-version measurement is invalid; do not silently substitute a different guide. Define failure handling for a chart changed during placement before implementation. Corrections require a separate recorded process, not mutation of the placed snapshot.

Planned coverage: NJ-CAT-010-01/02 and NJ-CAT-013-02 cover chart integrity and change control; order-placement and order-read fixtures must additionally cover snapshot capture, absent guide, later revision and unchanged historical response. These are proposed extensions, not executed tests. The exact order API schema, retention and concurrency handling remain review items.


### Acceptance mapping addendum (PR #132; proposed)

The following supplements the route-group mapping above. It does not introduce endpoints, approve schemas or authorise implementation. Test IDs refer to planned cases in [the acceptance register](../testing/REQUIREMENT_TEST_TRACEABILITY.md), not passed tests.

| Contract boundary | Required documentary behaviour | Planned cases |
|---|---|---|
| Order placement and historical order read | Resolve the published guide server-side, record explicit absence or the purchased revision and measurement data; return the stored snapshot on subsequent reads. Reject inconsistent product/chart references. | NJ-CAT-010-03/04 |
| Price proposal and historical order read | Preserve the purchased price and recorded inputs; a later price rule must not recalculate an existing order. | NJ-PRI-016-05 |
| Promotion evaluation and historical order read | Preserve the applied rule and exception snapshot; a changed or expired campaign must not rewrite the order. | NJ-PRI-017-04 |
| Receipt posting and retry | Reconcile accepted units to the movement and response; a retry must not create a second movement. | NJ-INV-018-08 |

Exact payloads, validation failures, concurrency behaviour, retention and stock projection remain subject to the outstanding design decisions. This mapping is not a substitute for approval, executed evidence or external advice.


## DB-011 owner-approved public product URL, sharing and availability contract (23 December 2026)

This appendix records the owner-approved customer behaviour; it is not an implementation or final route-format approval.

- Each product resolves through one permanent public URL independent of category. Category assignment changes must not change the product URL.
- Every listed product exposes a Share action using the device/browser native share menu and an always-available Copy link action. Destination apps depend on the device/browser share menu; customers can paste a copied URL into an app not offered by that menu. Do not promise that every app is integrated.
- GET of a shared product URL is public and does not require login; it resolves the exact product. The response contains only the approved public product projection.
- The same URL remains resolvable for temporarily out-of-stock, discontinued/no-longer-sold and fault-withdrawn products. Return a distinct availability/status value and customer-facing message for each state. The page shows the message in a pop-up and retains a visible status after dismissal. All unavailable states disable add-to-cart/order actions.
- In-stock products show the ordinary orderable product page. Temporarily out-of-stock products show “Out of stock”; discontinued products show “This product is no longer available”; fault-withdrawn products show “Unavailable”.
- Unavailable product responses/pages offer similar/related in-stock products from the same category at a close price. If none qualify, direct the customer to the main shop page. Exact price tolerance and ranking remain open and must not be invented in implementation.
- Availability, not listing age, determines the state; an old URL to an in-stock product remains normally orderable.
- If a category page URL changes, the old category URL permanently redirects to its new URL. This does not alter the permanent product URL.

The existing `/api/catalog/products/{slug}` route is only a draft route shape; its slug/public identifier must be reconciled with the permanent category-independent product URL decision. Specify canonical route format, redirect status/chain handling, distinct API availability states, status persistence, multiple-category selection, similar-product tolerance/ranking, and matching acceptance tests before implementation. This contract does not authorise login bypass for any non-public resource.

## DB-017 owner-decision supersession — 23 December 2026

Any API examples or prose elsewhere in this contract that imply sequential campaign combination, a stackable default, a campaign ordering rule or an approved below-floor exception are superseded by this clarification. The owner approved the existence of a stacking-policy field only. Campaign combination permission/default, order/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority remain open. An API must not silently choose among overlapping eligible campaigns; ambiguous combinations must remain blocked pending an approved policy. The historical NPR 1,000 sequential example is not a launch contract.

DB-010 order snapshot details, DB-015 configurable action assignments, and DB-018 alert lifecycle/reconciliation remain unresolved as described in the source-verification register. No test execution or approval is implied.

## DB-017 field-only approval precedence — 23 December 2026

The earlier statement in this contract that stacking_policy controls campaign eligibility only is too specific and is superseded. The owner approved only the existence of the field; no field values, default, eligibility semantics, combination permission, sequential application, ordering/tie-break, exclusion precedence, intermediate rounding or below-floor exception authority are approved. The field's semantics must remain unspecified until an explicit owner decision and coordinated schema/API update. Do not execute or expose an API behaviour that silently chooses among multiple eligible campaigns. The historical promotion summary table's sequential-discount wording is not a launch contract.


## DB-011 final owner-policy approval and supersession — 23 December 2026

The Business Owner approved the exact consolidated DB-011 policy now recorded in DECISIONS.md. This later decision supersedes earlier wording that category depth is configurable without a numeric maximum and earlier wording that product URL format, hierarchy bounds or alternative-ranking priority were still awaiting owner policy decisions.

Controlling policy: product URLs use `/products/product-name-ID`; the unique product ID is permanent and independent of product name/category; old product-name URLs permanently redirect to the current canonical URL; category depth is at most three levels including the top-level category; sharing uses the native device/browser share menu with Copy link always available; public product viewing requires no login; unavailable products retain their URL, disable ordering and show the approved pop-up plus persistent status wording; and up to eight in-stock alternatives are ranked by category relevance, then product type or brand relevance, then closest price. If no suitable alternatives exist, link to the main shop page.

Still-open technical specification only: slug normalization/ID representation, redirect status and canonical/chain mechanics, discontinued/fault-withdrawn record retention, API availability-state mapping, multiple-category matching, exact price tolerance and tie-breaking. Do not describe the newly approved policy points as unresolved owner decisions. Tests remain planned/unexecuted. This note does not authorise implementation, migration, professional-gate closure, independent assurance or merge of PR #132.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

1. A product may use the standard size chart assigned to its category or an explicitly assigned product-specific override.
2. When a valid product-specific override exists, it takes precedence over the category standard for that product only.
3. If no product-specific override exists, the applicable category standard is used.
4. A product-specific override must not silently change the chart used by other products in the same category.
5. The administration interface must clearly identify the active chart assignment.

### 2. Published chart versions

1. Every published size chart must have a unique version within its applicable template and scope.
2. A published version is immutable.
3. Corrections or changes must create a new version. An existing published version must never be overwritten.
4. Existing orders must continue to refer to the chart version captured when the order was placed.
5. Publishing a new version must not silently change the historical chart attached to an existing order.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

- Chart identity and version.
- Applicable product or category assignment.
- Size labels and displayed order.
- Measurement names and displayed values.
- Measurement units and displayed precision.
- Instructions, notes and fit guidance shown with the chart.
- Language or translated labels displayed to the customer.
- Whether a chart was applicable.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

1. The order item records an explicit no-applicable-chart state.
2. Do not create an empty or misleading snapshot.
3. Do not substitute an unrelated category or product chart.
4. The absence of an applicable chart must be distinguishable from missing or failed snapshot data.

### 5. Checkout and publication concurrency

1. The chart displayed during checkout must be identified by its published version.
2. At final order placement, verify that the applicable chart assignment and published version have not changed since the customer reviewed them.
3. If either has changed, refresh the chart and require the customer to review the updated information before placing the order.
4. The selected chart version and complete snapshot must be saved consistently with order placement.
5. A failed snapshot operation must not result in an order being recorded with an incomplete or silently substituted chart.

### 6. Snapshot retention

1. Retain the purchase-time snapshot at least as long as the corresponding order record is retained under the approved order-retention policy.
2. Removing or retiring the original chart must not remove the snapshot from an existing order.
3. Longer retention, deletion exceptions or legal holds must follow approved retention and legal requirements.
4. The exact retention schedule remains subject to applicable professional and legal advice.

### 7. Implementation and verification boundary

This policy defines required behaviour, not a specific database storage format, JSON payload structure, transaction implementation or migration. Implementation must demonstrate correct override precedence, immutable versions, complete interpretable snapshots, explicit chart absence, safe concurrent-change handling and retention consistent with the approved order-retention policy. Tests are planned and must be executed before implementation readiness is claimed.

Remaining technical specification and evidence work includes the concrete snapshot representation and serialization, precision/unit encoding, transaction/concurrency implementation and approved order-retention schedule. These are not grounds to weaken the approved customer/order-history behaviour. No tests are represented as executed or passed. No professional advice or independent assurance is claimed.



## DB-012 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-012 policy proposed for review. This approval is recorded append-only and controls over any earlier conflicting or incomplete wording. The approved policy is:

1. **Attribute types and values.** Support text, number, boolean, date, single-choice and multiple-choice attributes. Attribute keys are stable and independent of display labels. Values use the correct typed representation, with exactly one applicable typed value per attribute value record. Choice values use stable option keys, not translated labels.
2. **Explicit applicability and inheritance.** Category parent-child relationships do not silently inherit attribute definitions, required flags, values or defaults. Attributes apply only to explicitly assigned categories. Reusable attribute groups are permitted, but group membership and category applicability must be explicit; a shared group must not create hidden inheritance or automatic cross-category applicability.
3. **Product and variant attributes.** Product-level attributes describe the product as a whole. Variant-level attributes are permitted only when the definition is explicitly marked variant-defining. A variant cannot accept a value for an inapplicable attribute. A filter combining multiple variant attributes must match all requested values on the same variant and must never combine values from different variants.
4. **Conditional requirements.** Conditional rules use a validated declarative allow-list, not executable code, arbitrary expressions or dynamic SQL. Dependencies must be explicitly applicable and acyclic. Unknown, invalid or unresolved dependencies must not silently bypass required-field validation. A failed dependency blocks the affected save/publication and identifies the problem.
5. **Numeric units and filtering.** Use a controlled unit catalogue with explicit physical dimensions and compatible conversions. Each numeric attribute identifies its canonical comparison unit. Preserve the original entered value and unit. Normalize for comparison/filtering without silently rewriting the original customer-facing value.
6. **Translations.** Stable attribute and option keys remain the identity; translated text is display content. Required language coverage and fallback are explicitly configured. Missing translations are visible to administrators and must not silently change attribute identity. Automatic translation or invented labels are not authorized.
7. **Implementation boundary.** This policy defines required behaviour, not the final database schema or migration. The following remain open for separate technical specification: the unit catalogue; conversion precision and rounding; translation coverage and fallback; and the storage representation for shared attribute groups. Tests remain planned and unexecuted.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

1. **Versioned attribute definitions.** Every attribute definition must have a versioned history. Each revision preserves the complete meaning of the definition as it existed at that revision. An incrementing version number alone is insufficient. Historical revisions remain available and interpretable for existing product and variant values.
2. **Durable historical linkage.** Every stored attribute value must be traceable to the exact definition revision under which it was created or last validated. The system preserves the historical definition and relevant option meanings, labels, types and validation rules. Durable revision linkage or an equivalent immutable historical snapshot is required. Changing the current definition must not silently reinterpret historical values.
3. **Changes to existing definitions.** Before a revised definition becomes active, administrators receive a preview of all affected product and variant values. Any required conversion, mapping or replacement must be explicit. The mapping and disposition must have durable evidence. No automatic conversion or reinterpretation is permitted without an explicitly approved mapping.
4. **Invalid or unresolved values.** Values that cannot be safely mapped must be identified. A revised definition must not be activated while affected values remain unresolved or invalid. Administrators must be able to identify affected products and variants and the required corrective action. Existing historical values remain preserved even when they cannot be used under the revised definition.
5. **Auditability.** Record the attribute revision, change details, affected values, mapping decisions and activation evidence. Historical records remain available for audit and investigation. Corrections create traceable changes rather than silently overwriting historical records.
6. **Implementation boundary.** This policy defines required behaviour, not the final database schema or migration. The following remain open for separate technical specification: the exact immutable revision and value-linkage representation; historical snapshot storage and retrieval; the detailed conversion and mapping workflow; the display and correction of unresolved values; and retention and archival mechanics for historical revisions. Tests remain planned until actually executed and verified.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

### A. Configurable permissions
1. Each catalogue action has a separate permission: create, edit, submit, publish, unpublish, republish and archive.
2. Business Owners control assignment of these permissions to named staff or roles.
3. Every assignment specifies its permitted scope, such as the relevant catalogue or product records.
4. No permission is granted merely because someone holds a particular job title or role.
5. Unassigned permissions are denied by default.

### B. Approval boundaries
1. Developers may prepare and submit drafts.
2. Developers may immediately unpublish a faulty listing.
3. Publication, republishing and archiving require Business Owner approval.
4. Price changes, promotions and impactful attribute changes retain their existing owner-approval requirements.
5. No developer may approve their own reserved business action or grant themselves additional permissions.

### C. Delegation and exceptions
1. Delegation requires explicit Business Owner approval.
2. Delegation identifies the authorised person, action, scope and validity period.
3. No blanket delegation or implied exception is permitted.
4. Emergency unpublishing does not grant permission to republish or archive.
5. Any exception must be explicitly approved and recorded before it is acted upon.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

### A. Margin configuration
1. Each category may have a target profit margin and a minimum profit margin.
2. Each product may have its own explicitly configured target and minimum profit margins.
3. Category values are defaults.
4. An explicitly configured product-level value overrides the corresponding category-level value for that product only.
5. Target and minimum margins are percentages of the selling price, not markups on cost.
6. No global fallback is authorised.

### B. Margin calculation and price proposals
1. Profit margin is calculated as (selling price − total cost) ÷ selling price × 100.
2. A suggested selling price may be calculated from an approved total cost and target margin as total cost ÷ (1 − target margin ÷ 100).
3. A target margin must be below 100%.
4. A proposed price must be checked against the applicable minimum margin.
5. A proposal below the minimum margin must be flagged and must not be automatically activated.
6. A suggested price never changes a live product price. Price changes require the existing Business Owner approval.

### C. Cost and calculation transparency
1. Each price proposal must show its cost inputs, applicable margin rules, suggested price, expected profit and resulting margin.
2. The proposal must identify the category rule and any product-level override used.
3. The proposal must retain the calculation inputs and applicable rule references.
4. Historical orders retain their purchased prices and are not recalculated using subsequently changed pricing rules.

### D. Effective periods and conflicts
1. Pricing rules must identify the period during which they apply.
2. A missing, conflicting or out-of-period rule must not result in an invented margin or silent fallback.
3. Exact effective-period representation, expiry and overlap handling remain subject to separate technical specification.

### E. Approval and audit
1. Every price change must record the previous and proposed price, reason, actor, approving owner, effective time and supporting evidence.
2. A proposal is not an approval to change a live price.
3. No automatic price publication is authorised.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

### G. Owner-approved delivery policy (separate from DB-016 margin calculations)
1. NollyJolly provides free delivery within Kathmandu Valley.
2. For delivery destinations outside Kathmandu Valley, a delivery charge applies and is payable by the customer.
3. The actual outside-Valley charge is to be determined using the applicable Nepal Can Move (NCM) rate for the relevant pickup/source, destination and delivery type, subject to confirmation against NollyJolly's merchant account and current NCM portal documentation.
4. No specific flat rate, average rate, remote-area surcharge, weight rule, COD fee, return fee or delivery-type selection is approved by this decision.
5. The information supplied about NCM's branches, rate-calculation API, order, tracking, reliability and webhook capabilities is an integration lead, not verified official API documentation. Production access, endpoints, request/response schemas, authentication, rate limits, pricing, sandbox behaviour and contractual terms must be confirmed inside the approved merchant portal or directly with NCM before implementation.
6. No production token, credential or secret may be committed to repository documentation or source control. Credentials must be handled through an approved secret-management mechanism.
7. No flat-rate fallback, cached-rate validity period, stale-rate policy or checkout behaviour during an NCM outage is approved. These require explicit technical and owner decisions; checkout must not silently invent or misrepresent a delivery charge.

This delivery decision does not approve an NCM integration, API implementation, courier contract, production credentials or launch readiness. All other project gates remain unchanged. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the following promotion policy. This approval supersedes earlier sequential-discount wording as launch policy; earlier wording and examples remain historical only.

### A. Promotion combination
1. Promotions must not automatically combine on the same product or order line.
2. Only one promotion may be applied to an order line.
3. The existence of the `stacking_policy` field does not itself authorise promotion combination.
4. No sequential or additive discount calculation is authorised.

### B. Campaign eligibility and exclusions
1. Every campaign must explicitly identify its eligible products, variants or categories.
2. Explicit exclusions take precedence over inclusions within the same campaign.
3. A product or variant excluded from a campaign must not receive that campaign's discount, even if its category is included.
4. Campaign eligibility must be evaluated against the actual purchased product or variant.

### C. Multiple eligible campaigns
1. If multiple campaigns are eligible for the same order line, use an explicitly configured campaign priority.
2. The highest-priority eligible campaign is applied.
3. Campaign priority must be explicit and auditable.
4. If priorities are missing or tied, no promotion is automatically selected. The conflict must be flagged for resolution.

### D. Discount calculation and rounding
1. Percentage discounts are calculated against the applicable undiscounted selling price.
2. Only the selected campaign's discount is applied.
3. Currency rounding occurs once at the final payable amount using the separately approved currency precision rules.
4. No intermediate sequential-discount rounding is authorised.

### E. Minimum profit margin protection
1. Every promotional price must be checked against the applicable minimum profit margin.
2. A promotional price below the minimum margin must be blocked from automatic activation.
3. No below-minimum-margin exception is authorised under this policy.
4. Any future exception mechanism requires a separate explicit owner decision.

### F. Approval and audit
1. Every promotion requires Business Owner approval before activation.
2. Changes to campaign eligibility, exclusions, priority, discount value or validity require the applicable approval.
3. The system must preserve the campaign, discount, eligibility and price calculation applied to each order.
4. Historical orders must retain the promotion rules and discount actually applied at purchase time.

### G. Technical and implementation boundaries
The following remain separate technical specifications:
- Exact `stacking_policy` values and storage representation.
- Campaign priority representation and conflict handling.
- Product, variant and category matching mechanics.
- Currency precision and rounding implementation.
- Promotion snapshots and historical retrieval.
- API validation and checkout failure behaviour.

This is a documentation policy approval only. It does not authorise implementation, migration or test execution. No test is represented as executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 1 — stacking_policy launch values — 23 December 2026

The Business Owner approved the following exact technical specification for the existing `promotion_campaigns.stacking_policy` field:

1. Retain `stacking_policy` as a required text field.
2. Set the launch default to `exclusive`.
3. Permit only `exclusive` as a valid launch value.
4. Reject `stackable` and every unknown or unsupported value during validation.
5. No administrator action or API request may enable promotion stacking at launch.
6. Introducing any additional value in future requires a separate explicit Business Owner decision and coordinated updates to the schema, API contract, validation and tests before that value can be used.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

1. Add a required integer `priority` field to `promotion_campaigns`.
2. Higher integer values represent higher priority.
3. Priority must be explicitly assigned before a campaign can be approved or activated. No implicit default priority is allowed.
4. When multiple campaigns qualify for an order line, evaluate their eligibility first, then select the campaign with the highest priority.
5. If two or more eligible campaigns share the highest priority, flag a priority conflict and do not apply a promotion to that order line until resolved.
6. If an eligible campaign has no valid priority, flag the configuration as invalid and do not automatically select a campaign.
7. Record the selected campaign ID and priority in the order's promotion evidence so the decision can be audited later.
8. Changing a campaign's priority requires Business Owner approval and an audit record. Historical orders must retain the priority and campaign selection applied at purchase time.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

1. Retain `promotion_targets` as the campaign-target record, using `promotion_id`, `target_type`, `target_id` and `is_excluded`.
2. Permit only three target types: `product`, `variant` and `category`.
3. A product inclusion applies to all variants belonging to that product.
4. A variant inclusion applies only to that exact variant.
5. A category inclusion applies only to products explicitly assigned to that exact category. It does not automatically include child categories or descendants.
6. A product, variant or category exclusion overrides every matching inclusion within the same campaign.
7. A campaign must have at least one valid inclusion target before it can be approved or activated.
8. Validate that each target ID refers to an existing record of the declared target type. Invalid or deleted targets block campaign approval or activation.
9. Evaluate eligibility using the actual product, selected variant and explicit category assignments at checkout.
10. If no inclusion matches, or any exclusion matches, the campaign is ineligible for that order line.
11. Preserve the campaign's target configuration and the eligibility outcome in the order's promotion evidence.
12. Changes to campaign targets require Business Owner approval and an audit record. Historical orders must retain the target configuration used when purchased.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

1. Retain `promotion_targets` with its approved fields: `id`, `promotion_id`, `target_type`, `target_id` and `is_excluded`.
2. Retain the allowed `target_type` values: `product`, `variant` and `category`. Enforce this using a database `CHECK` constraint.
3. Require `promotion_id`, `target_type`, `target_id` and `is_excluded` to be non-null. Enforce uniqueness so the same target cannot be added more than once to the same campaign with the same inclusion/exclusion status.
4. Add one-to-one typed reference tables for product, variant and category targets. Each reference row must reference exactly one `promotion_targets` row, have a real foreign key to the corresponding product, variant or category record, and match the parent target's `target_type` and `target_id`.
5. Enforce that every `promotion_targets` row has exactly one matching typed reference row, and that no mismatched or additional typed reference exists. Use database constraint triggers or an equivalent transaction-safe database mechanism where ordinary constraints cannot enforce this across tables.
6. Use `ON DELETE RESTRICT` for referenced products, variants and categories. Do not silently cascade-delete campaign targets or remove their history.
7. Do not permit a campaign to be approved or activated while any target reference is missing, mismatched or invalid.
8. Require target creation, reference creation and validation to succeed in one database transaction. A partial target record must not remain if the operation fails.
9. Apply the same integrity checks when targets are edited, campaigns are copied or restored, and historical records are accessed.
10. Preserve target configuration and its typed reference in the order's promotion evidence, consistent with approved Technical Decision 3.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

1. Store campaign `priority` as a signed 32-bit integer (`INTEGER`).
2. Valid assigned priorities are positive integers from 1 to 2,147,483,647, inclusive.
3. Do not assign an implicit default priority.
4. Draft campaigns may have a `NULL` priority while being configured.
5. A campaign cannot be approved or activated unless it has a valid assigned priority.
6. Reject zero, negative values, decimals, values outside the supported range and non-integer inputs.
7. Enforce the positive range at database level with a `CHECK` constraint for every non-null priority, and validate it in the API.
8. Do not impose a uniqueness constraint on priority. Equal priorities are permitted as stored values, but if eligible campaigns tie at the highest priority, the approved conflict rule applies: flag the conflict and apply no promotion.
9. Priority changes require Business Owner approval and an audit record. Historical order evidence retains the priority used at purchase time.
10. API and database validation must not silently convert invalid values, assign defaults or choose an alternative priority.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

1. Create one separate promotion-evidence snapshot for each discounted order line when a promotion is applied. Link the snapshot to that order line. Do not rely solely on a reference to the live campaign.
2. Preserve campaign identity: campaign ID, campaign name as displayed at purchase time, priority used, and campaign configuration version or an equivalent immutable snapshot reference.
3. Preserve eligibility evidence: product ID, variant ID where applicable, category IDs evaluated, and the relevant inclusion/exclusion target configuration. Record why the purchased item qualified.
4. Preserve discount evidence: discount type (percentage), percentage rate applied, undiscounted unit selling price, ordered quantity, undiscounted line amount, calculated discount amount and final discounted line amount.
5. Preserve currency and calculation evidence: currency code, exact calculation inputs, calculated values before final rounding, final amounts actually charged, and the currency precision/rounding rule identifier used. Actual currency precision and rounding policy remain subject to the separate DB-016 decision.
6. The snapshot must remain complete and readable if the campaign is later edited, deactivated, expires or is deleted. Historical evidence must never be recalculated from current campaign settings.
7. Once the order is placed, evidence must not be silently edited or overwritten. Any authorised correction must create a separate traceable correction record while preserving the original evidence.
8. Order-line placement, applied discount and evidence snapshot must be committed consistently in the same transaction. If required evidence cannot be saved, the order must not be placed with an incomplete promotion record.
9. Preserve the purchase-time timestamp and references to relevant approval/audit records where available.
10. This decision defines required evidence and behaviour, not final table layout, column types, JSON format or migration. Those remain for coordinated technical design.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

### 1. Decimal arithmetic
1. All promotion-related monetary calculations must use exact decimal arithmetic or an equivalent fixed-point method.
2. Binary floating-point arithmetic must not be used for monetary calculations.
3. Percentage rates must be retained as exact decimal values, without silent conversion or truncation.
4. Calculation precision must be sufficient to preserve the exact inputs and intermediate results until the final rounding operation.

### 2. Calculation sequence
1. Calculate the percentage discount against the applicable undiscounted selling price.
2. Calculate the discount using the approved percentage rate and applicable quantity.
3. Do not round intermediate unit prices, discount rates, discount amounts or line calculations.
4. Aggregate the applicable unrounded amounts before calculating the final payable amount.
5. Apply currency rounding once, at the final payable amount, consistent with the approved DB-017 policy.
6. Do not apply sequential or additive promotions.

### 3. Currency precision and rounding
1. Each transaction must identify its currency using a valid currency code.
2. The currency's permitted minor-unit precision must be explicitly configured and approved.
3. The rounding mode must also be explicitly configured and approved.
4. No assumed currency precision, default rounding mode or silent fallback is permitted.
5. The applicable precision and rounding rule must be identifiable through a stable rule reference.
6. The actual currency precision and rounding mode remain subject to the separate DB-016 accounting decision and appropriate professional advice.

### 4. Evidence and reconciliation
1. Preserve exact calculation inputs and unrounded intermediate results.
2. Preserve the final rounded payable amount actually charged.
3. Record the currency code, precision, rounding mode and rule reference used.
4. Preserve sufficient evidence to reproduce the calculation independently.
5. Do not independently round each order line and then sum those rounded values as a substitute for the approved final-payable rounding rule.
6. The technical design must specify how the final order-level rounded amount is reconciled with individual order-line promotion evidence without introducing unapproved rounding or allocation rules.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

### 1. Stable target identity
1. Campaign targets remain linked to stable product, variant and category IDs, not names or display labels.
2. Renaming a product, variant or category does not change campaign targeting.
3. Changes to descriptions, images or other non-eligibility information do not independently require campaign reapproval.
4. A change to a product's selling price does not change its target eligibility; the applicable percentage discount is recalculated against the current undiscounted selling price.

### 2. Changes affecting campaign eligibility
1. Changes to product-category assignments, variant-to-product relationships or other catalogue relationships that affect campaign eligibility must be identified.
2. The system must identify all affected campaigns, including campaigns where the changed product or category is included or excluded.
3. A category reassignment must not silently add a product to, or remove a product from, an active category-targeted campaign.
4. Changes that could alter campaign eligibility must require Business Owner review and approval before taking effect.
5. Where a change affects multiple campaigns, all affected campaigns must be identified and reviewed.

### 3. Active campaign protection
1. An affected active campaign must not continue applying promotions under an unreviewed change to its eligibility scope.
2. The affected campaign must be placed into a review-required or suspended state until the Business Owner approves the revised eligibility configuration.
3. No affected promotion may be applied during that period.
4. Approval must identify the affected campaign, the catalogue change, the resulting eligibility scope and the effective time.
5. Unaffected campaigns must continue operating normally.

### 4. Deletion and archival
1. Product, variant or category records referenced by campaign targets must not be hard-deleted while those references exist, consistent with Technical Decision 4.
2. Archiving or withdrawing a catalogue item must not delete campaign target records or historical promotion evidence.
3. If an item becomes unavailable for sale, it must not receive a promotion through checkout while unavailable.
4. Any change that affects campaign eligibility must follow the review and approval requirements above.

### 5. Historical orders and audit evidence
1. Existing orders must retain the exact campaign configuration and eligibility evidence captured at purchase time.
2. Later catalogue changes, campaign suspension or campaign reapproval must never recalculate historical orders.
3. Record the actor, catalogue change, affected campaigns, previous and resulting assignments, Business Owner approval and effective timestamp.
4. Preserve the previous campaign configuration and its audit history.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

### 1. Administrative campaign validation
1. Validate campaign configuration server-side whenever a campaign is created, edited, submitted for approval or activated.
2. Validate that `stacking_policy` is exactly `exclusive`; `priority` is an explicitly assigned positive integer within the approved range; and at least one valid inclusion target exists.
3. Validate every product, variant and category target against its declared target type and actual referenced record. Reject duplicate targets and missing, deleted, mismatched or otherwise invalid references.
4. Validate campaign configuration and eligibility rules, and require the applicable Business Owner approval before activation. A campaign with incomplete or invalid configuration cannot be approved or activated.
5. Do not silently correct invalid values, assign defaults, select fallback targets or resolve priority conflicts automatically. Return actionable field-level validation details.

### 2. Administrative API errors
1. Use the existing API error envelope: `code`, `message`, `request_id`, optional `field_errors` and `retryable`.
2. Preserve the established status conventions: 400 for malformed requests or invalid transitions; 403 for insufficient permission; 404 for an absent resource; 409 for stale versions or concurrent conflicts; 422 for business-rule validation failures; 429 for rate limiting; and 500 for unexpected server errors.
3. Invalid priority, tied highest priority, missing inclusion, invalid or mismatched target references, unsupported stacking values and other campaign-rule violations must never be silently accepted.

### 3. Checkout validation and promotion selection
1. Revalidate campaign eligibility and configuration independently when producing a checkout quote; do not rely only on earlier administrative validation or a previously cached eligibility result.
2. Apply the approved target matching, exclusion, priority and exclusive-promotion rules.
3. If a campaign is invalid, an eligible highest-priority tie exists, a target is invalid, or an eligibility-affecting catalogue change remains unresolved, do not apply that promotion. Do not automatically select a fallback campaign.
4. Calculate the undiscounted order amount independently and preserve the valid undiscounted checkout outcome.
5. The customer may continue without the unavailable promotion only after the refreshed quote clearly displays the resulting payable amount and the customer explicitly accepts it. Never place an order using a stale quote or an undisclosed price increase.

### 4. Checkout failure and retry behaviour
1. If price, campaign configuration, eligibility or inventory changes make a quote stale, reject order placement and require a refreshed quote.
2. Use 409 for a stale quote/version and 422 for a current business-rule validation failure, consistent with the existing API conventions.
3. If required promotion evidence cannot be recorded, do not place an order with an incomplete promotion record, consistent with Technical Decision 6.
4. Do not expose internal errors, database details or sensitive implementation information to customers.
5. Set retryability accurately. A retry must not create duplicate orders, duplicate reservations or duplicate financial effects.

### 5. Customer-facing messages
Use clear messages that do not disclose internal implementation details. The approved message wording is:
- “This promotion is currently unavailable. Please review your updated order total.”
- “The price of an item in your cart has changed. Please review your updated order total.”
- “Your checkout session has expired. Please review your order again.”
- “We couldn't complete your order. Please try again.”
The refreshed checkout must show the actual payable amount before the customer confirms the order.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

1. Preserve unrounded line-level calculation evidence, including the exact undiscounted line amount, discount calculation inputs, unrounded discount amount and unrounded discounted line amount.
2. Aggregate the applicable unrounded line amounts and other applicable order-level amounts before applying the approved currency rounding rule.
3. Apply the approved currency rounding once to the aggregate payable amount. The resulting rounded order-level payable is the authoritative amount presented to the customer for payment and charged.
4. Preserve unrounded line-level calculation evidence separately from the final rounded order-level payable. Do not represent unrounded line amounts as amounts separately charged to the customer.
5. Do not distribute an order-level rounding difference across individual order lines, or independently round line amounts, unless a separate allocation rule is explicitly approved.
6. Retain the currency code, exact calculation inputs, unrounded aggregate amount, final rounded payable and identifiable precision/rounding-rule reference so the calculation can be independently reconstructed.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

1. Launch `stacking_policy` is required text, defaults to `exclusive`, and accepts only `exclusive`; stacking is not enabled at launch.
2. Campaign priority is an explicitly assigned positive signed 32-bit integer from 1 to 2,147,483,647; no implicit default; draft NULL is permitted but approval/activation requires a valid value; tied highest eligible priorities block application.
3. Target matching is explicit for product, variant and directly assigned category; no descendant inheritance; same-campaign exclusions override inclusions.
4. Polymorphic target integrity uses typed reference tables, real foreign keys, exact type/ID matching, exactly one matching typed reference, transaction-safe enforcement and `ON DELETE RESTRICT`; invalid references block approval/activation.
5. Priority range, nullability, validation and conflict behaviour are specified as above; no uniqueness constraint or automatic tie-break.
6. Each discounted order line has immutable purchase-time promotion evidence, including campaign/configuration, eligibility, target, price, quantity, discount, currency, calculation and audit evidence; incomplete evidence prevents order placement.
7. Promotion calculations use exact decimal/fixed-point arithmetic, preserve unrounded intermediates and aggregate applicable unrounded amounts before one final payable rounding; no binary floating point or sequential discounts.
8. Eligibility-affecting catalogue changes identify all affected campaigns and require Business Owner review before taking effect; affected active campaigns are review-required/suspended and cannot apply during review; historical orders are unchanged.
9. Administrative APIs validate campaign configuration server-side; existing error envelope/status conventions and approved customer messages apply; checkout independently revalidates and does not apply invalid/tied/unresolved campaigns or silently fall back; stale quotes require refresh and explicit customer acceptance of any changed total.
10. Unrounded line-level evidence is retained separately from the authoritative rounded order-level payable; no unapproved allocation of rounding differences across lines; preserve currency, exact inputs, unrounded aggregate, final payable and rounding-rule reference.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

- **DB-016 dependency:** actual currency minor-unit precision and rounding mode, plus the related pricing/accounting decisions and appropriate professional advice. DB-017 Decisions 7 and 10 define how the approved rule is applied and evidenced; they do not choose its precision or mode.
- **Implementation-level specification/verification:** verify the approved typed-reference design against the actual database engine and existing primary-key types; final physical schema/table/column details; transaction/concurrency and state-transition implementation; final API/JSON schema and route-level contract details; and the concrete immutable-evidence storage/retrieval representation. These are implementation design/verification tasks, not unapproved changes to the approved behaviour.
- **Tests:** the existing DB-017 planned cases that describe sequential percentage discounts or combined-margin outcomes are historical draft scenarios, not valid launch acceptance criteria. They must not be executed or reported as passing. Before test execution, map/replace them with cases covering exclusive application, priority and tie/missing-priority rejection, target matching/exclusion and referential integrity, catalogue-change review/suspension, immutable line evidence, decimal arithmetic, order-level rounding reconciliation, API validation, checkout refresh and idempotent retry. All canonical test rows remain planned or blocked; none is claimed executed or passed.
- **Margin guardrails:** actual target/minimum margin values, cost composition and accounting treatment belong to the still-open DB-016 work. DB-017 does not create numeric values or an exception path.

No implementation, migration, database trigger, application code, test execution/pass, independent assurance or professional-gate closure is claimed or authorised by these documentation approvals. F-12, F-20 and the applicable legal/independent assurance gates remain open. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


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


## DB-018 owner-approved low-stock alert lifecycle policy — 23 December 2026

The Business Owner explicitly approved the following exact low-stock alert lifecycle policy:

1. Generate one low-stock alert when available stock changes from above the configured threshold to at or below it.
2. Do not generate repeated alerts while available stock remains at or below that threshold.
3. Re-arm alert generation only after available stock rises strictly above the threshold.
4. A repeated request, retry or duplicate processing of the same stock movement must not generate another alert.
5. Changing a threshold while available stock is already at or below the new threshold must not automatically generate an alert. A new downward crossing is required after recovery, unless the Business Owner separately approves a threshold-change alert.
6. Each alert must preserve the variant, warehouse, threshold value/version, previous and resulting available stock, triggering stock movement and timestamp.
7. Alert history must be durable and auditable. Acknowledging an alert must not itself re-arm it.

This is an owner-approved behaviour policy, not a physical implementation specification. Durable event identity, deduplication/idempotency mechanics, threshold-version representation, reset/re-arm persistence and transaction/concurrency handling remain technical specification work. No database schema, migration, application code, alert delivery integration or tests are authorised or claimed complete or passed by this approval. Existing DB-018 stock-availability, receipt, ledger, discrepancy and replenishment requirements remain in force; unresolved DB-018 decisions and implementation dependencies remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 owner-approved stock control, discrepancy, replenishment and evidence policies — 23 December 2026

The Business Owner explicitly approved the following four policy sections in full:

### A. Stock ledger and balance reconciliation
1. The append-only inventory movement ledger is the authoritative record of physical stock changes.
2. `inventory_balances` is a derived projection, not an independently editable source of truth.
3. Every physical stock change must have one traceable movement and source reference.
4. Ledger movements and balance updates must commit atomically.
5. Reconciliation must compare projected balances against the ledger and active reservations.
6. A discrepancy must be flagged and investigated; the system must never silently overwrite ledger history or invent a balancing movement.

### B. Stocktake and discrepancy handling
1. Every stocktake preserves the system quantity, physical counted quantity, variance, warehouse, variant, count time and responsible person.
2. A variance requires investigation and, where appropriate, a documented recount.
3. No stocktake variance automatically changes sellable stock.
4. A stock adjustment requires explicit Business Owner approval before posting.
5. An approved adjustment creates a separate, auditable, idempotent inventory movement.
6. Original count and discrepancy evidence must remain preserved.
7. Disputed receipts and stock discrepancies remain unresolved until an authorised human records a decision and supporting evidence.

### C. Replenishment and purchase-order authority
1. Replenishment recommendations are advisory only.
2. A recommendation must not create a supplier commitment or send a purchase order.
3. Every purchase order requires explicit Business Owner approval before it is sent.
4. The approved supplier, variants, quantities, costs, currency and expected delivery details must be recorded.
5. The supplier send/acceptance event must be recorded separately from owner approval.
6. No automatic purchase order, supplier acceptance or payment is permitted.

### D. Supplier, import and landed-cost evidence
1. Maintain traceable supplier identity and verification records.
2. Preserve purchase orders, supplier invoices, dispatch evidence, goods receipts and supplier discrepancy/credit claims.
3. Preserve relevant freight, customs, insurance, tax and other landed-cost evidence.
4. Do not treat receipt of goods as proof of payment, ownership transfer or completed customs clearance.
5. Supplier commitments and payments remain subject to the unresolved Nepal legal, import/title/customs and accounting requirements.
6. No implementation may assume an importer-of-record, title-transfer or tax treatment that has not been professionally verified.

### DB-018 remaining technical and external dependencies
The four approved sections establish owner policy; they do not complete physical implementation design. The following remain open for separate technical specification and verification: durable stock movement identity and source references; balance rebuild and ledger reconciliation algorithm; discrepancy detection and repair workflow; stocktake cut-off, concurrent movements and recount handling; adjustment approval evidence, transaction boundaries and idempotency; reservation concurrency, expiry and no-overselling verification; transfer movement linkage and in-transit treatment; low-stock event identity, deduplication, threshold-versioning, persistent re-arm state and transaction/concurrency handling; receipt-state enforcement and atomic accepted-stock posting; replenishment calculation and approval workflow; and supplier/import evidence storage, retention and retrieval.

External dependencies remain open: qualified Nepal legal advice on importer-of-record, title transfer, customs and applicable permits; accountant advice on invoices, tax, landed costs and accounting treatment; and supplier/freight-provider verification. LTI-005 and applicable professional gates remain open. A purchase order, goods receipt or landed-cost record does not itself resolve those dependencies.

### DB-018 test and implementation status
The approved policies provide expected outcomes for future coverage of ledger/projection reconciliation, stocktake variances, approved adjustments, reservation and transfer integrity, receipt idempotency, alert lifecycle, replenishment approval and supplier evidence. Existing test IDs and historical descriptions are retained; this addendum does not claim any test executed or passed. NJ-INV-018-05 and NJ-INV-018-07 may now be specified against the approved alert lifecycle policy, but their durable event/deduplication and concurrency mechanics remain technical prerequisites. NJ-BIZ-005-03 remains in force and is not replaced by DB-018 cases. All canonical test rows remain planned or blocked until implementation is separately authorised and evidence is produced.

This is documentation-level owner approval only. It does not authorise or claim database schema changes, migrations, application code, alert integrations, test execution, independent assurance or professional-gate closure. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 1 — stock ledger, balance projection and stocktake reconciliation — approved 23 December 2026

The Business Owner explicitly approved the following technical behaviour:

1. Inventory movements are append-only. Corrections use separate compensating movements; existing movement records are never silently edited or deleted.
2. Every movement has a unique, durable source identity and idempotency reference. Reprocessing the same source event cannot create another movement.
3. Each physical movement and its corresponding balance projection update commit atomically.
4. `on_hand` must reconcile to the sum of applicable physical movements for the variant and warehouse.
5. `reserved` must reconcile to active reservation-item quantities. Reservation creation, release and consumption must update the projection exactly once.
6. `damaged` must reconcile to the recorded damaged/unavailable stock disposition. Damaged and quarantined quantities cannot become sellable without an authorised disposition.
7. Each balance update increments its version. Concurrent changes must be detected and handled without lost updates or overselling.
8. Reconciliation records the comparison time, variant, warehouse, ledger position, projected values, calculated values and discrepancy.
9. A mismatch creates a durable discrepancy record and requires investigation. Reconciliation must not silently rewrite the ledger or automatically post an adjustment.
10. A stocktake preserves its starting system quantity and ledger position, physical count, count time, responsible person and variance.
11. Movements occurring during a stocktake must be accounted for when calculating the variance; they must not be mistaken for count discrepancies.
12. A recount preserves the original count and records the new count, actor, time and reason.
13. An approved stock adjustment is a separate idempotent movement linked to the stocktake, discrepancy and approval evidence.
14. Failed or retried reconciliation and stocktake processing must not duplicate movements or erase evidence.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

1. Every low-stock downward crossing creates one durable alert event for its variant, warehouse and threshold version.
2. The event references the exact triggering inventory movement and resulting available-stock calculation.
3. Each event has a unique, durable identity. The same triggering movement cannot create duplicate events, including after retries or concurrent processing.
4. Event creation, stock movement and balance projection update are transactionally consistent. A failed transaction must not leave a partial alert.
5. Alert delivery attempts are separate from alert-event creation. Retrying delivery reuses the original event identity.
6. Re-arm state is persisted independently for each variant, warehouse and threshold version.
7. Re-arm occurs only after available stock rises strictly above the applicable threshold.
8. A threshold change creates a new threshold version but does not itself trigger an alert when stock is already at or below the new threshold. The new version remains disarmed until stock recovers above its threshold.
9. Concurrent stock movements must not create duplicate crossing events or lose a valid crossing. The implementation must serialize or safely detect competing state transitions.
10. Acknowledgement changes the alert's acknowledgement status only; it does not reset the crossing state.
11. Alert events and delivery history are retained durably for audit. Corrections must be additional traceable records, not silent edits.
12. Exact database constraints, unique indexes, transaction isolation and locking remain subject to verification against the actual database engine and schema.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

**A. Receipt identity and lifecycle**
1. Every goods receipt has a unique, durable receipt identity linked to its purchase order and supplier.
2. Every receipt line references the corresponding purchase-order line and product variant.
3. A receipt preserves its warehouse, supplier reference, receipt date, responsible person and supporting evidence.
4. Receipt lifecycle states are Draft, Submitted for reconciliation, Partially accepted, Disputed and Closed.
5. State transitions are validated; invalid transitions are rejected and recorded.
6. A closed receipt is terminal. It cannot be reopened or silently edited; corrections require a separate traceable adjustment or correction record.
7. Receipt status distinguishes accepted, disputed, rejected and outstanding quantities.

**B. Quantity reconciliation**
8. Each receipt line records purchase-order quantity, previously received quantity, quantity received in the current receipt, accepted quantity, damaged quantity, rejected quantity and outstanding quantity.
9. For every receipt line: Received = Accepted + Damaged + Rejected.
10. Cumulative quantities across all receipts are reconciled against the authorised purchase-order quantity.
11. A receipt exceeding the remaining authorised purchase-order quantity is blocked from normal acceptance.
12. An over-delivery exception requires documented evidence and explicit Business Owner approval before excess quantity can be accepted.
13. Partial deliveries retain outstanding quantity and are not treated as complete purchase-order fulfilment.
14. Quantity changes after submission require an auditable correction or new receipt record, not silent overwriting.

**C. Acceptance and inventory posting**
15. Only accepted quantities may increase sellable physical stock.
16. Damaged, rejected, disputed and quarantined quantities do not increase sellable stock.
17. Accepted quantities generate corresponding inventory ledger movements linked to the receipt and receipt line.
18. Receipt acceptance and corresponding inventory movement and balance projection update commit atomically.
19. Each accepted receipt line has a durable posting identity preventing the same accepted quantity from being posted twice.
20. Partial acceptance posts only the accepted quantity. Later acceptance of outstanding quantities creates separate traceable postings.
21. Receipt posting reconciles against the purchase-order line, receipt line and inventory ledger.
22. Receipt acceptance does not automatically record supplier payment, invoice settlement, ownership transfer or customs clearance.

**D. Idempotency and failure handling**
23. Every receipt submission, reconciliation and stock-posting operation has a durable operation identity.
24. Retrying the same operation returns or resumes the original result rather than creating another receipt, movement or stock increase.
25. Duplicate supplier references are detectable and flagged for review; supplier references alone are not assumed globally unique.
26. Failed transactions cannot leave a receipt marked accepted without its corresponding inventory movement.
27. Concurrent processing of the same receipt or purchase-order line cannot cause duplicate acceptance or exceed authorised quantities.
28. Conflicting submissions are detected and resolved without losing previously recorded evidence.
29. Processing failures preserve enough information to identify the failed operation and safely retry or escalate it.

**E. Disputes, corrections and closure**
30. Disputed receipts remain unavailable for normal stock acceptance until an authorised human decision is recorded.
31. The dispute record preserves reason, affected quantities, supporting evidence, responsible person, decision and decision timestamp.
32. A partial receipt may be closed only after its accepted, damaged, rejected and outstanding quantities are reconciled and their disposition documented.
33. Receipt closure verifies that all receipt lines reconcile and all required inventory postings have completed.
34. A closed receipt preserves its final quantities, decisions, evidence and posting references.
35. Corrections after closure use separate linked records and, where stock changes, separate compensating inventory movements.
36. Corrections never erase the original receipt, acceptance, dispute or approval history.

**F. Audit and traceability**
37. Every lifecycle transition records previous state, new state, actor, timestamp and reason.
38. Preserve relationships between purchase order, supplier, receipt, receipt line, inventory movement, stock discrepancy and approval evidence.
39. Preserve original submitted quantities and subsequent authorised corrections.
40. Reconciliation results and exceptions remain available for audit.
41. Receipt evidence is retained under applicable approved legal, accounting and record-retention requirements.

**G. Technical boundaries**
42. The design supports transactional consistency between receipt state, accepted quantities, inventory ledger movements and balance projections.
43. Database uniqueness constraints and idempotency enforcement prevent duplicate posting under retries and concurrent processing.
44. Quantity reconciliation uses exact decimal or integer-based quantity representations appropriate to the verified product unit; binary floating-point arithmetic does not determine acceptance.
45. Final database constraints, indexes, physical table relationships, transaction isolation, locking strategy, API payloads and migration design require verification against the actual database engine and schema.
46. This decision introduces no automatic supplier acceptance, purchase-order creation, supplier payment or legal/accounting conclusion.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

**A. Reservation identity and integrity**
1. Every reservation has a unique, durable reservation identity.
2. Every reservation line identifies the exact product variant, warehouse and quantity.
3. A reservation references its originating order or other explicitly authorised business operation.
4. Reservation quantities are positive and use exact quantity representations.
5. Reservation creation verifies available stock at the relevant warehouse.
6. Concurrent reservation requests cannot reserve more stock than is available.
7. Reservation creation and the corresponding reserved-balance projection update commit atomically.
8. Each reservation line has an explicit lifecycle state: Active, Partially consumed, Consumed, Released or Expired.
9. Invalid reservation state transitions are rejected and recorded.

**B. Reservation expiry and release**
10. Reservations requiring expiry have an explicit expiry timestamp.
11. Expiry processing uses a consistent time basis and does not depend on a client device's clock.
12. Expiry releases only the unconsumed quantity.
13. Expiry processing is idempotent; repeated processing cannot release the same quantity twice.
14. Manual release requires an authorised action and records actor, timestamp, reason and released quantity.
15. A reservation cannot be released after its quantity has already been consumed.
16. Partial release preserves consumed and remaining quantities separately.
17. Failed expiry or release processing cannot leave reservation state inconsistent with the reserved balance.

**C. Reservation consumption**
18. Consumption references the exact reservation line and corresponding fulfilment or order operation.
19. Consumption cannot exceed the remaining active reservation quantity.
20. Consumption reduces reserved quantity and increases the appropriate physical stock disposition through a traceable inventory movement.
21. Consumption and its ledger/projection changes commit atomically.
22. Retrying the same consumption operation cannot consume stock twice.
23. A reservation cannot be consumed after release or expiry unless an explicitly authorised new reservation has been created.
24. Partial consumption preserves the remaining reservation quantity and lifecycle state.
25. Historical reservation and consumption records remain auditable.

**D. Warehouse transfer identity and dispatch**
26. Every transfer has a unique, durable transfer identity.
27. Every transfer line identifies variant, source warehouse, destination warehouse and quantity.
28. Source and destination warehouses are distinct and valid.
29. Transfer creation alone does not change physical stock.
30. Dispatch requires explicit authorisation and sufficient available stock at the source warehouse.
31. Dispatch creates a source-warehouse movement that removes the dispatched quantity from available physical stock.
32. The same dispatch operation cannot post twice, including under retries or concurrent requests.
33. Dispatch and corresponding inventory ledger/projection changes commit atomically.
34. Dispatched quantities enter a separately identifiable in-transit disposition and are not sellable at either warehouse.

**E. Transfer receipt and discrepancy handling**
35. Destination receipt references the original transfer and its specific transfer lines.
36. Only quantities physically received and accepted at destination increase destination sellable stock.
37. Damaged, missing, disputed or rejected quantities do not become sellable.
38. Destination receipt creates traceable inventory movements linked to the transfer.
39. Destination receipt and corresponding ledger/projection changes commit atomically.
40. Partial transfer receipts preserve received, damaged, rejected and outstanding quantities.
41. Cumulative destination receipts cannot exceed dispatched quantity without a separately authorised exception.
42. A transfer cannot be marked fully received while outstanding or disputed quantities remain unresolved.
43. Transfer discrepancies require investigation and documented human resolution.
44. Corrections require separate linked movements; original dispatch and receipt history remain intact.

**F. Idempotency, concurrency and audit**
45. Reservation and transfer operations have durable identities and idempotency controls.
46. Concurrent operations cannot create duplicate reservations, releases, consumption, dispatches or receipts.
47. Failed transactions cannot leave partial stock movements or inconsistent projections.
48. Every lifecycle transition records actor, timestamp, previous state, new state and reason.
49. Reconciliation compares reservation records, transfer records, inventory ledger movements and balance projections.
50. Discrepancies are durable and investigated; reconciliation does not silently create corrective movements.

**G. Technical boundaries**
51. Reservation, consumption, dispatch and receipt operations preserve atomic consistency between business records, inventory ledger and balance projections.
52. In-transit quantities remain distinct from on-hand, reserved, damaged and sellable stock.
53. Expiry, retry and reconciliation workers are safe under repeated and concurrent execution.
54. Final database constraints, transaction isolation, locking, expiry scheduling, API contracts and physical schema remain subject to verification against the actual database engine and schema.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

#### A. Replenishment calculation inputs
1. Every replenishment recommendation identifies the product variant and destination warehouse.
2. Use the approved available-stock definition: Available Stock = On Hand − Reserved − Damaged.
3. Stock in transit is not available physical stock.
4. Confirmed outstanding purchase-order quantities and incoming transfers are recorded separately from available stock.
5. Distinguish confirmed incoming quantities from proposed, unapproved or disputed purchases.
6. Support explicitly configured minimum stock, target stock and safety-stock quantities.
7. Supplier lead time is an explicit input supported by recorded supplier information.
8. Missing or unverified lead time is flagged; no value is invented.
9. Preserve input values, sources and calculation timestamp.
10. Identify the calculation rule/configuration version.

#### B. Recommendation calculation and generation
11. Generate recommendations independently for each applicable variant and warehouse.
12. Recommended quantity accounts for available stock, target stock, safety stock and confirmed incoming quantities.
13. Outstanding PO quantities are not counted twice.
14. Incoming warehouse transfers are not counted twice.
15. Damaged, rejected, disputed and quarantined quantities are not available stock.
16. Respect verified minimum order quantities and supplier ordering constraints.
17. Respect pack sizes and ordering multiples where applicable.
18. Missing, inconsistent or unverified required inputs cause a human-review flag; the recommendation is not presented as reliable.
19. Preserve calculation inputs, resulting quantity, assumptions, exceptions and timestamp.
20. Generation does not create a PO or supplier commitment.

#### C. Recommendation lifecycle and recalculation
21. Every recommendation has a unique, durable identity.
22. States distinguish Draft, Pending owner review, Approved, Rejected, Superseded and Expired.
23. Recalculation creates a new version/record linked to the original; historical recommendations are not silently overwritten.
24. Material changes in available stock, incoming quantities, supplier lead time or replenishment settings trigger recalculation or an outdated flag.
25. Approval does not remain automatically valid after material changes to underlying quantities or assumptions.
26. An outdated approved recommendation requires renewed Business Owner review before PO creation.
27. Detect duplicate generation for the same inputs and applicable calculation period.
28. Retries/repeated requests do not create duplicate recommendations.
29. Recommendation history, including superseded and rejected records, remains auditable.

#### D. Business Owner approval
30. Every PO proposal requires explicit Business Owner approval before PO creation or supplier commitment.
31. Approval identifies the exact recommendation version and quantities.
32. Approval evidence records approver, decision, timestamp, supplier, variants, quantities, costs and currency.
33. Approval also identifies expected delivery details and exceptions.
34. Recommendation approval is not supplier acceptance or payment approval.
35. Changes after approval to supplier, quantity, cost, currency, destination warehouse or other material terms require renewed approval.
36. Staff or automated processes cannot approve their own unauthorised purchase commitments.
37. Rejection reason is preserved; a rejected recommendation requires new approval before conversion to a PO.

#### E. Purchase-order creation and supplier communication
38. A PO is created only from an explicitly approved recommendation or separately approved purchasing decision.
39. Each PO has a unique, durable identity and references approval evidence.
40. Preserve approved supplier, variants, quantities, unit costs, currency, destination warehouse and expected delivery details.
41. PO creation is idempotent; retries do not create duplicate POs.
42. PO creation does not imply supplier acceptance.
43. Supplier communication is a separate recorded action.
44. Sending uses the approved PO version and does not silently alter approved terms.
45. Supplier submission attempts have durable identities and retry protection.
46. Record supplier responses separately as accepted, rejected, partially accepted or awaiting response.
47. Supplier acceptance preserves response evidence and timestamp.
48. Supplier acceptance of different quantities, costs or terms requires Business Owner review and renewed approval before accepting the revised commitment.
49. Silence or failure to respond is not acceptance.
50. Recommendation generation authorises no automated supplier commitment, PO dispatch or payment.

#### F. Changes, cancellation and exception handling
51. Changes to an approved but unsent PO require renewed approval before submission.
52. Changes to a PO already sent preserve the original version and supplier communication history.
53. Cancellation requests are recorded separately from supplier-confirmed cancellation.
54. Supplier cancellation/amendment responses are retained as evidence.
55. A PO is not marked cancelled merely because an internal cancellation request exists.
56. Partial supplier acceptance preserves accepted and outstanding quantities separately.
57. Over-delivery, price differences, unavailable products and delivery delays are escalated for human decision.
58. Failed/retried operations do not create duplicate POs, supplier messages or approvals.
59. Material actions retain actor, timestamp, reason, previous state, new state and supporting evidence.

#### G. Reconciliation and audit
60. Reconcile recommendations against the stock ledger, balance projections, active reservations, warehouse transfers and outstanding POs.
61. Reconcile PO quantities against subsequent goods receipts under the approved DB-018 receipt lifecycle.
62. Supplier acceptance and goods receipt remain separate business events.
63. Discrepancies create durable records and require investigation.
64. Reconciliation does not silently change POs, stock balances or supplier commitments.
65. Historical recommendations, approvals, POs, supplier communications and receipts remain traceable.

#### H. Technical boundaries
66. Recommendation calculation, approval, PO creation and supplier communication are separate operations with explicit state transitions.
67. All operations support durable identities and idempotency under retries and concurrent processing.
68. Concurrent approvals and PO creation cannot result in duplicate supplier commitments.
69. Calculation precision and quantity representation are compatible with verified product units and approved currency-handling rules.
70. Physical schema, database constraints, indexes, transaction isolation, locking, scheduling, API contracts and supplier integration design remain subject to verification against the actual database engine, existing schema and supplier capabilities.
71. Supplier integration is not assumed available or operational until its supported communication method and credentials are verified.

#### Approval boundary
This is a technical-behaviour decision only. It does not authorise automatic PO creation or supplier commitments, automatic supplier acceptance, automatic payments, supplier API integration, database migrations, application implementation, test execution or claims of passing tests. Existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, test execution, independent assurance or professional-gate closure is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — exact approved 71-point wording

Approved by the Business Owner on 23 December 2026. The following is the complete proposal approved, preserved verbatim.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

This proposal connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. Its central rule is that a replenishment recommendation is advisory; it cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

### A. Replenishment calculation inputs

* Every replenishment recommendation must identify the product variant and destination warehouse.

* Calculations must use the approved available-stock definition:

\\text{Available Stock}=\\text{On Hand}-\\text{Reserved}-\\text{Damaged}

* Stock already in transit must not be treated as available physical stock.

* Confirmed outstanding purchase-order quantities and incoming transfers must be recorded separately from available stock.

* The calculation must distinguish confirmed incoming quantities from proposed, unapproved or disputed purchases.

* Replenishment settings must support an explicitly configured minimum stock level, target stock level and safety-stock quantity.

* Supplier lead time must be an explicit input supported by recorded supplier information.

* Missing or unverified lead-time information must be flagged; the system must not invent a value.

* Replenishment calculations must preserve the input values, their sources and the calculation timestamp.

* Each recommendation must identify the calculation rule or configuration version used.

### B. Recommendation calculation and generation

* Recommendations must be generated independently for each applicable variant and warehouse.

* The recommended quantity must account for available stock, target stock, safety stock and confirmed incoming quantities.

* Outstanding purchase-order quantities must not be counted twice.

* Incoming warehouse transfers must not be counted twice.

* Damaged, rejected, disputed and quarantined quantities must not be treated as available stock.

* Recommendations must respect configured minimum order quantities and supplier ordering constraints where verified.

* Pack sizes and ordering multiples must be respected where applicable.

* If required inputs are missing, inconsistent or unverified, the recommendation must be flagged for human review rather than presented as reliable.

* A recommendation must preserve its calculation inputs, resulting quantity, assumptions, exceptions and timestamp.

* Recommendation generation must not create a purchase order or supplier commitment.

### C. Recommendation lifecycle and recalculation

* Every recommendation must have a unique, durable identity.

* Recommendation states must distinguish at least:

* Draft

* Pending owner review

* Approved

* Rejected

* Superseded

* Expired

* Recalculation must create a new recommendation version or record linked to the original; it must not silently overwrite historical recommendations.

* A material change in available stock, incoming quantities, supplier lead time or replenishment settings must trigger recalculation or flag the recommendation as potentially outdated.

* An approved recommendation must not automatically remain valid when its underlying quantities or assumptions materially change.

* An outdated approved recommendation must require renewed Business Owner review before it can be used to create a purchase order.

* Duplicate recommendation generation for the same calculation inputs and applicable calculation period must be detected.

* Repeated requests or retries must not create duplicate recommendations.

* Recommendation history must remain auditable, including superseded and rejected recommendations.

### D. Business Owner approval

* Every purchase-order proposal requires explicit Business Owner approval before purchase-order creation or supplier commitment.

* Approval must identify the exact recommendation version and quantities being approved.

* Approval evidence must record the approving person, decision, timestamp, approved supplier, variants, quantities, costs and currency.

* Approval must also identify the applicable expected delivery details and any exceptions.

* Approval of a replenishment recommendation alone must not be interpreted as supplier acceptance or payment approval.

* Changes to supplier, quantity, cost, currency, destination warehouse or other material purchase terms after approval require renewed approval.

* Staff or automated processes cannot approve their own unauthorised purchase commitments.

* Rejected recommendations must preserve the rejection reason and cannot be converted into purchase orders without a new approval.

### E. Purchase-order creation and supplier communication

* A purchase order may be created only from an explicitly approved recommendation or separately approved purchasing decision.

* Each purchase order must have a unique, durable identity and reference its approval evidence.

* The purchase order must preserve the approved supplier, product variants, quantities, unit costs, currency, destination warehouse and expected delivery details.

* Purchase-order creation must be idempotent; retries must not create duplicate purchase orders.

* Purchase-order creation must not itself imply supplier acceptance.

* Supplier communication must be a separate recorded action.

* Sending a purchase order to a supplier must use the approved purchase-order version and must not silently alter approved terms.

* Supplier submission attempts must have durable identities and retry protection.

* Supplier responses must be recorded separately as accepted, rejected, partially accepted or awaiting response.

* Supplier acceptance must preserve the supplier's response evidence and timestamp.

* Supplier acceptance of different quantities, costs or terms from those approved must require Business Owner review and renewed approval before the revised commitment is accepted.

* A supplier's silence or failure to respond must not be interpreted as acceptance.

* No automated supplier commitment, purchase-order dispatch or payment is authorised by replenishment recommendation generation.

### F. Changes, cancellation and exception handling

* Changes to an approved but unsent purchase order require renewed approval before submission.

* Changes to a purchase order already sent to a supplier must preserve the original version and supplier communication history.

* Cancellation requests must be recorded separately from supplier-confirmed cancellation.

* A supplier's cancellation or amendment response must be retained as evidence.

* A purchase order must not be marked cancelled merely because an internal cancellation request was created.

* Partial supplier acceptance must preserve accepted and outstanding quantities separately.

* Exceptions involving over-delivery, price differences, unavailable products or delivery delays must be escalated for human decision.

* Failed or retried operations must not create duplicate purchase orders, supplier messages or approvals.

* All material actions must retain actor, timestamp, reason, previous state, new state and supporting evidence.

### G. Reconciliation and audit

* Replenishment recommendations must be reconcilable against the stock ledger, balance projections, active reservations, warehouse transfers and outstanding purchase orders.

* Purchase-order quantities must reconcile against subsequent goods receipts under the already approved DB-018 receipt lifecycle.

* Supplier acceptance and goods receipt must remain separate business events.

* Discrepancies must create durable records and require investigation.

* Reconciliation must not silently change purchase orders, stock balances or supplier commitments.

* Historical recommendations, approvals, purchase orders, supplier communications and receipts must remain traceable.

### H. Technical boundaries

* Recommendation calculation, approval, purchase-order creation and supplier communication must be separate operations with explicit state transitions.

* All operations must support durable identities and idempotency under retries and concurrent processing.

* Concurrent approvals and purchase-order creation must not result in duplicate supplier commitments.

* Calculation precision and quantity representation must be compatible with the verified product units and approved currency-handling rules.

* The physical schema, database constraints, indexes, transaction isolation, locking, scheduling, API contracts and supplier integration design remain subject to verification against the actual database engine, existing schema and supplier capabilities.

* Supplier integration must not be assumed available or operational until the supplier's supported communication method and credentials are verified.

### Approval boundary

This decision defines technical behaviour only.

It does not authorise:

* Automatic purchase-order creation or supplier commitments.

* Automatic supplier acceptance.

* Automatic payments.

* Supplier API integration.

* Database migrations or application implementation.

* Test execution or claims of passing tests.

The existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

### DB-018 Technical Decision 6 — supplier and import evidence storage, retention, retrieval and traceability

Approved by the Business Owner on 23 December 2026, all 82 points, as written.

This decision defines how NollyJolly preserves and retrieves evidence supporting supplier verification, purchase orders, dispatches, goods receipts, import/customs processes, supplier claims and landed costs. Evidence must be traceable, protected against silent alteration, and independently retrievable throughout its approved retention period. Recording a document does not establish that its contents are genuine, legally sufficient, or professionally verified.

### A. Evidence identity and classification

1. Every stored evidence item must have a unique, durable identity.
2. Each item must have an explicit evidence category, including supplier identity and verification; supplier quotation and commercial terms; purchase order and supplier acceptance; supplier invoice, credit note or debit note; dispatch, packing list and transport documentation; goods receipt and inspection evidence; freight, insurance and handling charges; customs declarations, assessments, duties and clearance evidence; tax and other government-issued evidence; landed-cost calculation and allocation support; and supplier discrepancy, damage, shortage and credit claims.
3. Evidence must identify its issuing party or source where known.
4. Evidence must record its relevant reference number, issue date and effective date where applicable.
5. The system must distinguish the date a document was issued, the date an event occurred, and the date NollyJolly received or recorded the evidence.
6. Missing, unknown or unverified metadata must remain explicitly identifiable; it must not be invented.
7. Evidence categories and verification states must use controlled values rather than arbitrary free-text classifications.

### B. Evidence provenance and verification

8. Every evidence item must record how it was obtained: supplier submission, staff upload, official portal download, authorised third-party source or another explicitly identified method.
9. The submitting or recording person or system must be identifiable.
10. The evidence record must preserve the original source reference and any available submission or retrieval context.
11. Verification must be a separate recorded action, not an automatic consequence of upload.
12. Verification records must identify the reviewer, timestamp, verification outcome and supporting basis.
13. Verification states must distinguish Pending verification, Verified, Rejected, Expired, Superseded and Unable to verify.
14. A rejected, expired or unverified document must not be presented as verified evidence.
15. Verification of a supplier's identity must not automatically verify every document issued by that supplier.
16. Verification of a document must not be interpreted as confirmation of its legal sufficiency, tax treatment, ownership implications or customs compliance.
17. Where independent confirmation is required, the evidence record must identify the confirming authority or qualified professional and preserve the confirmation received.
18. Corrections to verification decisions must create a further auditable record; previous decisions must remain visible.

### C. Document integrity, versions and preservation

19. The original submitted or retrieved evidence file must be preserved separately from any preview, extracted text, converted copy or annotated working version.
20. Each stored file must have an integrity reference, such as a cryptographic content hash, calculated using a documented method.
21. The integrity reference must support later detection of accidental or unauthorised content changes.
22. Re-uploading identical content must be detectable without silently discarding its separate submission context.
23. A changed document must be stored as a new version or new evidence item linked to the earlier record; it must not silently overwrite the original.
24. Annotations, translations, OCR output, summaries and internal notes must be identifiable as derived material, not original source evidence.
25. Derived material must retain a reference to the exact source evidence version from which it was produced.
26. A failed upload, incomplete transfer or integrity-check failure must not create a record falsely presented as complete evidence.
27. Original evidence and its version history must remain available to authorised reviewers for the applicable retention period.

### D. Business relationship and traceability

28. Supplier verification evidence must link to the exact supplier identity it concerns.
29. Supplier quotations and commercial terms must link to the relevant supplier and, where applicable, supplier-product or variant record.
30. Purchase-order evidence must link to the exact purchase order and version it supports.
31. Supplier acceptance evidence must link to the exact purchase-order version and the supplier response being recorded.
32. Supplier invoices and credit/debit notes must link to the relevant supplier and purchase order or other documented transaction reference.
33. Dispatch and transport evidence must link to the relevant purchase order, shipment or consignment where applicable.
34. Goods-receipt and inspection evidence must link to the relevant receipt, receipt lines, purchase-order lines and warehouse.
35. Customs and import evidence must link to the relevant consignment or import transaction where that relationship is established by supporting documentation.
36. Freight, insurance, customs, tax and other landed-cost evidence must link to the relevant cost record and supporting supplier, invoice, consignment or import reference.
37. Landed-cost allocation evidence must preserve the original cost amount, currency, allocation basis, affected items and resulting allocated amounts.
38. The system must not infer a legal or accounting relationship merely because two documents share a supplier, date, amount or reference-like text.
39. Where a relationship is uncertain or disputed, it must be flagged for human review rather than silently linked.
40. Evidence must be traceable in both directions: from the business transaction to its supporting documents, and from each document to the transactions it supports.

### E. Import, customs and landed-cost safeguards

41. Import-related evidence must distinguish documents that are available, submitted, assessed, paid, released or otherwise confirmed, where the relevant source supports those states.
42. A customs declaration must not be treated as proof of customs payment or final clearance unless the relevant evidence establishes that outcome.
43. A payment receipt must not by itself establish release of goods or completion of all import requirements.
44. Goods receipt must not be interpreted as proof of importer-of-record status, ownership transfer, customs clearance or tax compliance.
45. Landed-cost records must distinguish actual evidenced costs from estimates, quotations, accruals or provisional amounts.
46. Estimated or provisional costs must not be presented as final verified costs.
47. Any subsequent invoice, credit, refund, assessment or adjustment must be recorded as additional evidence and reconciled without erasing the original estimate or recorded amount.
48. The system must preserve the source currency and original amount alongside any separately approved conversion or accounting value.
49. No customs classification, tax rate, duty treatment, importer-of-record status, title-transfer rule or accounting treatment may be inferred by the software without the required professional or authoritative confirmation.
50. Unresolved import, title, customs, permit and accounting questions must remain visible as open dependencies.

### F. Retention, legal holds and disposal

51. Every evidence category must be subject to an explicitly approved retention rule before production implementation.
52. Retention periods must not be invented or assumed from a generic default.
53. Retention rules must identify the applicable record category, triggering event, retention period, responsible authority and approved disposal method.
54. Where legal, tax, accounting, contractual or dispute requirements impose different periods, the applicable rule must be determined by qualified advice and documented approval.
55. A legal hold, audit hold, investigation or active dispute must suspend routine disposal of affected evidence.
56. The hold record must identify its authority, scope, start date, reason and release decision.
57. Releasing a hold must itself be an auditable authorised action.
58. Expiry of a routine retention period must not automatically delete evidence subject to a hold or unresolved dispute.
59. Approved disposal must preserve a minimal audit record of the evidence identity, category, disposal authority, decision, timestamp and outcome, subject to applicable law.
60. Backup copies and replicated storage must be included in the approved retention and disposal design; deletion from the primary interface alone must not be represented as complete disposal.

### G. Retrieval, access and disclosure

61. Evidence must be retrievable by its durable identity and through authorised business relationships, including supplier, purchase order, receipt, consignment, invoice and landed-cost record.
62. Retrieval must expose the original evidence separately from derived previews, OCR output, translations and annotations.
63. Users must be able to identify the evidence verification state, version, provenance and relevant linked business records.
64. Access must follow the approved least-privilege and scope rules; supplier, financial, personal and import documents must not become generally accessible merely because they are linked to a business record.
65. Viewing, downloading, exporting, replacing, annotating, verifying and disposing of evidence must be distinguishable auditable actions.
66. External disclosure or sharing must require an authorised purpose and permission; a document's internal availability must not imply permission to send it externally.
67. Exported evidence must retain sufficient identifying metadata and relationship references to preserve its provenance.
68. Retrieval failure, missing files, unavailable storage or broken references must be flagged as evidence exceptions; the system must not display a missing document as if it were available.

### H. Audit, reconciliation and operational safeguards

69. Material evidence actions must record actor or system identity, action, timestamp, evidence identity/version, reason and outcome.
70. Evidence records must be reconcilable against the related suppliers, purchase orders, supplier communications, receipts, consignments and landed-cost records.
71. Missing mandatory evidence, duplicate references, inconsistent amounts, expired supplier documents and broken transaction links must produce reviewable exceptions.
72. Evidence reconciliation must not silently change supplier commitments, purchase orders, receipt quantities, inventory balances or accounting values.
73. Concurrent uploads, verification decisions and version changes must not cause evidence to be overwritten or falsely marked verified.
74. Retry handling must not create duplicate business events or lose the distinction between separate submissions of the same file.
75. Storage backup, restoration and integrity checking must be included in the future operational design and verified before production use.
76. Access-control and storage security must receive the required independent qualified review; this decision does not establish that current access controls are secure.

### I. Technical boundaries

77. Evidence metadata, original file storage, derived material, verification decisions, business links, retention rules and audit events must remain logically distinguishable.
78. Every file and metadata relationship must use durable references that can be checked for integrity and existence.
79. File storage and metadata updates must have defined failure and retry behaviour so incomplete uploads cannot be mistaken for completed evidence.
80. The exact database entities, keys, constraints, indexes, object-storage structure, encryption and key-management design, access policies, backup configuration, retention automation and API contracts remain subject to verification against the actual database, storage provider and security architecture.
81. The design must account for storage-provider outages, unavailable source portals, failed retrieval, corrupted files and restoration from backup.
82. No supplier, customs, tax, freight or government portal integration is assumed to exist until its official capabilities, access method, credentials and permitted use are verified.

### Approval boundary

This decision defines technical behaviour only. It does not authorise a particular evidence-storage provider or production storage configuration; any database schema, migration, application implementation or automated retention/deletion job; supplier, customs, tax, freight or government portal integration; a specific legal retention period or disposal schedule; a legal conclusion on importer-of-record, ownership/title transfer, customs clearance, permits or tax treatment; an accounting conclusion on invoice sufficiency, landed-cost allocation, tax recognition or cost treatment; changes to security/RLS policies or claims of independent security assurance; test execution or claims of passing tests.

Existing Nepal legal, accounting, supplier-verification, import/title/customs and independent-assurance dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, retention automation, test execution or assurance is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

## DB-018 remaining-items closure review and superseding status clarification — 23 December 2026

The Business Owner approved this closure classification on 23 December 2026. DB-018 owner-policy reconciliation is complete for the six approved policy/technical decisions TD1–TD6. This is not a declaration that DB-018 physical technical design, implementation, testing, professional advice or independent assurance is complete.

### 1. Owner-policy disposition

The following subjects are resolved at owner-policy level: (a) append-only stock ledger, balance projection and stocktake reconciliation; (b) low-stock alert crossing, event identity, deduplication and re-arm policy; (c) goods receipt lifecycle, quantity classification and accepted-only idempotent stock posting; (d) reservations, consumption, expiry and warehouse transfers; (e) replenishment recommendations, explicit purchase-order approval and supplier communication; and (f) supplier/import evidence identity, provenance, integrity, versioning, business traceability, retention controls, retrieval and audit behaviour.

No additional owner-policy decision is currently identified as necessary to define the approved DB-018 behaviour. These decisions do not approve a physical schema, storage provider, application implementation, integration, test execution or production deployment.

### 2. Remaining technical specifications and classifications

The following items remain open or blocked and must not be represented as implemented or verified:

- DB18-T01 — verify the actual database engine, existing schema, primary-key types and compatibility. **Blocked — source verification.**
- DB18-T02 — specify durable movement identity, source references, constraints and indexes. **Open — technical design.**
- DB18-T03 — specify balance rebuild and ledger reconciliation algorithm. **Open — technical design.**
- DB18-T04 — specify stocktake cut-off, concurrent movements and recount handling. **Open — technical design.**
- DB18-T05 — specify discrepancy workflow, adjustment evidence, transaction boundaries and idempotency. **Open — technical design.**
- DB18-T06 — specify reservation concurrency, expiry scheduling and overselling prevention. **Open — technical design.**
- DB18-T07 — specify transfer dispatch, in-transit state and partial receipt mechanics. **Open — technical design.**
- DB18-T08 — specify alert event persistence, threshold versions, re-arm state, delivery retries and concurrency. **Open — technical design.**
- DB18-T09 — specify receipt-state enforcement and atomic accepted-stock posting. **Open — technical design.**
- DB18-T10 — specify replenishment calculation execution, stale recommendation handling and scheduling. **Open — technical design.**
- DB18-T11 — specify purchase-order creation, supplier communication and response reconciliation. **Open — technical design.**
- DB18-T12 — specify evidence metadata, original-file storage, integrity checking, versioning and retrieval contracts. **Open — technical design.**
- DB18-T13 — determine approved retention, legal holds, disposal and backup/restore requirements. **Blocked — professional and infrastructure decisions.**
- DB18-T14 — complete API request/response contracts and error handling across DB-018. **Open — technical design.**
- DB18-T15 — determine transaction isolation, locking, retries and concurrency strategy against the actual database. **Blocked — actual database verification.**

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

- F-12 remains open. Required permission bundles, grants, scopes, thresholds, delegation and audit evidence must be completed, followed by independent qualified security/access-control review. No RLS/security review is claimed.
- F-20 remains open. Complete requirement-to-document-to-test reconciliation and supporting verification evidence are still required.
- LTI-001 and LTI-004 remain open pending the required written Nepal legal/accounting advice.
- LTI-005 remains open pending supplier/freight-chain verification and qualified Nepal advice on importer-of-record, title, customs and applicable permits.
- Accounting treatment remains open pending accountant advice on invoices, tax, landed costs and accounting treatment.
- Evidence retention remains open pending approved category-specific retention and disposal rules informed by qualified advice.
- Storage/access assurance remains open pending verified architecture and independent qualified review.
- COD remains deferred pending the required written Nepal legal and accounting advice. No COD workflow or integration is authorised.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

1. **Test inventory count.** The canonical traceability table contains 135 unique test-row definitions (135 table rows; no duplicate IDs). Earlier references to 130 are historical snapshots and are superseded for the current count. All 135 remain planned or blocked; none is recorded as executed or passed. NJ-BIZ-005-03 remains in force.
2. **DB-011 category depth precedence.** The controlling owner-approved limit is a maximum of three hierarchy levels, counting the top-level category as level 1. This supersedes the earlier configurable-depth/no-numeric-maximum wording. NJ-CAT-011-03's numeric-depth blocker is resolved; its remaining URL/SEO technical details remain open. NJ-CAT-011-04 and NJ-CAT-011-05 are retained as historical draft cases, not active acceptance criteria: their configurable-depth and depth-reduction expectations are superseded. Future coverage must verify the fixed three-level limit and safe rejection beyond it; no runtime-configurable depth is approved.
3. **DB-018 alert test precedence.** TD1 and TD2 approve the alert crossing, durable event identity, deduplication, threshold-version and re-arm behaviour. NJ-INV-018-05 and NJ-INV-018-07 are no longer blocked pending owner-policy approval. They remain planned/unexecuted and blocked only by applicable technical prerequisites, including DB18-T02, DB18-T08 and DB18-T15 and the separately authorised implementation/test environment. The older NJ-INV-018-07 phrase “reset approval” is superseded by the approved persisted re-arm policy; it must not be treated as an outstanding owner decision.
4. **DB-017 stale campaign test drafts.** NJ-PRI-017-01 through NJ-PRI-017-05 remain preserved historical draft rows, not launch acceptance criteria. Their sequential discounts, stacking, multiple-campaign ordering and exception assumptions are superseded by the approved exclusive-campaign policy. Use the replacement coverage mapped in the DB-017 remaining-items closure review; do not execute the historical expectations as current acceptance criteria.
5. **Current readiness boundary.** DB-010 through DB-018 owner-policy reconciliation is recorded only to the extent explicitly approved in their respective reviews. This does not close physical schema/API/concurrency specifications, actual database source verification, implementation, testing, F-12, F-20, LTI-001, LTI-004, LTI-005, professional advice or independent assurance. DB-018 remains owner-policy reconciliation complete, not fully closed or production-ready.
6. **Change boundary.** This clarification is documentation-only and append-only. It authorises no code, schema change, migration, integration, test execution, security/RLS change, professional-gate closure or PR merge. PR #132 remains open and unmerged; mergeability is not merge authorisation.
