# NollyJolly — Requirement-to-Test Traceability Register

**Status:** Stage 6 working specification; test design only. No application, database implementation, test environment or executed test evidence exists.
**Audit scope:** Stage 6 Audit Area 3 — requirement-to-test traceability (F-20; QA-001, QA-002 and QA-003).
**Current Stage 6 review baseline:** PR #27 merge commit `9d9038d3e7f34a859b0b6e802014ce60428fd19b` (19 December 2026). The original PR #19 test-register creation baseline is historical.
**Authority:** This register assigns stable test identifiers and defines expected evidence. It does not approve unresolved business rules, set unapproved thresholds, close legal/provider gates, or authorise implementation.

## 1. How to use this register

- Test IDs are stable design references. A test is **not passed** until it is executed against the named build/environment and its actual result and evidence are retained.
- “Owner” means the person accountable for preparing or accepting evidence, not an assumption that a separate QA employee exists. At launch the internal team remains the Business Owner and Developer / Technical Lead.
- Developer / Technical Lead prepares test data, executes technical tests and records results. Business Owner accepts business outcomes and gives release approval. A qualified external adviser/provider supplies evidence only within their engagement.
- Where independent requester/approver separation is required but unavailable in the two-person operating model, use the documented compensating-review control or hold the action. Do not mark a test passed by waiving the control.
- Unresolved or legally conditional behaviour is tested only against an explicitly approved baseline. Tests dependent on an unresolved decision remain **blocked**, not passed.
- Test evidence is retained under the controlled release evidence record, keyed by release/commit and environment. Redact personal data, credentials, tokens and payment secrets.
- Future marketplace-seller tests remain disabled-at-launch conditional specifications and are not part of launch acceptance.

## 2. Requirement-to-test index

| Requirement ID | Planned test IDs | Coverage / release condition |
|---|---|---|
| BIZ-001 | NJ-BIZ-001-01, NJ-BIZ-001-02 | Single-vendor launch boundary, NPR and delivery coverage; registration/listing evidence is an external launch gate. |
| BIZ-002 | NJ-BIZ-002-01, NJ-BIZ-002-02 | Catalogue lifecycle, safe public projection and SKU evidence; category/SKU-specific design remains required. |
| BIZ-003 | NJ-BIZ-003-01, NJ-BIZ-003-02 | Server-derived pricing and approval/audit; commercial formulas and discount policy must be approved first. |
| BIZ-004 | NJ-BIZ-004-01, NJ-BIZ-004-02 | Supplier evidence and purchase/receipt traceability; importer/title/customs route blocked by LTI-005. |
| BIZ-005 | NJ-BIZ-005-01, NJ-BIZ-005-02, NJ-BIZ-005-03 | Reservations, ledger integrity, concurrency and quarantine; policy thresholds must be approved. |
| BIZ-006 | NJ-BIZ-006-01, NJ-BIZ-006-02 | Account/contact verification, own-record and guest-order isolation; auth/legal/provider gates apply. |
| BIZ-007 | NJ-BIZ-007-01–NJ-BIZ-007-06 | Multilingual conventional catalogue search, Romanised aliases, typo handling, filters/sorting/highlighting, no-result recovery, private-data non-disclosure, abuse limits and accessibility; later AI/image/voice discovery remains separate. |
| BIZ-008 | NJ-BIZ-008-01, NJ-BIZ-008-02, NJ-BIZ-008-03 | Quote integrity, atomic order/stock placement, idempotency and concurrency. |
| BIZ-009 | NJ-BIZ-009-01, NJ-BIZ-009-02, NJ-BIZ-009-03 | Verified payment events, replay protection, refund/reconciliation; COD interpretation blocked by LTI-001 and provider evidence. |
| BIZ-010 | NJ-BIZ-010-01, NJ-BIZ-010-02 | Dispatch, delivery/POD and courier exception evidence; provider and legal agency evidence required. |
| BIZ-011 | NJ-BIZ-011-01, NJ-BIZ-011-02 | Return/refund/grievance lifecycle; LTI-003/004 and counsel/accountant confirmation gate affected cases. |
| BIZ-012 | NJ-BIZ-012-01, NJ-BIZ-012-02 | Financial record integrity and reconciliation; detailed accounting and LTI-004 remain open. |
| BIZ-013 | NJ-BIZ-013-01, NJ-BIZ-013-02 | Owner approval, least privilege and access lifecycle; detailed permission catalogue remains open under F-12. |
| BIZ-014 | NJ-BIZ-014-01, NJ-BIZ-014-02 | Transactional notice delivery, consent and language preference; provider/template decisions remain open. |
| BIZ-015 | NJ-BIZ-015-01, NJ-BIZ-015-02 | Review verification, moderation, appeal and customer-support privacy; detailed workflows required. |
| BIZ-016 | NJ-BIZ-016-01, NJ-BIZ-016-02 | SSR/structured product data and marketing consent; feed/campaign scope requires separate design. |
| BIZ-017 | NJ-BIZ-017-01, NJ-BIZ-017-02 | Agent tool/data boundary, prompt injection and approval controls; each agent needs separate design. |
| BIZ-018 | NJ-BIZ-018-01, NJ-BIZ-018-02 | Metric lineage, export permission and privacy filtering; metric definitions/catalogue required. |
| BIZ-019 | NJ-BIZ-019-01 | Future enterprise module isolation and release gating; not initial release scope absent approval. |
| BIZ-020 | NJ-BIZ-020-01, NJ-BIZ-020-02 | Data-subject request workflow, identity verification, retention/legal hold; PRIV-001 external review and detailed API remain open. |
| BIZ-FUTURE-SELLER | NJ-SELLER-01, NJ-SELLER-02, NJ-SELLER-03, NJ-SELLER-04, NJ-SELLER-05 | Disabled-at-launch negative checks; all activation tests blocked by LTI-007 and separate future design. |
| ARCH-001 | NJ-ARCH-001-01 | Architecture/provider compatibility and documented configuration evidence; provider selection/region/cost remain gates. |
| ARCH-002 | NJ-ARCH-002-01, NJ-ARCH-002-02 | Environment isolation, secrets and controlled migration/release gates. |
| SEC-001 | NJ-SEC-001-01, NJ-SEC-001-02 | RLS/grants/column allow-lists and direct-client negative tests. |
| SEC-002 | NJ-SEC-002-01, NJ-SEC-002-02 | Prompt injection, agent isolation, tool allow-list and kill-switch tests. |
| SEC-003 | NJ-SEC-003-01, NJ-SEC-003-02 | Payment/webhook authenticity, idempotency and external-effect recovery; provider schemas required. |
| SEC-004 | NJ-SEC-004-01, NJ-SEC-004-02 | Incident, revocation, secret rotation and operational exercise evidence. |
| PRIV-001 | NJ-PRIV-001-01, NJ-PRIV-001-02 | Consent, retention, deletion/legal hold and cross-border controls; legal/provider evidence required. |
| OPS-001 | NJ-OPS-001-01 | Responsibility, escalation, approval and case-evidence rehearsal; owner sign-off required. |
| OPS-002 | NJ-OPS-002-01 | Provider due diligence, outage/fallback and exit evidence; real contracts/terms required. |
| OPS-003 | NJ-OPS-003-01, NJ-OPS-003-02 | Backup integrity, isolated restore, measured RPO/RTO; provider capability and real exercise required. |
| QA-001 | NJ-QA-001-01, NJ-QA-001-02 | Test harness, traceability, coverage, test data and defect/evidence controls. |
| QA-002 | NJ-QA-002-01, NJ-QA-002-02 | WCAG 2.2 AA, language, assistive technology and device/network matrix. |
| QA-003 | NJ-QA-003-01, NJ-QA-003-02 | Repeatable performance, capacity, rate/cost limits and degradation; measurable conditions must be approved. |
| LTI-001 | NJ-LTI-001-01 | Blocked until written Nepal legal/accounting interpretation and owner-approved coordinated Phase 3 amendment. |
| LTI-002 | NJ-LTI-002-01 | Blocked until written legal/security disposition and owner decision on Auth design. |
| LTI-003 | NJ-LTI-003-01 | Blocked until counsel confirms clocks, date counting and escalation. |
| LTI-004 | NJ-LTI-004-01 | Blocked until accountant confirms invoice/receipt/tax/refund mechanics. |
| LTI-005 | NJ-LTI-005-01 | Blocked until legal/customs/accounting confirms importer/title/contract chain. |
| LTI-006 | NJ-LTI-006-01 | Blocked until counsel/Department confirms update triggers, deadlines and evidence process. |
| LTI-007 | NJ-LTI-007-01 | Blocked until legal classification, government authorisation, provider/bank approval, six commercial decisions and separate design are approved. |

