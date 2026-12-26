# NollyJolly Test Strategy and Quality Plan

**Status:** Test design only. No application exists and no tests have been executed. Requirement-level test IDs and planned acceptance cases are indexed in the [Requirement-to-Test Traceability Register](REQUIREMENT_TEST_TRACEABILITY.md); IDs are not evidence of execution or pass status.  
**Approved baseline:** Next.js/React/TypeScript modular monolith; Vitest and Playwright are the planned test tools.  
**Release authority:** Business Owner accepts business behaviour and gives final go-live approval.

## 1. Quality objectives

Demonstrate that NollyJolly is:
- Correct for orders, pricing, stock, payment, COD, refunds and accounting evidence.
- Secure across customer, staff, admin, worker, storage and integration boundaries.
- Usable on mobile devices and slower/unreliable connections.
- Understandable in Nepali, English and Hindi.
- Accessible, with WCAG 2.2 AA as the target.
- Recoverable through tested backup/restore and rollback procedures.
- Operationally manageable by a non-technical business operator.

A green CI run is not legal approval, business acceptance or launch authorisation.

## 2. Test environments and data

- Keep local/development, staging and production isolated.
- Use separate provider sandbox credentials and test payment/courier accounts.
- Use synthetic customer, address, payment and staff data.
- Never copy live customer data into development or test environments.
- Prevent test environments from sending real customer messages, triggering real refunds, charging real payment instruments or creating live courier bookings.
- Test database migrations against disposable test databases and a staging-like environment before any production migration is considered.
- Document environment configuration and test provider limitations.

## 3. Test levels

| Level | Purpose | Planned method |
|---|---|---|
| Static checks | Type safety, formatting, lint and unsafe patterns | TypeScript strict mode, ESLint and CI checks |
| Unit | Domain rules and deterministic calculations | Vitest |
| Database | Constraints, transactions, RLS, grants and migration behaviour | Isolated PostgreSQL/Supabase test project; negative access tests |
| Integration | App modules and provider adapters | Test doubles and provider sandboxes |
| API contract | Request/response schema, permissions and error contracts | Contract tests aligned to API contracts/OpenAPI |
| End-to-end | Real customer/staff workflows through UI | Playwright |
| Security | Authentication, authorization, abuse, injection, secrets and storage | Automated negative tests plus focused manual review |
| Performance | Core Web Vitals, API latency, concurrency and low-bandwidth behaviour | Repeatable staging tests |
| Accessibility | Keyboard, screen reader, contrast, focus and responsive reflow | Automated scans plus manual assistive-technology checks |
| Compatibility | Supported browsers/devices/platform behaviour | Browser/device matrix |
| Recovery | Backup, restore, rollback and reconciliation | Isolated recovery exercise |
| User acceptance | Business usability and operational correctness | Business Owner and operator scenario walkthrough |

## 4. Critical commerce test scenarios

### Catalogue and pricing
- Product and variant visibility follows publish/availability state.
- Required product origin, manufacturer, safety, warranty and return disclosures appear.
- Price, discount, tax and delivery values are calculated server-side.
- Coupon limits, expiry, stacking and eligibility cannot be bypassed.
- Price history is retained; confirmed order snapshots are immutable.
- AI recommendations cannot publish protected price or promotion changes without approval.

### Cart and checkout
- Guest and registered checkout.
- Customer language preference persists and takes priority over browser detection.
- Cart version conflicts are handled without losing customer changes.
- Stale quote is recalculated before order placement.
- Concurrent checkout cannot oversell stock.
- Idempotent retry cannot create duplicate orders, reservations or payments.
- Order creation records price snapshots, inventory reservation, payment/COD state, events and audit evidence atomically.

### Payments and refunds
- Valid, invalid, duplicate, delayed and out-of-order webhook events.
- Browser return/redirect without verified provider payment does not mark order paid.
- Provider outage does not create false success.
- Refund requires correct permission and approval.
- Duplicate refund request cannot double-refund.
- Payment settlement and order state are reconciled from verified facts.

