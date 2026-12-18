# NollyJolly — API Contracts and Server Boundaries

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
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
| GET /api/catalog/search | Public | Keyword/semantic search | Published catalogue only; safe query limits and deterministic fallback |

Product API responses must distinguish missing/untranslated content from fallback language and must not invent product specifications.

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
| POST /api/admin/refunds/{id}/approve | Authorised staff/owner | Approve refund | Permission, approval threshold, step-up auth, separation of duties |
| POST /api/admin/refunds/{id}/execute | Authorised workflow | Submit approved refund | Recheck approval/state; idempotency; provider reconciliation |

Provider-specific callback schemas and signature algorithms are intentionally not invented. They must be documented from current official eSewa/Khalti/bank documentation after merchant eligibility and API version are confirmed.

## 9. Admin endpoints

Admin routes are protected by server-side permission checks and audit events.

| Method and route | Permission examples | Purpose |
|---|---|---|
| GET/POST /api/admin/products | catalog.product.view/create | Product management |
| PATCH /api/admin/products/{id} | catalog.product.edit | Edit product |
| POST /api/admin/products/{id}/publish | catalog.product.publish | Publish approved content |
| GET/POST /api/admin/categories | catalog.category.view/manage | Category management |
| GET /api/admin/orders | orders.order.view | Order queue |
| POST /api/admin/orders/{id}/actions | orders.order.process | Validated state transition |
| GET/POST /api/admin/inventory/adjustments | inventory.stock.view/adjust.request | Stock adjustment request and approval |
| GET/POST /api/admin/purchase-orders | procurement.po.view/create | Purchase order preparation |
| POST /api/admin/purchase-orders/{id}/approve | procurement.po.approve | Supplier commitment approval |
| GET /api/admin/returns | returns.case.view | Return queue |
| POST /api/admin/returns/{id}/decisions | returns.case.review | Policy-based case decision |
| GET /api/admin/reconciliation | finance.reconciliation.view | Payment/COD reconciliation |
| POST /api/admin/reconciliation/{id}/resolve | finance.reconciliation.resolve | Audited discrepancy resolution |
| GET/POST /api/admin/staff/permissions | staff.permission.view/manage | Staff access governance |
| GET /api/admin/audit-events | security.audit.view | Restricted audit review |

Route names are proposed logical contracts; exact path conventions can be adjusted once the developer route structure is designed, without changing the underlying permission and behaviour requirements.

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

- Final route names and versioning strategy.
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