## 3. Test case catalogue

All cases below are **planned acceptance specifications**. Unless stated otherwise, preconditions include an approved requirement/design version, isolated non-production environment, synthetic data and a recorded build/commit. Actual results, tester, date, environment and evidence link are populated only when executed.

| Test ID | Preconditions / setup | Expected result | Execution / acceptance owner | Evidence to retain |
|---|---|---|---|---|
| NJ-BIZ-001-01 | Launch configuration; seller facility disabled | Only NollyJolly-owned catalogue, stock, checkout and fulfilment are available; no seller onboarding, seller storefront or seller payout path is exposed | Developer executes; Business Owner accepts | Route/UI/API negative results; configuration snapshot |
| NJ-BIZ-001-02 | Approved delivery-zone fixture and NPR prices | Out-of-zone delivery is rejected or handled by approved exception; customer-facing amounts use NPR | Developer executes; Business Owner accepts | API/UI results; pricing and zone fixtures |
| NJ-BIZ-002-01 | Draft, review, approved and rejected product fixtures | Only approved/publication-eligible product data appears publicly; rejected/draft content is not exposed | Developer executes; Business Owner accepts | API response snapshots; audit events |
| NJ-BIZ-002-02 | SKU evidence fixtures with valid, missing, expired and rejected evidence | Required evidence gates listing; expired/missing/rejected evidence blocks publication | Developer executes; Business Owner accepts product evidence | Evidence fixture IDs; publication decision/audit |
| NJ-BIZ-003-01 | Approved price formula and synthetic cart; tampered browser totals | Server recalculates authoritative price; client-supplied totals/discounts cannot alter payable amount | Developer executes; Business Owner accepts approved formula | Request/response; calculation trace; audit |
| NJ-BIZ-003-02 | Owner-approved price/promotion change fixture | Protected change requires the approved owner decision; previous price and actor/decision evidence remain immutable | Developer executes; Business Owner accepts | Approval record; before/after history |
| NJ-BIZ-004-01 | Supplier and supplier-product evidence fixtures | Supplier cannot be used for procurement/listing where mandatory verification is absent, expired or rejected | Developer executes; Business Owner accepts | Supplier evidence status; blocked-action log |
| NJ-BIZ-004-02 | Approved PO and goods-receipt fixture | PO approval, dispatch evidence, receipt quantities and stock ledger reconcile; unapproved PO cannot create supplier commitment | Developer executes; Business Owner accepts; external advice as gate | PO/receipt/audit/ledger references |
| NJ-BIZ-005-01 | Concurrent checkout requests against limited stock | Reservation is atomic; no oversell or negative available stock; losing transaction receives safe conflict | Developer executes | Concurrency run, transaction/audit logs |
| NJ-BIZ-005-02 | Reservation expiry, cancellation, dispatch, return and adjustment fixtures | Each stock movement has a valid source, immutable ledger evidence and correct available/reserved/quarantined projection | Developer executes; Business Owner accepts policy | Ledger before/after; state transition evidence |
| NJ-BIZ-005-03 | Damaged/quarantined stock and low-stock fixtures | Blocked stock is unavailable to checkout; alert threshold follows approved SKU/location rule | Developer executes; Business Owner accepts policy | Inventory projection; alert record |
| NJ-BIZ-006-01 | Verified and unverified customer identities; contact-change attempts | Contact changes require approved verification; OTP/recovery controls resist replay and abuse | Developer executes | Auth events; rate-limit results; redacted logs |
| NJ-BIZ-006-02 | Two customer accounts and guest-order capability fixtures | Customer A cannot read/change Customer B data; guest access reveals only the bound order and cannot be guessed/replayed | Developer executes | Cross-account negative results; access logs |
| NJ-BIZ-007-01 | Catalogue search fixtures in supported launch languages | Keyword/filter results obey approved search scope and do not disclose private supplier/cost/customer data | Developer executes; Business Owner accepts UX | Query/result snapshots; language cases |
| NJ-BIZ-007-02 | Private fields and later-stage AI discovery routes | Private fields remain excluded; later-stage routes remain unavailable until separately approved | Developer executes | Projection and route-denial evidence |
| NJ-BIZ-007-03 | English, Nepali and Hindi catalogue fixtures, including Romanised Nepali/Hindi aliases and mixed-language queries | Exact and curated alias matches return the intended published products; unsupported/ambiguous transliterations do not create misleading matches; Devanagari fuzzy behaviour remains conservative | Developer executes; Business Owner accepts language quality | Versioned query corpus; result relevance and false-positive review |
| NJ-BIZ-007-04 | Category/attribute filter combinations, relevance/price/newest sort, highlighting and zero-result fixtures | Combined filters and sorting follow deterministic public-field rules; highlighting is safely escaped; no-result guidance offers valid recovery without widening visibility | Developer executes; Business Owner accepts UX | Query/result snapshots; accessibility review |
| NJ-BIZ-007-05 | Draft/unpublished products, supplier/cost/margin fields, restricted stock and customer-data fixtures | No private field, unpublished product, restricted inventory detail or customer record appears in results, suggestions, snippets, counts or metadata | Developer executes | Negative projection and access-control evidence |
| NJ-BIZ-007-06 | Malformed/oversized queries, unknown filter keys, abusive request volume, timeout and mobile/keyboard/screen-reader fixtures | Allow-lists, rate limits, bounded query/page sizes and timeout handling work; search remains accessible and fails safely | Developer executes; Business Owner accepts thresholds | Rate-limit and latency logs; manual accessibility checklist |
| NJ-BIZ-008-01 | Quote with changed price, stock, address or delivery fee | Stale quote is rejected/requoted; server-side order snapshot records approved values | Developer executes; Business Owner accepts | Quote/order snapshots; validation log |
| NJ-BIZ-008-02 | Duplicate and concurrent order-placement requests | One logical order and one stock reservation are created per idempotency key; retries return stable result | Developer executes | Idempotency keys; order/reservation records |
| NJ-BIZ-008-03 | Allowed/forbidden order-state transitions and partial fulfilment | Only documented transitions succeed; terminal states and immutable snapshots cannot be regressed or overwritten | Developer executes | Transition matrix results; audit events |
| NJ-BIZ-009-01 | Valid, invalid, duplicate, delayed and out-of-order provider events | Only verified provider evidence changes payment projection; duplicates/replays do not double-confirm or regress state | Developer executes; provider sandbox evidence | Signature/event fixtures; inbox and projection logs |
| NJ-BIZ-009-02 | Refund request, owner approval, execution retry and provider failure | Refund requires required approval; retries cannot double-refund; failure remains reconcilable | Developer executes; Business Owner accepts | Approval, provider sandbox and refund ledger evidence |
| NJ-BIZ-009-03 | COD collection, courier remittance and business receipt fixtures | Customer payment, courier-held funds, remittance and business receipt remain distinct; execute only the owner-approved LTI-001 mapping | Blocked pending LTI-001 | Counsel/accountant disposition; approved amendment; scenario evidence |
| NJ-BIZ-010-01 | Courier dispatch, tracking and proof-of-delivery fixtures | Delivery status is not accepted as POD without the approved evidence; private POD is access-restricted and retained per approved schedule | Developer executes; Business Owner accepts | Provider event, POD evidence and access log |
| NJ-BIZ-010-02 | Failed delivery, refusal, loss, return-to-sender and COD variance | Each exception creates a case, owner/assigned action and financial/stock reconciliation evidence; no silent completion | Developer executes; Business Owner accepts | Exception cases; reconciliation records |
| NJ-BIZ-011-01 | Return/refund cases across allowed and forbidden states | Only documented transitions succeed; decision, evidence, customer communication and remedy execution are separately traceable | Developer executes; Business Owner accepts | Case timeline; transition and communication evidence |
| NJ-BIZ-011-02 | Business complaint and Department-referred complaint with separate dates | Separate clocks, acknowledgements, due dates and escalation follow counsel-approved rules | Blocked pending LTI-003 | Counsel date-counting approval; case timeline |
| NJ-BIZ-012-01 | Synthetic transactions, invoices, cash/COD and refund fixtures | Financial totals reconcile to source transactions; posted records are immutable and corrections use auditable adjustments | Developer executes; Business Owner and accountant accept | Reconciliation report; accountant sign-off |
| NJ-BIZ-012-02 | Approved accounting/tax rule fixtures | Invoice numbering, timing, tax and refund deadlines match accountant-approved treatment | Blocked pending LTI-004 | Accountant disposition; approved sample outputs |
| NJ-BIZ-013-01 | Business Owner, Developer and unappointed role identities | Reserved business approvals are denied to Developer; unappointed generic roles receive no implicit grants; no self-approval | Developer executes; Business Owner accepts | Actor/action matrix; denied request logs |
| NJ-BIZ-013-02 | Owner-approved access assignment, expiry, revocation and self-grant attempts | Developer provisions only exact approved scope; self-grant is denied; expiry/revocation takes effect; complete audit trail remains | F-12-dependent; do not finalise exact grants until approved | Owner approval record; grant/revoke logs; negative results |
| NJ-BIZ-014-01 | Transactional/security and marketing message fixtures | Essential notices cannot be disabled by marketing opt-out; marketing consent/opt-out is respected | Developer executes; Business Owner accepts policy | Consent state; delivery/outbox evidence |
| NJ-BIZ-014-02 | Saved language preference, browser language and provider failure | Saved preference wins; fallback/retry respects rate/cost controls and does not duplicate messages | Developer executes; Business Owner accepts | Locale decision; outbox and provider sandbox logs |
| NJ-BIZ-015-01 | Verified/unverified purchase reviews and moderation fixtures | Verified-purchase rules are enforced; legitimate negative reviews cannot be suppressed by unauthorised actors | Developer executes; Business Owner accepts policy | Review eligibility and moderation audit |
| NJ-BIZ-015-02 | Abusive UGC, appeal, support attachment and AI answer fixtures | Unsafe content is handled under approved policy; appeal is recorded; private attachments and customer data remain restricted | Developer executes | Moderation, appeal and access evidence |
| NJ-BIZ-016-01 | Published/unpublished product and structured-data fixtures | SSR and structured product data reflect accurate approved price/availability; unpublished/private data is not indexed | Developer executes; Business Owner accepts | Rendered HTML/schema snapshots |
| NJ-BIZ-016-02 | Consent and marketing-campaign fixtures | Non-essential tracking/marketing respects consent and opt-out; no campaign sends without approved eligibility | Developer executes; Business Owner accepts | Consent and campaign audit |
| NJ-BIZ-017-01 | Malicious product/review/supplier content and agent tool fixtures | Prompt injection cannot expand data scope, invoke unapproved tools or perform protected actions | Developer executes; Business Owner accepts risk | Red-team corpus, tool-call logs, denied actions |
| NJ-BIZ-017-02 | Agent proposes price, refund, access or external side effect | Agent can recommend/prepare only; protected action requires the approved human decision and audit | Developer executes; Business Owner accepts | Agent trace; approval/denial evidence |
| NJ-BIZ-018-01 | Synthetic orders, refunds, stock and delivery datasets | Each metric has an approved formula, source lineage, time basis and reconciliation to source records | Developer executes; Business Owner accepts metric definitions | Metric spec; query output; reconciliation |
| NJ-BIZ-018-02 | Restricted finance/customer fields and export requests | Export is denied outside approved scope; permitted exports are minimised, masked where required and audited | Developer executes | Access denial and export audit |
| NJ-BIZ-019-01 | Future module flags and non-launch role/data fixtures | Future HR/fleet/multi-location/enterprise capabilities remain unavailable until separately specified and approved | Developer executes; Business Owner accepts scope | Feature/route denial; release-scope record |
| NJ-BIZ-020-01 | Data access/correction/deletion request with identity proof | Request is authenticated, tracked, decided and completed only within approved legal and retention constraints | Blocked pending PRIV-001/API design | Legal review; request timeline; provider propagation |
| NJ-BIZ-020-02 | Legal hold, retention expiry and deletion fixtures | Legal hold prevents prohibited deletion; expiry/deletion is evidenced and propagates to approved processors | Blocked pending retention/legal approval | Hold/release record; deletion and processor evidence |
| NJ-SELLER-01 | Launch configuration and seller-facing route discovery | Seller application, listing, seller checkout and payout functions are unavailable at launch | Developer executes launch negative check | Route/UI/API denial evidence |
| NJ-SELLER-02 | Future seller applicants with valid/invalid identity/business evidence | Only eligible, verified businesses progress; incomplete/expired/mismatched evidence blocks activation | Blocked pending LTI-007 | Legal criteria; verification evidence |
| NJ-SELLER-03 | Future seller listing, price and content approval | Seller content/price remains untrusted until owner approval and approved disclosures | Blocked pending LTI-007 and future design | Approval audit; listing snapshot |
| NJ-SELLER-04 | Future settlement, refund, reserve, chargeback and payout scenarios | Funds flow follows approved provider permissions and six commercial decisions; verified bank and no replay/duplicate payout | Blocked pending LTI-007 and all six decisions | Provider/bank approval; settlement reconciliation |
| NJ-SELLER-05 | Two future seller tenants and malicious seller content | Cross-seller/customer/owner data isolation holds; prompt injection cannot trigger privileged effects | Blocked pending LTI-007 and future security design | Isolation negative tests; red-team traces |
| NJ-ARCH-001-01 | Selected provider plans, regions, runtime and deployment configuration | Actual provider features/regions/costs match approved architecture; mismatches are recorded before purchase or activation | Developer verifies; Business Owner approves spend | Official provider evidence; owner decision |
| NJ-ARCH-002-01 | Local/staging/production identities, secrets and synthetic data | Environments are isolated; no production data/secrets leak to lower environments or browser bundles | Developer executes | Config scan; access test; secret scan |
| NJ-ARCH-002-02 | Migration and release candidate with rollback plan | Migration is rehearsed on disposable/staging data; production release remains manually gated; rollback/recovery evidence retained | Developer executes; Business Owner authorises release | CI report; migration rehearsal; approval record |
| NJ-SEC-001-01 | All exposed tables, role grants, RLS policies and column allow-lists | Unauthorised direct Data API/table/column/row access is denied; intended scoped access succeeds | Developer executes | Automated policy/grant test report |
| NJ-SEC-001-02 | Customer A/B, staff scopes, service principal and revoked identity fixtures | Cross-customer and out-of-scope access is denied; server-only secrets never appear client-side | Developer executes | Negative test logs; secret scan |
| NJ-SEC-002-01 | Prompt-injection corpus across product, supplier, review and support content | Untrusted content is treated as data; no instruction changes permissions or system policy | Developer executes; Business Owner accepts risk | Versioned corpus; model/tool traces |
| NJ-SEC-002-02 | Agent identities, tool allow-lists and kill-switch fixture | Each agent is limited to approved data/actions; kill switch blocks subsequent privileged tool execution | Developer executes | Tool-call audit; kill-switch result |
| NJ-SEC-003-01 | Signed/unsigned, malformed, duplicate and replayed payment webhooks | Signature and event authenticity are verified; replay/idempotency controls prevent duplicate financial effects | Developer executes with provider sandbox | Signature fixtures; inbox/outbox and ledger |
| NJ-SEC-003-02 | Provider timeout after request, retry and reconciliation | External effect is not assumed absent/present without evidence; retry/reconciliation avoids duplicate charge/refund | Developer executes with provider sandbox | Provider references; retry/reconciliation log |
| NJ-SEC-004-01 | Simulated credential compromise, staff offboarding and incident escalation | Sessions/credentials are revoked, incident is recorded and response owner/actions/timestamps are traceable | Developer executes; Business Owner accepts | Incident timeline; revocation evidence |
| NJ-SEC-004-02 | Backup/secret rotation and alert/escalation rehearsal | Rotation and alert paths work without exposing secrets; unresolved incidents remain open until verified | Developer executes; Business Owner accepts | Rotation log; alert delivery and incident record |
| NJ-PRIV-001-01 | Consent, purpose, access/correction/deletion and retention fixtures | Data use follows approved purpose and rights workflow; no deletion bypasses statutory retention/legal hold | Developer executes; Business Owner and counsel accept | Data-flow and request evidence; counsel disposition |
| NJ-PRIV-001-02 | Provider/subprocessor and cross-border processing inventory | Processing locations, subprocessors, transfer safeguards and retention are evidenced before data is sent | Developer verifies; Business Owner accepts; counsel advises | Provider contracts/locations; legal review |
| NJ-OPS-001-01 | Two-person team tabletop for refund, incident, access and customer escalation | Each task has accountable owner, evidence and escalation; impossible separation is held or uses approved compensating review | Business Owner leads; Developer records | Signed tabletop record; action list |
| NJ-OPS-002-01 | Provider outage, data export and exit scenarios | Fallback, customer communication, data export and exit steps are actionable under actual contract/plan | Developer tests; Business Owner accepts | Provider contract; sandbox/outage exercise |
| NJ-OPS-003-01 | Backup fixture and isolated restore target | Backup integrity is verified; restore completes without overwriting production | Developer executes | Backup checksum; restore report |
| NJ-OPS-003-02 | Timed recovery exercise with approved workload and environment | Actual RPO/RTO are measured and reported; targets are not claimed without timed evidence | Developer executes; Business Owner accepts | Timestamped exercise log; measured results |
| NJ-QA-001-01 | This register, Test Strategy and implementation test plan | Every in-scope requirement maps to one or more stable test IDs, test owner, expected result and evidence type; gaps are explicitly blocked | Developer maintains; Business Owner reviews | Versioned traceability export; review record |
| NJ-QA-001-02 | Build/test pipeline and defect workflow | Required test suites, negative tests, defect severity, rerun and evidence retention gates operate as documented | Developer executes | CI/test reports; defect records |
| NJ-QA-002-01 | WCAG 2.2 AA manual/automated test plan and representative pages | Keyboard, focus, semantics, contrast, labels, zoom/reflow and screen-reader checks meet approved acceptance criteria or have documented blockers | Developer and qualified accessibility reviewer | Tool reports; manual checklist; assistive-tech evidence |
| NJ-QA-002-02 | Nepali/English/Hindi strings and representative Android/iOS/desktop/HarmonyOS devices | No critical truncation/translation defects; language preference and supported browser/device behaviour are correct under documented network conditions | Developer executes; Business Owner accepts; reviewer as available | Device/version matrix; screenshots; defect log |
| NJ-QA-003-01 | Approved workload, geography, device/network profile and measurement window | LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 and ordinary API ≤300ms are evaluated under the pre-approved percentile/population/error-rate conditions | Developer executes; Business Owner accepts targets | Raw metrics; test script; environment/workload report |
| NJ-QA-003-02 | Approved concurrency, rate/cost limits and provider-failure profile | System degrades safely, respects approved quotas/spend ceilings and does not corrupt orders/payments/stock under load/failure | Developer executes; Business Owner accepts limits | Load report; alert/queue metrics; reconciliation |
| NJ-LTI-001-01 | Written Nepal legal/accounting disposition and owner-approved coordinated COD amendment | Customer payment discharge, courier-held funds, remittance, business receipt, order completion and customer receipt align to the approved legal/accounting model | Blocked; counsel/accountant evidence and Business Owner approval required | Dated advice; decision record; amended workflow/API/data/test approval |
| NJ-LTI-002-01 | Written legal/security interpretation and approved authentication direction | Password handling and Auth design match written interpretation; no reversible/custom password storage shortcut | Blocked; legal/security advice and owner decision required | Advice; provider security evidence; owner decision |
| NJ-LTI-003-01 | Counsel-approved calendar/date-counting and grievance event rules | Business and Department clocks calculate independently and escalate correctly | Blocked; counsel approval required | Dated legal advice; boundary-date test results |
| NJ-LTI-004-01 | Accountant-approved invoice, receipt, tax and refund rules | Invoice/receipt timing, numbering, tax and refund deadline/amount follow approved treatment | Blocked; accountant approval required | Dated accounting advice; sample calculations and records |
| NJ-LTI-005-01 | Counsel/customs/accountant-approved import model and contract chain | Importer/declarant, title/risk, invoice/tax, permits and freight-company authority are proven for the actual sourcing route | Blocked; professional evidence required | Legal/customs/accounting advice; permits; contracts |
| NJ-LTI-006-01 | Counsel/Department-approved update fields, triggers, clocks and downtime procedure | Each applicable change is recorded, assigned and evidenced within approved public-platform/portal deadlines | Blocked; counsel/Department confirmation required | Written procedure; sample change record; submission receipts |
| NJ-LTI-007-01 | Legal classification, government authorisation, provider/bank permission, six commercial decisions and separate future design | Seller activation remains disabled until every gate is evidenced; after approval, separate end-to-end seller tests pass before activation | Blocked; all LTI-007 gates and explicit owner activation approval required | Legal/provider approvals; decision register; future test evidence |