### Inventory, procurement and fulfilment
- Partial receipt and accepted/damaged/rejected quantity accounting.
- Only accepted receipt quantity becomes sellable stock.
- Stock reservation, consumption, release and expiry update balances correctly.
- Inventory ledger and balance projection reconcile.
- Shipment quantities cannot exceed order quantity.
- Partial fulfilment, failed delivery, return-to-stock and preorder transitions.
- Supplier/importer and landed-cost evidence links to correct purchase records.

### COD and finance
- Expected, courier-collected, courier-remitted and business-received amounts remain distinct.
- Missing evidence or mismatch raises an exception.
- Tracking status cannot be treated as proof of remittance.
- Reconciliation corrections preserve original values and audit history.
- Invoice/receipt is issued according to the approved Nepal tax/legal design.

### State vocabulary, projections and transitions
- Assert the order-level payment allow-list is identical in Commerce Workflows, the orders.payment_status CHECK definition and API response contract, including both `collected_pending_remittance` and `remitted_pending_receipt`.
- Assert the return-request state inventory and transition table match exactly, including the terminal `cancelled` state and its pre-collection restriction.
- Assert the shipment state inventory and transition table match exactly, including `dispatch_failed` and `under_review`, their allowed exits and terminal states.
- Exercise every allowed and forbidden edge for order, payment attempt, refund, return, purchase order, shipment, stock reservation, COD settlement and goods receipt state machines.
- Verify every transition is atomic, concurrency-safe, idempotent where retried and creates the required immutable event/audit evidence.
- Verify server projections cannot be directly written by customers or ordinary staff and raw provider statuses never leak into internal/public enums.
- Verify delayed, duplicate and out-of-order provider/courier events cannot regress a later verified projection.

### Customer rights and support
- Complaint can be submitted online, acknowledged, assigned, investigated and answered.
- 15-day grievance decision/response requirement is tracked according to E-Commerce Act section 33.
- Returns, exchanges, cancellations and refunds follow approved category-specific rules.
- Customer can access/change profile data and update communication preferences.
- Marketing opt-out is respected across channels.
- Customer notification fatigue controls do not suppress essential transactional messages.

## 5. Security and privacy test scenarios

- Customer A cannot read or modify Customer B's orders, addresses, wishlist, uploads or support records.
- Staff can access only assigned roles, records and locations.
- Direct Data API access cannot bypass server-only routes or column allow-lists.
- UPDATE policies enforce both row ownership/scope and allowed new values.
- Restricted server database role has no RLS bypass capability.
- Guest order access is scoped, expiring where appropriate and resistant to guessing.
- OTP/login/recovery/search/checkout/upload endpoints resist brute force and resource abuse.
- Upload type/size/content validation and private object access are tested.
- Webhook signature, replay, timestamp and idempotency controls are tested.
- Secrets are absent from Git, logs, browser bundles and error responses.
- Logs redact credentials, tokens, OTPs and unnecessary personal information.
- AI prompt injection cannot expand permissions, expose protected data, execute privileged actions or trigger external side effects.
- Bulk export and sensitive admin actions are permissioned and audited.


### Launch role and approval-authority negative tests (specification only)

- (Amended by D-023) The developer's owner login may approve refunds, supplier commitments, stock adjustments, remedies and reconciliations; it cannot approve its own refund, bank-detail or access change.
- Neither owner can grant, approve or extend their own access; a change prepared by one owner succeeds only with the other's recorded approval.
- An unappointed staff/manager/delegated-administrator identity receives no implicit permission from a generic role label; unassigned permission keys and out-of-scope records/actions are denied.
- Refund execution, supplier dispatch/commitment, stock-ledger posting and other side effects cannot occur before the required owner approval is recorded and revalidated at execution time.
- Approval records preserve requester, approver, reason, immutable request snapshot, decision, timestamp, step-up result and outcome; duplicate/replayed approval or execution requests do not create duplicate side effects.
- Where the two-person operating model requires a compensating review, verify that the specified independent evidence and review record are captured; otherwise the high-risk action remains held.
- Revoked or expired grants and changed assignment/location scope take effect on the next privileged request; stale UI state or JWT claims cannot preserve access.

These are future acceptance requirements, not evidence of implemented permissions or executed tests. Exact role bundles, thresholds and per-route grants remain subject to F-12 approval.

## 5A. Requirement-level traceability index

