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

A quote is not a stock reservation or price guarantee unless the workflow explicitly records those protections. The order-creation endpoint is the authoritative checkout transaction.

## 7. Customer order and service endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| GET /api/account/orders | Customer | List own orders | Customer ownership; pagination |
| GET /api/orders/{orderNumber} | Customer/guest | Read one order | Own order or valid guest capability |
| POST /api/orders/{id}/cancel-requests | Customer/guest | Request cancellation | Recheck order state and category policy; create order_change_request |
| POST /api/orders/{id}/change-requests | Customer/guest | Request an eligible address/contact/quantity change | Strict allow-list; validate dispatch state, price/stock effects and customer consent; staff review when needed |
| POST /api/orders/{id}/address-change-requests | Customer/guest | Request address change | Revalidate dispatch state and serviceability |
| POST /api/orders/{id}/returns | Customer/guest | Request return/exchange | Policy/legal rules, evidence and eligible quantity |
| GET /api/account/returns | Customer | List own cases | Ownership |
| POST /api/support/cases | Customer/guest | Create complaint/support case | Minimise data; link eligible order |
| POST /api/products/{id}/questions | Customer/guest | Submit product question | Moderation and anti-spam |

Customer requests create workflow records; they do not automatically guarantee cancellation, refund, exchange or legal outcome.

## 8. Payment and provider endpoints

| Method and route | Actor | Purpose | Key rules |
|---|---|---|---|
| POST /api/payments/{provider}/initiate | Customer/guest | Start provider payment | Server derives amount/order; provider credentials server-only |
| POST /api/webhooks/payments/{provider} | Provider | Receive payment event | Signature verification, durable inbox, dedupe, idempotent state transition |
| GET /api/orders/{id}/payment-status | Customer/guest | Read safe payment state | Own order/capability; never reveal secret payload |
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