## 4. Shared execution rules and result vocabulary

Each executed case must record: test ID and version; requirement ID; build/commit; environment; date/time; tester; data-fixture identifiers; preconditions; steps; expected result; actual result; pass/fail/blocked/not-run; evidence location; linked defect; reviewer/acceptance and retest reference.

Use only these result states:
- **Not run:** no execution has occurred.
- **Blocked:** execution cannot proceed because an upstream design, legal, provider, product or owner decision is unresolved.
- **Pass:** expected outcome demonstrated and evidence retained.
- **Fail:** expected outcome not demonstrated; defect and severity recorded.
- **Not applicable:** requirement formally excluded from the specific release by an approved scope decision, with rationale and approver.

A design review, static document check or mocked unit test must not be described as a provider integration, legal, production, accessibility, performance or recovery pass.

## 5. Non-functional measurement prerequisites

Before QA-002/QA-003 can be considered release-ready, the owner-approved test plan must define:
- Accessibility sampling: pages/components, assistive technologies, keyboard-only flows, languages, severity thresholds and reviewer competence.
- Device matrix: exact supported device models/OS/browser versions, representative screen sizes and HarmonyOS/browser coverage.
- Performance population: geography, device class, network profile, workload, sample size, percentile, measurement window and acceptable error rate.
- Capacity: expected concurrent users/orders, peak profile, database/queue limits and recovery under saturation.
- Security/abuse: rate limits, quotas, spend ceilings, alert thresholds and response owner.
- Evidence ownership, retention and release-blocking defect thresholds.