Use the [Requirement-to-Test Traceability Register](REQUIREMENT_TEST_TRACEABILITY.md) as the canonical index linking BIZ, ARCH, SEC, PRIV, OPS, QA and LTI requirements to stable planned test IDs, preconditions, expected outcomes, accountable roles and evidence types. Keep detailed behavioural scenarios in this Test Strategy and implementation-specific steps/results in the release test record. Any new requirement or material design change must update both the requirement matrix and this register before implementation.

## 6. Accessibility, language and device coverage

- Target WCAG 2.2 AA; verify keyboard navigation, focus visibility, labels, semantics, contrast, error messages, zoom/reflow and screen-reader behaviour.
- Test Nepali, English and Hindi content, font rendering, line wrapping, search, validation messages, transactional notices and policy pages.
- Verify saved language preference overrides browser detection and can be changed by the customer.
- Test Android phones and common mobile browsers first; test iOS/Safari and desktop Chrome/Firefox/Edge/Safari as supported.
- HarmonyOS must be tested on representative devices/browser versions; do not assume Google Mobile Services are available.
- Test slow networks, intermittent connectivity, small screens, touch targets and image-heavy pages.
- Test PWA install/update/offline behaviour only where the feature is designed to work; never promise offline checkout or payment.

## 7. Performance and reliability targets

Use the approved architecture targets as initial design goals:
- LCP: at or below 2.5 seconds.
- INP: at or below 200 milliseconds.
- CLS: at or below 0.1.
- Ordinary API requests: at or below 300 milliseconds under the defined test conditions.

Before implementation, define the measurement population, percentile, geography, device profile, network profile and acceptable error rate. Measure real-user experience as well as repeatable synthetic tests. Do not report a target as achieved without evidence.

Test:
- Initial page load and product/category/search pages.
- Image formats, responsive sizes, lazy loading and caching.
- Concurrent checkout and inventory updates.
- Database query performance and pagination.
- Provider timeouts, retries, queue backlog and degraded operation.
- Recovery after application/database/object-storage outage.

## 8. CI and pull-request quality gates

For implementation phases, require as applicable:
- Formatting and lint.
- Strict TypeScript check.
- Unit and domain tests.
- Database migration/constraint tests.
- API contract and permission tests.
- Playwright critical-path tests.
- Dependency and secret scanning.
- Build succeeds.
- No unresolved critical/high security issue without explicit documented risk acceptance.
- Documentation and traceability updated with the code change.

Production deployment remains a separate approval gate. CI must never deploy to production merely because tests are green unless a future deployment policy is explicitly approved.

## 9. Defect severity and release blocking

- **Critical:** payment/security/data loss, cross-customer access, unauthorised privileged action, severe legal/customer-rights failure. Blocks release.
- **High:** core checkout, inventory, order, refund, privacy or accessibility failure with material impact. Blocks release unless Business Owner explicitly accepts a time-limited mitigation after advice.
  - *Amended by D-030:* no launch with a known High defect; the temporary-mitigation exception does not apply to launch.
- **Medium:** limited workflow or usability defect with safe workaround. Requires owner, due date and documented acceptance.
- **Low:** cosmetic or low-impact issue. May be scheduled after launch if it does not undermine trust or accessibility.

## 10. Test evidence and sign-off

Every release candidate must retain:
- Commit/release identifier and environment.
- Test plan/version, date and responsible tester.
- Test cases, expected and actual results.
- Logs/screenshots/reports with sensitive data redacted.
- Defects, severity, workaround and resolution.
- Security, performance, accessibility and restore evidence.
- Provider sandbox evidence and outstanding limitations.
- Business Owner acceptance and go/no-go decision.

**Current result:** This document defines future tests only. No tests, load tests, penetration tests, accessibility audits or restore exercises have been run because implementation has not begun.


## 11. Additional Nepal legal workflow tests

### COD and delivery-provider payment
- Verified courier collection from the customer records customer payment as received/discharged according to the legally approved mapping.
- Courier-held cash, courier remittance, actual business bank receipt and reconciliation remain separate facts.
- A courier tracking event marked delivered without collection evidence does not mark COD paid.
- Short collection, short remittance, delayed remittance, duplicate statement rows and missing evidence create auditable exceptions.
- Customer invoice/payment receipt is generated and retained at the approved statutory point; cash/COD invoice behaviour is confirmed with the accountant.
- The test suite must verify the customer-payment/COD-settlement distinction only after LTI-001 is externally confirmed and the coordinated Phase 3 amendment is owner-approved. Until then, tests preserve the currently approved COD projection as a provisional baseline and do not treat the LTI proposal as an approved implementation rule.

