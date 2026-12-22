# NollyJolly — Integrations, Storage, Migrations and Testing

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; provider, plan and implementation-specific verification remain future gates  
**Scope:** Operational backend design; documentation only

> No provider account, storage bucket, migration, database, scheduled job or integration is being created by this document.

## 1. External integration inventory

| Integration | Initial purpose | Trust boundary | Fallback |
|---|---|---|---|
| Supabase Auth | Customer/staff identity and sessions | Identity provider; validate tokens and current permissions | Controlled recovery; do not invent local password store |
| Supabase PostgreSQL | Transactional database | Authoritative structured data | Verified backup/restore and documented degraded mode |
| Cloudflare R2 | Product media and selected private documents | Object storage; signed/scoped access | Retry, queue and restore from independent backup |
| eSewa | Digital payment and provider QR when merchant-approved | Verify official merchant, QR, callback and provider status | COD or another approved method; never infer payment from QR display alone |
| Khalti | Digital payment and provider QR when merchant-approved | Verify official merchant, QR, callback and provider status | COD or another approved method; never infer payment from QR display alone |
| IME Pay | Digital payment and provider QR when merchant-approved | Verify official merchant, QR, callback and provider status | COD or another approved method; never infer payment from QR display alone |
| ConnectIPS | Digital payment and provider QR when merchant-approved | Verify official merchant, QR, callback and provider status | COD or another approved method; never infer payment from QR display alone |
| Bank transfer / bank QR | Bank transfer and QR payment where the selected bank supports and approves it | Verify business account ownership, QR capability and independent bank/statement evidence | Keep pending until independently verified |
| COD / courier | Cash on delivery; QR-at-delivery is not assumed and requires owner/courier confirmation | Verify authorised courier collection and preserve order-level evidence | Approved manual reconciliation; never treat delivery status alone as collection proof |
| Courier provider(s) | Delivery, tracking and COD remittance | Provider events are external claims | Manual dispatch/tracking and reconciliation |
| SMS/email/WhatsApp | OTP and customer/staff messages | Provider delivery is not guaranteed | Approved channel fallback; never spam |
| Analytics/search/AI providers | Measurement, discovery and assistance | Data disclosure and provider output are untrusted | First-party/basic search and human operation |

Before any provider integration, verify official API documentation, regional/merchant eligibility, supported QR flow, event types, fees, data location, retention, security terms, limits, webhook signing, retry behaviour and exit/fallback plan. No provider-specific method or endpoint may be invented. QR support is an approved requirement for all six payment methods, but no provider/bank QR capability is considered verified until documented and tested in an authorised sandbox or equivalent controlled process.

## 2. Webhook intake and event processing

Use a durable inbox pattern:
1. Accept HTTPS request on a provider-specific endpoint.
2. Preserve the raw bytes only as long as required for signature verification/evidence.
3. Verify signature, timestamp/replay protections and provider account identity.
4. Validate event schema, reference, amount, currency and expected merchant.
5. Insert into webhook_inbox with a unique provider/event key.
6. Return the provider-required acknowledgement only after durable receipt.
7. Process asynchronously with idempotent business transitions.
8. Record success, duplicate, rejection or manual-review status.
9. Reconcile uncertain provider outcomes through an authoritative provider query/report.

A valid signature does not prove that an event belongs to the expected order. Amount, currency, merchant and reference must also match.

## 3. Transactional outbox and jobs

- The business transaction writes its outbox event in the same database commit as the state change.
- A worker claims jobs safely, with lease/lock expiry and bounded concurrency.
- Each external action has a stable idempotency key where supported.
- Retries use bounded exponential backoff and jitter.
- Permanent or repeated failures enter a dead-letter/manual-review queue with evidence.
- Workers revalidate current state and permission before consequential actions.
- AI may prioritise/explain jobs but cannot bypass job permissions or approvals.
- Jobs have owner, purpose, schedule, timeout, retry policy, maximum attempts, alert threshold and cancellation behaviour.
- A worker outage must not lose accepted orders or payment events.

Do not send external notifications or payment actions inside a long-running database transaction.

## 4. Object storage design