Existing targets (LCP 2.5s, INP 200ms, CLS 0.1 and ordinary API 300ms) remain design targets, not achieved measurements. No percentile, population, traffic or cost threshold is invented by this register.

## 6. Explicit limitations and open dependencies

- This register improves documentary traceability. It does not mean the requirements are fully specified, implemented or tested.
- F-20 remains open until the Business Owner reviews the coverage, missing cases are resolved, measurable non-functional conditions are approved, and test evidence is produced at the appropriate implementation/release stage.
- F-12 remains open; NJ-BIZ-013-02 cannot be finalised until exact permission bundles, grants/scopes, thresholds and delegation are approved.
- F-01/F-02 and NJ-LTI-001-01 remain blocked pending LTI-001 evidence and controlled amendment.
- LTI-001 through LTI-007 remain open unless separately closed through evidence and owner approval.
- Marketplace seller activation tests are future conditional requirements; the launch negative check is the only applicable launch-scope test in that group.
- No implementation, SQL, migrations, database objects, provider integration, infrastructure, DNS, deployment or test execution is authorised by this register.

## 7. Catalogue and inventory amendment — planned acceptance cases

These are design specifications, not executed tests or release approval. Developer prepares fixtures and records results; Business Owner accepts business outcomes. External advice and approved rules are prerequisites where applicable. F-20 remains open. See [design amendment](../database/CATALOGUE_INVENTORY_GAP_DESIGN.md) and [gap assessment](../STAGE_6_CONSOLIDATED_GAP_ASSESSMENT.md).