### Grievances
- Business-level complaint registration and immediate acknowledgement.
- Business investigation, decision and written communication within the E-Commerce Act section 33 period.
- Department-referred complaint uses a separate receipt date and 15-day tracking period under Directive 2082 section 12(3).
- Due-date calculations, escalation, additional-information requests and written reasons are tested against counsel-approved date-counting rules.
- All evidence remains auditable and cannot be deleted by ordinary support users.

These tests are specifications only. They cannot be marked passed until the legal interpretation and corresponding Phase 3 workflow amendment are approved and implemented.


## 12. Future marketplace-seller acceptance scenarios (LTI-007; disabled at launch)

These scenarios are future test specifications, not current implementation tests or launch scope. Five initial case IDs (NJ-SELLER-01 through NJ-SELLER-05) are assigned in the Requirement-to-Test Traceability Register and linked to BIZ-FUTURE-SELLER. Their detailed acceptance coverage must still be expanded and reconciled against the separately approved future seller workflow/data/API/security design before any implementation or activation. The LTI-007 gate case is NJ-LTI-007-01. All remain planned, blocked or conditional; none has been executed.

- Feature is disabled at launch: applicants cannot register, sellers cannot manage products, seller-specific checkout is unavailable and no marketplace-seller payout can be initiated.
- Seller onboarding blocks unregistered, unverified, expired, mismatched or prohibited applicants; an application never grants listing or transaction rights.
- Seller-submitted products, claims, documents and prices remain untrusted until the Business Owner approves all required evidence, disclosures and proposed price.
- Customers pay NollyJolly through the exact provider/bank-approved checkout. A seller cannot redirect checkout or receive customer payment directly under the approved intended model.
- Commission, discounts and discount funding follow only the explicit approved calculation and contract terms; test both pre- and post-discount outcomes after the owner has decided the basis. Do not invent expected amounts before that decision.
- Refund, chargeback, reserve/hold, cancellation, return, dispute and payout release scenarios follow the approved policy and provider permissions; unresolved exceptions block settlement where required.
- Marketplace-seller payout is restricted to the verified bank account, with independent verification for bank-detail changes, immutable approval and settlement evidence, and no duplicate/replayed payout.
- Separate seller balances and financial records are isolated; no marketplace seller can access another seller's records, customer payment credentials, private NollyJolly financial records or internal controls.
- Prompt-injection and malicious seller-content tests prove external content cannot grant access, change commission/payout rules, approve listings, issue refunds or trigger privileged external side effects.
- Reconciliation tests cover gross customer collection, discounts and funder, commission, permitted deductions, refunds/chargebacks, reserves, net payable, payout reference and unresolved variance.
- Provider sandbox, legal/accounting evidence, operational rehearsals, recovery, audit and Business Owner sign-off are retained for each release candidate.

The six commercial/legal decisions remain open: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; payout schedule; refund, chargeback and reserve rules; and legal classification/required government authorisation. The test suite cannot be considered complete or passed until these decisions and external evidence are approved. No marketplace-seller implementation or activation is authorised by this section.


## 13. Stage 6 release-evidence recording rule

The test strategy and planned test IDs are specifications only until a release-specific execution record exists. For every executed test, retain the test ID, build/commit, environment, data profile, execution timestamp, actual result, evidence reference, defect link and reviewer. Record blocked, skipped and not-applicable outcomes distinctly; do not convert them to passes. Link the final test summary to the release approval record and the applicable provider, security, recovery and business evidence.

No application or tests currently exist. F-20 remains deliberately open pending measurable non-functional criteria, coverage review, Business Owner acceptance and actual execution evidence. F-12 remains deliberately open; test execution cannot substitute for an approved permission catalogue.

## Added cases and targets (proposed)

See [Added Test Cases and Measurable Targets](ADDED_TESTS_AND_TARGETS.md). Applies only after Business Owner approval.
