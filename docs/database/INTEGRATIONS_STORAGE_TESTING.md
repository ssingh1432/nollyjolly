# NollyJolly — Integrations, Storage, Migrations and Testing

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
**Scope:** Operational backend design; documentation only

> No provider account, storage bucket, migration, database, scheduled job or integration is being created by this document.

## 1. External integration inventory

| Integration | Initial purpose | Trust boundary | Fallback |
|---|---|---|---|
| Supabase Auth | Customer/staff identity and sessions | Identity provider; validate tokens and current permissions | Controlled recovery; do not invent local password store |
| Supabase PostgreSQL | Transactional database | Authoritative structured data | Verified backup/restore and documented degraded mode |
| Cloudflare R2 | Product media and selected private documents | Object storage; signed/scoped access | Retry, queue and restore from independent backup |
| eSewa/Khalti | Digital payments when merchant-approved | Verify official callback and provider status | COD/manual reconciliation where lawful and approved |
| Bank transfer | Alternative settlement if business account and process approved | Manual/statement verification | Mark pending until independently verified |
| Courier provider(s) | Delivery, tracking and COD remittance | Provider events are external claims | Manual dispatch/tracking and reconciliation |
| SMS/email/WhatsApp | OTP and customer/staff messages | Provider delivery is not guaranteed | Approved channel fallback; never spam |
| Analytics/search/AI providers | Measurement, discovery and assistance | Data disclosure and provider output are untrusted | First-party/basic search and human operation |

Before any provider integration, verify official API documentation, regional/merchant eligibility, supported event types, fees, data location, retention, security terms, limits, webhook signing, retry behaviour and exit/fallback plan. No provider-specific method or endpoint may be invented.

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