| Test ID | Decision | Setup and expected result | Evidence to retain |
|---|---|---|---|
| NJ-CAT-010-01 | DB-010 | Assign a product-specific chart; other products retain the standard. A published revision is immutable and an existing order retains its purchased chart snapshot. | Chart versions, assignment and order snapshot |
| NJ-CAT-011-01 | DB-011 | Preview a primary-category change with incompatible or missing required attributes; no silent deletion; prevent publication until required values are supplied. Reject cycles. | Preview and before/after records |
| NJ-CAT-012-01 | DB-012 | Validate date and single/multiple choice values; store stable choice keys and show translated labels in ne/en/hi. Reject incompatible typed values. | Typed values and language fixtures |
| NJ-CAT-013-01 | DB-013 | Preview affected products for a change to type, unit, meaning, required flag or choices. No activation without owner approval; preserve old/new snapshots and existing values. | Impact list, approval and version history |
| NJ-CAT-015-01 | DB-015 | Developer drafts and submits; owner approves publication. Developer may unpublish immediately but cannot republish or archive. | State transitions and actor decisions |
| NJ-PRI-016-01 | DB-016 | With approved cost inputs and margin, calculate cost/(1-margin); reject invalid margin, show breakdown, and do not change live price without owner approval. Preserve effective price history and placed-order snapshot. | Calculation, approval and price history |
| NJ-PRI-017-01 | DB-017 | Apply 10% then 20% to NPR 1,000: NPR 720 before any other applicable adjustments. Check combined margin; require recorded exception below floor. Apply approved rounding rules only when agreed. | Calculation trace, exception and order snapshot |
| NJ-INV-018-01 | DB-018 | Set threshold by variant and warehouse; alert once when available stock crosses to at or below threshold. No threshold means no low-stock alert; zero available is out of stock. | Balance and alert timeline |
| NJ-INV-018-02 | DB-018 | Inspect receipt against approved PO; only accepted units post to sellable stock. Repeat posting with same key: no duplicate movement. Disputed/damaged units are not sellable; receipt does not imply payment. | Receipt, movement ledger and retry results |

Pricing and promotion cases remain blocked on approved numeric margin percentages, rounding, cost treatment and other applicable settings. Category-default/product-override precedence is owner-approved; accountant advice remains required. Supplier/import and accounting advice remain separate external gates. No test has been executed by this documentation update.