Use separate logical buckets or equivalent access boundaries:
- nj-product-public: approved published product images and public assets; read via CDN; writes restricted to authorised upload/publish workflow.
- nj-upload-quarantine: new uploads before validation/moderation; private; short retention.
- nj-customer-private: customer-submitted evidence and support attachments; private, per-record authorization.
- nj-business-private: supplier documents, invoices, contracts, internal business documents; private staff permission.
- nj-generated-private: generated invoices/reports/exports; private and time-limited access.

Final bucket names are proposals and must be checked against provider naming rules before configuration.

Object keys are opaque identifiers, not customer names, phone numbers or sequential order numbers. Store metadata/reference in the database; never trust a client-supplied object key. Validate MIME type by content, size, file signature, image dimensions and safe metadata. Scan for malware where practical. Strip unnecessary EXIF/location metadata from public images.

Signed upload/download URLs must be short-lived, scoped to one object/action and issued only after server authorization. Public product objects become readable only after content approval. Customer evidence and business documents are never public. Deletion must respect record references, retention and legal holds.

## 5. Migration and schema release strategy

- All schema changes are reviewed, numbered migrations committed to Git.
- Never edit an applied migration; create a forward migration.
- Migration naming must be generated using the current Supabase CLI command and verified against the installed CLI version when implementation begins.
- Every migration has purpose, dependencies, expected lock/downtime, data migration plan, rollback/forward-fix plan, verification query and owner.
- Prefer expand-and-contract: add compatible structure, deploy compatible code, backfill safely, switch reads/writes, verify, then remove obsolete structures in a later release.
- Destructive changes require explicit approval, backup verification and a tested recovery path.
- Apply to non-production first; test fresh install and upgrade from prior schema.
- Production migration requires a separate release approval and monitored execution.
- Seed files contain only synthetic reference/test data. Never seed real customers, credentials or production payment data.
- Keep provider secrets outside migrations and source control.

## 6. Backup and restore design

- Daily encrypted database backup target with independent storage.
- PITR only if the selected Supabase plan/configuration supports it and actual retention/cost are verified.
- Product media, private evidence, documents and essential configuration need separate backup coverage.
- Initial retention target is 30 days, subject to legal and cost review.
- Restore tests must use an isolated environment and verify relational integrity, order/payment/stock reconciliation and object references.
- Recovery must not replay external effects automatically. Reconcile payment/courier/provider state before resuming jobs.
- RPO of one hour is conditional on verified PITR/frequency; otherwise publish the actual achievable data-loss window.
- RTO of eight hours is an engineering target, not a guarantee.

## 7. Observability and operational evidence

Use structured logs with request/correlation ID, actor type/ID, module, action, result, latency and safe error code. Never log passwords, OTPs, tokens, provider secrets, full payment payloads or unnecessary personal data.

Monitor:
- application/database availability and latency;
- failed authentication and suspicious access;
- RLS/authorization denials and privilege changes;
- payment webhook receipt/processing and reconciliation lag;
- order creation/checkout failure;
- stock reservation expiry and ledger/balance mismatch;
- courier tracking and COD reconciliation;
- notification queue age and provider failures;
- background job retries/dead letters;
- backup completion and restore-test results;
- storage growth, bandwidth and provider cost.

Alerts must be actionable, deduplicated and routed to a responsible human. Keep operational metrics distinct from accounting truth.

## 8. Testing strategy

### 8.1 Database tests
- constraints, foreign keys, unique keys, check constraints and transaction rollback;
- concurrent stock reservation and last-unit purchase;
- order total and currency reconciliation;
- idempotency and duplicate event handling;
- append-only ledger and audit restrictions;
- migration fresh install and upgrade path;
- backup restore and post-restore reconciliation.

### 8.2 Authorization tests
- anonymous versus customer versus staff versus owner;
- customer-to-customer isolation;
- guest token scope, expiry, replay and revocation;
- staff permission and warehouse/location scope;
- expired/revoked role and temporary override;
- direct API and direct Data API access;
- storage object access;
- export approval and audit;
- AI/service identities cannot elevate or self-approve.

### 8.3 Workflow/integration tests
- payment success/failure/timeout/duplicate/out-of-order callbacks;
- amount/currency/merchant mismatch;
- provider outage and reconciliation;
- COD delivery/remittance discrepancy;
- courier duplicate tracking events;
- partial shipment and partial return;
- notification outage, deduplication and language preference;
- reservation expiry race;
- supplier partial receipt, damage and landed-cost allocation;
- customer cancellation race and refund approval separation.