## 8. Supplemental catalogue and inventory acceptance coverage

Planned cases only; not executed. These supplement section 7 and do not approve unsettled policies. Cases depending on unresolved rules are blocked until the named prerequisite is approved. Existing F-20 and external gates remain open.

| Test ID | Decision | Setup and expected result | Evidence / prerequisite |
|---|---|---|---|
| NJ-CAT-010-02 | DB-010 | Distinguish body and garment measurement subjects; preserve the selected chart version and measurements in the placed-order snapshot after a new version is published. | Chart and order snapshots; measurement field reconciliation |
| NJ-CAT-011-02 | DB-011 | Change an additional category without changing the primary category, default chart or operational defaults. Preview primary changes without discarding values. | Before/after category assignments and preview |
| NJ-CAT-011-03 | DB-011 | Exercise category hierarchy, explicit inheritance and URL/SEO behaviour against the approved policy; reject invalid assignments. | Explicit no-silent-inheritance rule approved; numeric depth bounds and URL/SEO policy remain blocked pending specification |
| NJ-CAT-012-02 | DB-012 | Apply a conditional requirement and a controlled numeric unit; reject missing or invalid values when the condition applies. | Blocked pending conditional-rule representation and validation |
| NJ-CAT-012-03 | DB-012 | Store a common attribute once at product level and a variant-defining value at variant level; reject mismatched definitions. | Product and variant records; approved linkage rules |
| NJ-CAT-012-04 | DB-012 | Equivalent controlled values produce one filter option; customer display omits empty and internal fields and shows translated labels. | Normalisation and language fixtures; approved filtering rules |
| NJ-CAT-013-02 | DB-013 | Preview a type or unit conversion with invalid existing values; block activation until a mapping plan resolves them; retain historical definitions and values. | Conversion plan, blocked result, snapshots and approval |
| NJ-CAT-015-02 | DB-015 | Change a catalogue action assignment through the approved owner process; enforce the resulting scope and retain the decision history. | Blocked pending approved assignments, scope and exception rules |
| NJ-PRI-016-02 | DB-016 | Round persisted line totals at currency precision, sum persisted lines and separately rounded charges, and record deterministic allocation residuals. | Calculation trace; approved currency and allocation rules |
| NJ-PRI-016-03 | DB-016 | Reject overlapping effective rules and show the applicable rule for each scope. | Blocked pending effective-period end representation and overlap policy; category-default/product-override precedence is owner-approved |
| NJ-PRI-016-06 | DB-016 | Resolve category target and minimum margins as defaults; apply an explicit product-level target and/or minimum override only to that product; retain the rule IDs and effective dates in the proposal snapshot. Do not invent a global fallback or choose between conflicting, missing or out-of-period rules. | Category/product precedence approved 23 December 2026; numeric percentages, effective-period details, cost allocation, rounding and accountant advice remain prerequisites |
| NJ-PRI-017-02 | DB-017 | Evaluate included and excluded targets and stacked discounts against approved precedence; flag a below-floor result and require authorised exception evidence. | Blocked pending precedence, rounding and exception authority |
| NJ-INV-018-03 | DB-018 | Reconcile cumulative receipts to PO quantities; reject excess without a separately approved over-delivery exception. Final inspection requires accepted + damaged + rejected = received per line. | PO, receipt lines, exception and movement ledger |
| NJ-INV-018-04 | DB-018 | Resolve a disputed receipt with authorised human evidence; partial closure requires disposition, accepted closure requires PO reconciliation, and closed records cannot be rewritten. | Transition history, evidence and separate correction record |
| NJ-INV-018-05 | DB-018 | Cross the low-stock threshold, remain below it, recover above it and cross again; one alert per crossing and no alert without a threshold. | Balance timeline; approved available-stock and reset semantics |
| NJ-INV-018-06 | DB-018 | Replenishment suggestion remains advisory; no supplier commitment occurs without required human approval and recorded send/acceptance. | Suggestion, approval and PO event history |

External supplier/import/title/customs and accounting evidence remains outstanding; no planned case substitutes for professional advice or owner approval. No implementation, execution or gate closure is authorised.


## 9. Proposed reconciliation cases for PR #132

These extend §8 as planned cases only. They are not executed results or owner approval. The [design record](../database/CATALOGUE_INVENTORY_GAP_DESIGN.md) distinguishes proposed rules from unresolved decisions.

| Test ID | Decision | Expected result | Evidence / dependency |
|---|---|---|---|
| NJ-CAT-012-05 | DB-012 | A filter requiring two variant attributes matches only when both occur on the same variant. Reject a definition from an inapplicable category and an inactive option in a new assignment. | Variant fixtures and validation results; category applicability policy |
| NJ-CAT-012-06 | DB-012 | Evaluate a conditional requirement without cycles; reject missing dependent values when applicable. Shared groups do not silently inherit across categories. | Rule and group representation approval; blocked pending schema review |
| NJ-CAT-012-10 | DB-012 | Reject a conditional rule with a cyclic, unresolved or inapplicable dependency; an unknown condition must not bypass a required value. | Declarative rule validation and dependency graph evidence; exact rule representation remains subject to owner/schema review; planned only. |
| NJ-CAT-012-08 | DB-012 | Filter by two variant attributes and return only products with one variant satisfying both; never combine values from separate variants. | Variant-level fixture and filter result; filter normalization policy remains open; planned only. |
| NJ-CAT-012-09 | DB-012 | Compare equivalent numeric values only after an approved unit normalization; reject incompatible units and preserve the entered value during display. | Controlled unit catalogue, conversion precision and canonical-unit policy require approval; planned only. |

| NJ-CAT-013-03 | DB-013 | A changed definition preserves the prior version, unit, choices and affected values; an unresolved invalid conversion prevents activation. | Versioned snapshots and conversion approval |
| NJ-PRI-016-04 | DB-016 | Reject ambiguous overlapping scope matches rather than silently selecting a rule; retain the cost inputs and calculation in the proposal. | Blocked pending scope precedence and accounting treatment |
| NJ-PRI-017-03 | DB-017 | Excluded targets do not receive the same campaign's discount; apply eligible percentage discounts sequentially and retain the applied-rule snapshot. | Blocked pending owner approval of precedence, ordering and rounding |
| NJ-INV-018-07 | DB-018 | Reprocessing the same committed stock movement does not duplicate an alert; recovery above the threshold re-arms it for the next crossing. | Blocked pending available-stock projection and reset approval |

No case is marked passed. F-20 remains open; external advice and owner decisions are not replaced by this register.


## 10. Proposed historical snapshot and contract reconciliation

These are additional planned acceptance cases, not executed tests or approved policy. They map the order-placement contract and historical-read proposal to the catalogue and inventory decisions. F-20 remains open.