### 8.4 Application/API tests
- request schema validation and error envelope;
- pagination and rate limits;
- server-side recalculation of price, tax, delivery and stock;
- idempotency key reuse with matching/mismatching payload;
- accessibility and multilingual response/content checks;
- load tests against realistic catalogue/order patterns;
- low-end Android and slow-network journey tests.

### 8.5 Release gates
A feature is not complete until:
- its requirement IDs map to stable planned test IDs in the [Requirement-to-Test Traceability Register](../testing/REQUIREMENT_TEST_TRACEABILITY.md), with preconditions, expected outcomes, accountable roles and evidence types;
- requirements and acceptance criteria are linked;
- migration and API contracts are reviewed;
- positive and negative tests pass;
- security/privacy and performance impacts are reviewed;
- observability and rollback/recovery are ready;
- documentation is updated;
- required human approval is recorded.

## 9. Documentation-only boundary

This specification does not authorise:
- creating a Supabase project or database object;
- running SQL or migrations;
- creating R2 buckets or uploading business data;
- configuring payment/courier/messaging providers;
- creating background workers or scheduled jobs;
- writing application or API code;
- provisioning a VPS or changing DNS.

All implementation remains blocked until the full documentation programme, including Phase 3 and cross-document review, is approved.


## 10. Reconciled Phase 3 integrity and security acceptance tests

The following tests are mandatory before any production migration/release. They are specifications only and have not been run because no database or application implementation exists.

### 10.1 Schema and actor integrity
- Verify all 99 launch-support table definitions, primary keys, foreign keys, unique/check constraints and nullability against the approved data dictionary.
- Verify event actor XOR rules: exactly one of actor_profile_id or actor_service_principal_id is set; actor_type matches the referenced principal category; inactive/revoked service principals cannot write events.
- Verify approval requester/decision fields always reference real profiles; AI/worker cannot approve, self-approve or impersonate an owner/staff user.
- Verify every foreign-key referencing column has a supporting index or a documented evidence-based exception.

### 10.2 Checkout, stock and idempotency
- Quote ID equals checkout_sessions.id; quote creation does not alter inventory_balances or create stock_reservations.
- Quote snapshot and expiry are persisted; order placement revalidates price, stock, tax, delivery, promotion and preorder terms.
- Concurrent last-unit checkouts cannot oversell; order, order-owned reservation, reservation items, reserved balance, version increment, payment/COD record and idempotency outcome commit atomically.
- Same idempotency key and request hash returns the original outcome; same key with different request hash returns 409.
- Reservation release/expiry/consume changes reserved projection exactly once; physical dispatch changes on_hand and reserved in one transaction and writes one movement.
- Reconciliation detects any mismatch between active reservation items and inventory_balances.reserved without rewriting ledger history.

### 10.3 Payment, webhook and COD
- Duplicate provider delivery creates one webhook_inbox receipt; a normalised payment event links to that receipt and is created at most once.
- Non-payment webhook types do not create payment_events.
- Signature-valid but wrong merchant/order/amount/currency/reference events are rejected or held for review.
- Out-of-order/contradictory callbacks cannot reverse a terminal successful attempt or duplicate a payment transition.
- COD expected, collected, remitted and received amounts remain separately evidenced; delivery alone never sets received/paid.
- A COD variance cannot be reconciled without reason, independent evidence and Business Owner-authorised financial resolution.

### 10.4 Workflow state and projection parity
- A repository-level specification check compares every canonical state inventory with its data-dictionary CHECK definition and API projection allow-list.
- The payment projection values match exactly across Commerce Workflows, orders.payment_status and API contracts; both COD intermediate states are present and separately defined.
- Return-request state values match exactly across the workflow inventory, transition table and return_requests.status definition, including cancelled.
- Shipment state values match exactly across the transition table and shipments.shipment_status definition, including dispatch_failed and under_review with defined exits.
- For each state machine, tests cover all allowed transitions, all forbidden transitions, terminal-state immutability, duplicate/out-of-order events and concurrent transition attempts.
- COD customer payment projection and courier settlement status are asserted as separate concepts; LTI-001 remains an explicit implementation gate until evidence and owner approval.