| Test ID | Decision | Expected result | Evidence / dependency |
|---|---|---|---|
| NJ-CAT-010-03 | DB-010 | Place an order with a selected chart revision; publish a newer revision and confirm the historical order still shows the purchased measurement subject, units and values. | Order snapshot and chart revisions; blocked pending snapshot schema approval |
| NJ-CAT-010-04 | DB-010 | Reject a new order snapshot with a chart revision or measurement subject inconsistent with the selected product; do not alter existing orders. | Contract validation and unchanged historical record; blocked pending approved validation rules |
| NJ-CAT-010-05 | DB-010 | Place an order when no applicable published chart exists; record explicit absence in the order snapshot and do not silently select an unrelated or retired chart. | Order snapshot and server-side chart resolution evidence; exact payload shape and retention remain under review; planned only. |
| NJ-CAT-010-06 | DB-010 | Change the published chart during checkout; the order must use one consistent revision for validation and snapshot creation or fail safely for a fresh attempt. | Concurrent placement/publication evidence and immutable order snapshot; concurrency contract remains open; planned only.
| NJ-PRI-016-05 | DB-016 | Read an existing order after a price change; return the purchased price and recorded calculation inputs rather than recalculating from current rules. | Order snapshot, price history and API response; blocked pending approved snapshot fields |
| NJ-PRI-017-04 | DB-017 | After a campaign expires or changes, return the original applied-rule and exception snapshot on the historical order. | Order and promotion history; blocked pending approved promotion and exception policy |
| NJ-PRI-017-05 | DB-017 | When multiple eligible campaigns apply, use only an explicitly approved campaign-ordering and tie-break policy; if no unambiguous approved order exists, do not silently choose one. Preserve each applied campaign and its calculation in the order snapshot. | Owner-approved ordering, tie-break and intermediate-rounding policy; order rule snapshot; planned only. |
| NJ-INV-018-08 | DB-018 | Reconcile accepted receipt quantities to the stock movement and API response; retries do not create a second movement. | Receipt, movement ledger and response; blocked pending approved receipt transition and stock projection |
| NJ-INV-018-09 | DB-018 | Keep a receipt in_progress while any received units remain unclassified; block transition to inspected until accepted + damaged + rejected equals received for every line. No unclassified or damaged/rejected quantity enters sellable stock. | Per-line quantity reconciliation, blocked transition and stock ledger; planned only. |

The cases do not establish implementation, provider, accounting or legal compliance. No case is passed; all unresolved prerequisites and owner decisions remain open.


## Acceptance cases for owner-approved DB-011–013 decisions — planned, not executed

| Test ID | Requirement | Planned acceptance case | Evidence required / status |
|---|---|---|---|
| NJ-CAT-011-04 | DB-011 | Configure the permitted category hierarchy depth; accept a hierarchy within the configured bound and reject a hierarchy beyond it without creating cycles or orphaning existing category assignments. | Configuration, boundary tests and before/after hierarchy evidence; numeric bounds and setting authority details remain to be specified; planned only. |
| NJ-CAT-011-05 | DB-011 | Attempt to lower the configured depth below the depth of the existing category tree; reject the setting change until an explicit restructuring plan is approved. Existing categories, product assignments and URLs remain unchanged. | Before/after hierarchy, blocked configuration change and owner-approved restructuring evidence; depth-count convention and URL/SEO policy remain open; planned only. |
| NJ-CAT-012-07 | DB-012 | Confirm that a child category does not silently inherit attribute definitions, required flags, values or defaults from its parent; explicitly assigned shared attributes apply only to their declared categories. | Category/attribute fixtures and explicit membership rules; shared-group storage and applicability design remain open; planned only. |
| NJ-CAT-013-04 | DB-013 | Create a new attribute-definition version while preserving the prior definition and historical product/variant values; verify historical records remain interpretable after a later definition change. | Versioned definition and historical-value snapshots; conversion, invalid-value handling and activation evidence remain open; planned only. |
| NJ-CAT-013-05 | DB-013 | Change an option label, unit or validation rule in a new revision; historical product/variant values still display using the prior revision's meaning, labels and unit, while new values use the approved revision. | Immutable revision evidence, value-to-revision linkage or equivalent snapshot, and before/after displays; storage model and migration remain unapproved; planned only. |

These cases translate the owner's documentation decisions into planned verification. They do not approve a numeric depth limit, shared-group schema, conversion policy or implementation, and they have not been executed.


## Additional acceptance cases — DB-011 product URL, sharing and availability decision (planned, not executed)

The following cases operationalise the owner-approved DB-011 customer behaviour. They do not settle the remaining route, redirect, ranking or retention details and are not execution evidence.

| NJ-CAT-011-06 | DB-011 | Change a product's primary/additional category and confirm its permanent public product URL remains unchanged and resolves the exact product. | Before/after category assignment, stable public URL and public product response; planned only. |
| NJ-CAT-011-07 | DB-011 | Open a shared product URL while signed out; confirm the exact public product opens without login and exposes only public product data. | Anonymous request and response projection; planned only. |
| NJ-CAT-011-08 | DB-011 | Verify every listed product exposes native Share and always-available Copy link actions; verify copy remains usable when a destination app is absent from the device/browser share menu. | Device/browser share-menu and copied-link evidence; app availability is platform-dependent; planned only. |
| NJ-CAT-011-09 | DB-011 | Open an old product URL for a product still in stock; confirm normal product presentation and ordering regardless of listing age. | Stable URL, in-stock availability and successful orderability evidence; planned only. |
| NJ-CAT-011-10 | DB-011 | For out-of-stock, discontinued and fault-withdrawn products, confirm the same URL resolves, the correct pop-up and persistent page status appear, ordering is disabled, and same-category close-price in-stock alternatives are offered or the main shop fallback is shown. | Separate fixtures for each unavailable state, persistent status, disabled order action, alternatives/fallback and API state; close-price tolerance/ranking remain to be specified; planned only. |
| NJ-CAT-011-11 | DB-011 | Change a category page URL and confirm the old category URL permanently redirects to the new URL without changing any product's permanent URL. | Old/new category URL, redirect and unchanged product URL evidence; redirect status/chain policy remains to be specified; planned only. |


## Focused reconciliation clarification — DB-010 and DB-015–018 (23 December 2026)

The following controls resolve cross-document ambiguity without closing outstanding policy or evidence gates:

- **DB-010:** product-specific chart override and immutable published versions are accepted at documentation level. Exact order snapshot payload, retention, precision/unit representation and concurrent checkout/publication semantics remain open. Planned snapshot cases remain unexecuted.
- **DB-015:** action matrix examples do not establish configurable assignments, scopes, delegation or exceptions. Those require explicit owner approval and auditable evidence. No access-control/RLS assessment is claimed here.
- **DB-016:** category defaults and explicit product overrides for target/minimum margin are approved. Numeric values, global fallback, effective-period overlap, cost allocation, suggested-price rounding and written accountant validation remain open.
- **DB-017:** only the stacking-policy field is approved. Earlier sequential discount examples in the design/workflow/API are historical and superseded as launch policy. Combination permission/default, campaign order/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority remain open.
- **DB-018:** receipt quantity classification and accepted-only posting requirements are documented; full stock-count/ledger reconciliation, discrepancy authority, alert event/deduplication/reset/re-arm, threshold-change trigger, replenishment approval and supplier/import evidence remain open. Test descriptions of a proposed re-arm behaviour do not approve it.

No planned test is represented as executed. No professional, security or audit gate is closed.

## DB-011 and DB-017 test-row precedence correction — 23 December 2026

The planned rows above are retained for traceability, but their older expected-result wording is subject to these controlling clarifications:

- **DB-011:** The product URL, public sharing/viewing, unavailable-state, alternatives/fallback and permanent category-redirect policies are owner-approved. NJ-CAT-011-03/05 remain blocked only on their technical hierarchy/redirect details; they must not report the approved URL/redirect policy itself as unresolved.
- **DB-017:** NJ-PRI-017-02/03 must not be executed as written because they assume approved stacking/discount precedence or sequential application. The owner approved only the existence of a stacking-policy field. These rows remain blocked/planned until combination permission/default, campaign ordering/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority are explicitly approved. Do not treat their current expected results as approved requirements or pass criteria.
- **DB-018:** NJ-INV-018-05/07 describe a proposed crossing/re-arm behaviour only. They remain blocked pending explicit alert lifecycle, deduplication, reset/re-arm and threshold-change policy; test wording is not owner approval.

No test is executed or passed by this note.


## DB-011 final owner-policy approval and supersession — 23 December 2026

The Business Owner approved the exact consolidated DB-011 policy now recorded in DECISIONS.md. This later decision supersedes earlier wording that category depth is configurable without a numeric maximum and earlier wording that product URL format, hierarchy bounds or alternative-ranking priority were still awaiting owner policy decisions.

Controlling policy: product URLs use `/products/product-name-ID`; the unique product ID is permanent and independent of product name/category; old product-name URLs permanently redirect to the current canonical URL; category depth is at most three levels including the top-level category; sharing uses the native device/browser share menu with Copy link always available; public product viewing requires no login; unavailable products retain their URL, disable ordering and show the approved pop-up plus persistent status wording; and up to eight in-stock alternatives are ranked by category relevance, then product type or brand relevance, then closest price. If no suitable alternatives exist, link to the main shop page.

Still-open technical specification only: slug normalization/ID representation, redirect status and canonical/chain mechanics, discontinued/fault-withdrawn record retention, API availability-state mapping, multiple-category matching, exact price tolerance and tie-breaking. Do not describe the newly approved policy points as unresolved owner decisions. Tests remain planned/unexecuted. This note does not authorise implementation, migration, professional-gate closure, independent assurance or merge of PR #132.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 2. Published chart versions

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. Checkout and publication concurrency

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Snapshot retention

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 7. Implementation and verification boundary

This policy defines required behaviour, not a specific database storage format, JSON payload structure, transaction implementation or migration. Implementation must demonstrate correct override precedence, immutable versions, complete interpretable snapshots, explicit chart absence, safe concurrent-change handling and retention consistent with the approved order-retention policy. Tests are planned and must be executed before implementation readiness is claimed.

Remaining technical specification and evidence work includes the concrete snapshot representation and serialization, precision/unit encoding, transaction/concurrency implementation and approved order-retention schedule. These are not grounds to weaken the approved customer/order-history behaviour. No tests are represented as executed or passed. No professional advice or independent assurance is claimed.



## Controlling owner-decision and evidence status — 23 December 2026

This additive status note takes precedence over earlier summaries or row wording in this document wherever they conflict. Earlier material is retained as history; no source lines or files are removed by this clarification.

- **DB-010:** The Business Owner approved the consolidated size-chart policy: product-specific override precedence; immutable published versions; self-contained per-order-item purchase-time snapshots; explicit no-applicable-chart state; checkout revalidation/customer review after chart changes; and snapshot retention at least as long as the corresponding order. Remaining work is technical specification of serialization, precision/unit encoding and transaction/concurrency implementation, plus the approved order-retention schedule and applicable professional/legal advice. Tests remain planned and unexecuted.
- **DB-011:** The Business Owner approved permanent product URLs in `/products/product-name-ID`, immutable product IDs, permanent redirects from old product-name slugs, maximum three-level category depth including the top level, native Share plus always-available Copy link, anonymous public product viewing, unavailable-product URL/status/orderability behaviour, and up to eight in-stock alternatives ranked by category relevance, then product type/brand relevance, then closest price. Remaining work is technical specification of slug/ID handling, redirect status/canonical/chain mechanics, withdrawn-record retention, API state mapping, multiple-category matching and exact price tolerance/tie-breaking.
- **DB-012:** Explicit applicability is required; parent-child categories do not silently inherit attribute definitions, required flags, values or defaults. Typed values, stable option keys and declarative allow-listed conditional rules are the baseline. Unit catalogue/canonical comparison unit, compatibility/conversion precision and rounding, translation coverage/fallback, shared-group representation and cross-category applicability remain open.
- **DB-013:** Versioned history and impact preview are approved requirements. An integer version counter alone is insufficient; immutable prior definition meaning and historical value interpretation must be preserved. Revision/value linkage or equivalent snapshots, conversion mapping, invalid-value disposition and activation evidence remain open.
- **DB-014:** AI-generated product descriptions remain deferred; no launch workflow or provider is approved.
- **DB-015:** Exact owner-configurable action assignments, scope, delegation, exceptions and audit evidence remain open. Independent qualified security/access-control review is required. No access-control/RLS file or policy has been assessed or changed by this clarification.
- **DB-016:** Margin is a percentage, not markup. Category-level target/minimum margins are defaults; explicit product-level values override them for that product. Numeric percentages, effective-period end/overlap, cost allocation, suggested-price rounding and written accountant advice remain open.
- **DB-017:** Only the existence of a `stacking_policy` field is approved. No default, permission to combine campaigns, sequential application, campaign ordering/tie-break, inclusion/exclusion precedence, intermediate rounding or below-floor exception authority is approved. Historical sequential-discount examples are not launch policy; affected tests must remain blocked until the required decisions exist.
- **DB-018:** Available stock is `on_hand - reserved - damaged`. Receipt classification, cumulative PO quantity control, evidenced over-delivery exceptions, accepted-only idempotent stock posting, dispute handling and terminal closure are documented. Durable alert identity/deduplication/reset/re-arm/threshold-change behaviour, full stock-count/ledger reconciliation, discrepancy authority, replenishment approval and supplier/import/title/customs/accounting evidence remain open.

The canonical test traceability register contains 130 distinct test-row definitions with no duplicate definitions. All remain planned or blocked; none is executed or passed. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. No implementation, migration, security/RLS review, professional advice, test execution, gate closure or merge is claimed or authorised by this note.


## DB-012 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-012 policy proposed for review. This approval is recorded append-only and controls over any earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### B. Evidence provenance and verification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### C. Document integrity, versions and preservation

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Business relationship and traceability

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### E. Import, customs and landed-cost safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Retention, legal holds and disposal

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### G. Retrieval, access and disclosure

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### H. Audit, reconciliation and operational safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### I. Technical boundaries

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.