### 10.5 Procurement and fulfilment
- Goods-receipt line quantities never exceed received; final inspection requires accepted + damaged + rejected = received.
- Only accepted quantities create sellable stock; damaged/rejected units never increase sellable on-hand.
- Cumulative receipt quantities cannot exceed PO quantities without an approved exception.
- Shipment quantities summed across shipments cannot exceed each order-item quantity.
- Partial shipment, failed delivery, returned-to-sender and partial receipt transitions preserve order/stock/payment histories.

### 10.6 Authorization and public projection
- Direct anon/authenticated Data API requests to every route-only table fail.
- Public projections expose only explicitly granted columns and published rows; tests attempt to read hidden supplier, internal cost, approval, exact stock, raw provider, private contact and risk fields.
- security_invoker views work only with the required whitelisted underlying column privileges and retain base-table RLS.
- Customer A cannot read or mutate Customer B's records; guest capabilities are order-bound, purpose-bound, expiring and revocable.
- Staff access is constrained by current permission and warehouse/case scope; revoked staff and expired overrides lose access promptly.
- Worker/provider/AI service principals cannot query outside their approved scope, self-elevate or approve protected actions.

### 10.7 Money, API and recovery
- NPR/INR/USD currency precision, rounding and FX evidence tests reconcile line, order, refund and landed-cost totals exactly.
- Customer-facing order endpoints accept orderNumber only; internal UUIDs are not treated as equivalent identifiers.
- All customer change types use the single change-request endpoint and do not execute merely because a request was submitted.
- Fresh database creation, upgrade from previous schema, forward-fix, backup restore and post-restore order/payment/stock/object reconciliation all pass in isolated non-production.
- Restored jobs and outbox events are reconciled with external providers before dispatch; recovery never blindly repeats a payment, refund, message or courier booking.


## 11. Future marketplace-seller provider and settlement acceptance gates (LTI-007; disabled at launch)

These are future acceptance requirements only. No marketplace-seller provider integration, endpoint, table, settlement job or live test is authorised at launch. The tests cannot be finalised or executed until the legal classification, provider/bank permissions, six commercial decisions and separate future-state design are approved.

Before any future activation, the evidence and test pack must cover:
- Written provider/bank approval for the exact merchant model, customer collection, custody, refunds, chargebacks, reserve/hold handling, reconciliation and marketplace-seller payout flow. Do not infer multi-seller permission from single-vendor merchant approval.
- Seller identity/business/PAN/VAT and authorised-representative verification; expired, rejected, incomplete or mismatched evidence blocks onboarding and listing.
- Marketplace-seller product and price proposals remain unpublished and unpurchasable until Business Owner approval; untrusted seller-submitted text/files cannot grant permissions or alter policy.
- Customer checkout and collection occur through NollyJolly's expressly authorised checkout. Direct seller-to-customer payment is not the approved intended flow.
- Separate, immutable accounting lineage for customer order payment, marketplace-seller payable, commission, discount funding, refunds, chargebacks, reserves/holds, adjustments and net payout. No amount or calculation is assumed until the Business Owner approves the six open decisions and the accountant/provider validates the model.
- Payout can only target the verified marketplace-seller bank account and only after the approved fulfilment, delivery, return/refund, dispute and reconciliation conditions. Bank-detail changes require independent verification and explicit owner approval.
- Duplicate, delayed, out-of-order, contradictory and replayed provider events remain idempotent and cannot duplicate charges, refunds or payouts. Exceptions remain visible and auditable.
- Customer, marketplace seller, Business Owner, Developer / Technical Lead, worker and provider identities have isolated permissions; no seller can access another seller's data, private customer records, provider credentials or internal financial controls.
- End-to-end evidence includes sandbox results, reconciliation reports, exception handling, immutable audit events, privacy/retention checks, recovery behaviour and Business Owner acceptance.

No test may be marked passed based only on a design statement or provider marketing material. Retain exact provider documentation, written approval, sandbox evidence, test version, results and reviewer. LTI-007 remains open until every legal/provider/accounting gate and explicit activation approval is evidenced.
