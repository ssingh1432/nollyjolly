> **Read [ROADMAP.md](../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# NollyJolly — Requirements Completeness Audit

**Status:** Initial row-by-row review completed; findings require reconciliation and approval.  
**Review date:** 19 December 2026  
**Repository baseline:** `main` at `ed4ca09fe2c60649718eda476706463c4b682a59`  
**Scope:** Historical initial review of 39 requirement rows in `docs/REQUIREMENTS_TRACEABILITY_MATRIX.md`. Subsequent PR #16 documentation added the supplemental `BIZ-FUTURE-SELLER` and `LTI-007` rows; the current matrix therefore contains 41 rows. The original 39-row review count is preserved as a historical result.  
**Authority:** Review record only. This document does not amend approved business decisions, Phase 3 specifications, legal interpretations or implementation authority.

> **Important:** “Reviewed” does not mean “complete”, “legally approved”, “externally verified”, “implemented” or “tested”. No code, SQL, migration, integration, infrastructure or deployment work is authorised by this audit.

## 1. Executive result

All 39 matrix rows received an initial source-by-source documentary review:

| Requirement group | Reviewed | Result |
|---|---:|---|
| Business / functional | 20 / 20 | Foundations exist, but multiple specifications and external dependencies remain open |
| Architecture | 2 / 2 | Direction is consistent; environment/provider verification remains open |
| Security | 4 / 4 | Governance and control designs exist; implementation and red-team evidence remain open |
| Privacy | 1 / 1 | Conditional on legal interpretation, retention approval and provider evidence |
| Operations | 3 / 3 | Operating, provider and recovery plans exist; named ownership and operational evidence remain open |
| Quality assurance | 3 / 3 | Test strategy exists; no implementation tests have run |
| Legal-to-technical impacts | 6 / 6 | All six remain open; none is legally closed |
| **Total** | **39 / 39** | **Initial documentary review complete; documentation programme not complete** |

The matrix currently records seven requirement groups, not six.

### Repository status verified for this review

- PR #4 is closed and was **not merged**.
- PR #11 is merged; merge commit `ee30c431b4e54b7a24616354f2e54e5048ad686a`.
- PR #12 is merged; merge commit and current `main` baseline: `ed4ca09fe2c60649718eda476706463c4b682a59`.
- PR #12 is a documentation status reconciliation. It does not establish that the 39 requirements are complete.

## 2. Review method and limitations

For each row, the review compared its stated requirement and maturity against the cited canonical business, architecture, database, API, access-control, privacy, security, operations, legal and testing documents where relevant.

The review distinguished:
1. **Documentary coverage:** the requirement is represented in a canonical source.
2. **Specification completeness:** the required fields, states, permissions, workflows, interfaces and acceptance criteria are precise and consistent.
3. **External evidence:** professional advice, provider contracts, licences, merchant eligibility, product evidence or other real-world proof exists.
4. **Implementation verification:** configured systems and executed tests demonstrate the requirement.

This was a documentary review of repository content. It did not constitute a Nepal legal/accounting opinion, provider verification, live URL audit, database execution, application test, penetration test, accessibility audit, load test or recovery exercise.

## 3. Requirement-by-requirement findings

### 3.1 Business / functional requirements

| ID | Review conclusion | Findings / remaining gate |
|---|---|---|
| BIZ-001 | **Documentary coverage consistent** | Single-vendor Nepal retail, Kathmandu Valley launch coverage and NPR are aligned across Discovery, decisions, architecture and domain model. Business registration and actual courier coverage remain external launch gates. |
| BIZ-002 | **Partially specified** | Product/variant/attribute/translation/media foundations exist. The SKU-level compliance evidence record, reviewer/approval/expiry linkage and relationship between compliance state and publication state are not defined clearly in the launch data model. Language-specific media metadata and category media-limit enforcement need clarification. Acceptance tests need translation, compliance-gating and media-limit cases. |
| BIZ-003 | **Mapped; commercial rules open** | Pricing, landed cost, price history, promotions and coupons are modelled. Margin formulas, thresholds and discount ceilings remain owner decisions. Workflow language requiring approvers for changes needs reconciliation with nullable approval fields in price records/history. |
| BIZ-004 | **Conditional** | Supplier, purchase order, receipt and landed-cost foundations exist. The importer-of-record/title-transfer chain is not selected or professionally confirmed. The supplier model does not clearly distinguish importer, customs agent and freight forwarder or model the chosen title/contract evidence chain. |
| BIZ-005 | **Strong foundation; gaps remain** | Variant/warehouse stock, reservations, movements, receipts, transfers and counts are specified. Availability excludes quarantined/other blocked quantities, but the balance projection explicitly models on-hand, reserved and damaged only. Low-stock alert thresholds and their SKU/warehouse source are not defined. |
| BIZ-006 | **Core design covered; conditional** | Supabase Auth, verified contacts, customer-owned records, guest checkout and scoped guest-order access are specified. LTI-002 remains open; the exact email verification/account-linking release contract and provider evidence need closure. |
| BIZ-007 | **Mapped; scope mismatch found** | Launch keyword search/filtering is distinguished from later advanced discovery in architecture, but the API describes keyword/semantic search together. Split launch and future semantic-search contracts. Wishlist, comparison, bundles and recommendations remain future capabilities requiring full workflows, data, privacy and tests. |
| BIZ-008 | **Mapped; LTI-001 dependency** | Checkout revalidation, atomic order/reservation creation, idempotency, immutable snapshots, changes/cancellation and partial fulfilment are specified. COD payment discharge/order completion remains inconsistent pending LTI-001. Workflow payment-status examples omit `remitted_pending_receipt`, which is present in the data dictionary CHECK constraint. |
| BIZ-009 | **Known COD conflict; provider gates open** | Payment attempts/events, webhook controls, refunds and COD reconciliation are modelled. LTI-001 blocks the COD order-payment projection. Gateway/courier selection, merchant eligibility and provider-specific callback contracts are unverified; LTI-004 invoice/tax advice remains open. |
| BIZ-010 | **Conditional; evidence gap** | Delivery zones/rates, courier registry, shipments and tracking events exist. A dedicated proof-of-delivery evidence model and verification/retention/access rules are not explicit. Courier tracking/exception API, failed attempt, refusal, return-to-origin and redelivery/cost rules need detail. No courier is selected. |
| BIZ-011 | **Conditional; statutory controls incomplete** | Returns, inspections, warranty, refunds and complaints are represented. The complaint model does not explicitly support separate business and Department grievance clocks. Refund data does not explicitly model the applicable seven-day deadline and verified customer receipt/evidence. LTI-003/004 and counsel/accountant confirmation remain open. |
| BIZ-012 | **Foundation only** | Order/payment documents, supplier costs and landed-cost allocations exist. The wider general ledger, chart of accounts, posting rules, general expenses, budgets, fixed assets, cash-flow and profitability reporting are not a complete launch data model; several are future capabilities. Accountant-approved fiscal/tax rules remain open. |
| BIZ-013 | **Security foundation; operations incomplete** | Actor, permission, scope, approval and staff lifecycle concepts exist. Final role bundles, permission grants, thresholds and delegation are not approved. Full owner/admin dashboard workflows, queues and reporting are not specified; HR is future scope. |
| BIZ-014 | **Core policy covered; provider/template details open** | Saved language, consent, marketing separation, quiet hours, restrained frequency, outbox and deduplication are covered. Explicitly prohibit disabling/delaying essential transactional/security notices while allowing marketing opt-out and non-essential preferences. Providers, sender identities and approved templates remain open. |
| BIZ-015 | **Future capability; detailed design missing** | Logical future records and limited question/support endpoints are identified. Verified-purchase review eligibility, review/Q&A lifecycle, moderation, appeals, community conduct, live-agent handoff and protection of legitimate negative reviews need full specification. |
| BIZ-016 | **Roadmap mapped; release specification missing** | SEO direction includes sitemap, robots, canonical URLs, redirects, multilingual URLs and hreflang. Engineering contracts are missing for SSR, Product/Offer structured data, Merchant Center feed, AI crawler policy, publishing workflow, referral/consent and abandoned-cart campaigns. |
| BIZ-017 | **Governance mapped; agents not implementation-ready** | Master Prompt, RLS, privacy and threat model establish least privilege, untrusted content, read-only default, approval, audit and kill switch. Each agent still needs its own tool/data permission matrix, prompt/evaluation set, failure controls, limits and acceptance evidence. |
| BIZ-018 | **Foundation mapped; reporting design incomplete** | Private reporting views, privacy-filtered aggregates and export controls are described. Metric formulas, dashboard layouts, reconciliation rules, role-specific visibility, export catalogue, freshness and performance criteria are missing. |
| BIZ-019 | **Future scope clearly identified** | HR/payroll, recruitment, fleet, multi-location, contracts, insurance and other enterprise modules are consistently treated as future scope, not launch requirements. Each needs a separate module specification before entering a release. |
| BIZ-020 | **Conditional; API and external evidence gaps** | Data minimisation, consent, customer rights, retention, deletion, legal holds and cross-border review are covered. `data_subject_requests` exists in the dictionary but customer-rights API endpoints are not specified. Retention schedule is proposed, not approved; provider locations/contracts/subprocessors remain unverified. |

### 3.2 Architecture, security, privacy, operations and QA

| ID | Review conclusion | Findings / remaining gate |
|---|---|---|
| ARCH-001 | **Approved direction consistent** | Master Prompt, Architecture Design and Architecture Summary agree on Next.js/React/TypeScript/Tailwind, Node.js, modular monolith, Supabase PostgreSQL/Auth, R2, Cloudflare, Linux VPS and GitHub. Hostinger plan, Supabase region/plan and Caddy-vs-Nginx remain verification/selection gates; LTI-002 affects Auth. |
| ARCH-002 | **Design mapped** | Separate development/staging/production, synthetic test data, secrets outside Git, ordered migrations, CI, manual production approval and rollback are specified. No environments or infrastructure have been provisioned; no release workflow has been tested. |
| SEC-001 | **Table-assignment design verified** | Independent comparison found 93 data-dictionary tables and 93 unique RLS appendix assignments, with no missing or extra table names. These are intended policy classes/grant outcomes, not implemented SQL policies. Exact grants/RLS expressions and negative tests remain future gates. |
| SEC-002 | **Governance mapped** | Threat Model TH-10/TH-11 and the Master Prompt address untrusted content, tool allow-lists, least privilege, reader/action separation, approval and kill switch. Agent-specific red-team corpus, evaluation thresholds and denied-action evidence are not complete or run. |
| SEC-003 | **Design mapped; external provider details open** | Server-derived amounts, signature verification, durable inbox, idempotency, outbox, retries, reconciliation and financial approval are specified. Exact provider event/signature schemas, merchant onboarding and LTI-001 COD projection remain open. A full automated fraud engine is not specified. |
| SEC-004 | **Design mapped** | Threat response, escalation, credential/session revocation, offboarding, dependency patching, secret rotation, monitoring and risk acceptance are documented. Exercises, live alert configuration and technical evidence remain unperformed. Counsel must finalise transaction-suspension/public-notice procedure. |
| PRIV-001 | **Conditional** | Privacy, consent, retention and customer rights are documented. Customer-rights API, approved retention schedule, cross-border provider evidence and LTI-002 written interpretation remain open. |
| OPS-001 | **Proposed operating model** | Responsibility Matrix and Runbook define roles, dual control, routines and escalation. Named role holders, deputy, emergency contacts, staffing, operating hours and final role-name/RACI alignment require owner approval. |
| OPS-002 | **Conditional** | Due diligence, provider failure, portability, exit and cost controls are specified. Provider plans/contracts/regions/pricing and regulated merchant/courier evidence are not all selected or verified. |
| OPS-003 | **Recovery design mapped** | Backup scope, encrypted/independent copies, 30-day target, monthly restore tests, conditional one-hour RPO and eight-hour RTO are specified. No provider capability, backup job, restore test or measured recovery time is verified. |
| QA-001 | **Test design with requirement-level IDs; execution pending** | The new Requirement-to-Test Traceability Register assigns stable IDs across BIZ, ARCH, SEC, PRIV, OPS, QA and LTI requirements and specifies preconditions, expected outcomes, accountable roles and evidence types. No implementation tests have run; coverage review and release-specific test evidence remain outstanding. |
| QA-002 | **Targets mapped** | WCAG 2.2 AA, Nepali/English/Hindi, Android-first, supported iOS/desktop/HarmonyOS and slow-network testing are specified. Component acceptance catalogue, confirmed device/version matrix and actual accessibility tests are missing. |
| QA-003 | **Targets mapped; measurable limits incomplete** | LCP/INP/CLS/API targets and monitoring/degradation requirements exist. Percentiles, test population, geography, device/network profile, error budget, traffic assumptions, exact rate limits/quotas and spend thresholds remain undefined. |

### 3.3 Legal-to-technical impacts

| ID | Review conclusion | Required closure |
|---|---|---|
| LTI-001 | **Known conflict — amendment blocked** | Written counsel/accountant interpretation of authorised courier collection; owner-approved coordinated change to payment projection, order completion, COD lifecycle, API and tests. |
| LTI-002 | **Conditional — Auth choice not approved** | Written legal/security interpretation of Directive 2082 section 5(1), provider encryption evidence and explicit owner decision. Passwordless-first remains a proposal. |
| LTI-003 | **Conditional — grievance design incomplete** | Counsel confirms clock calculation, holidays, start event and escalation; model separate business and Department cases, timestamps, due dates, statuses and written outcomes; rehearse. |
| LTI-004 | **Conditional — invoice/refund controls incomplete** | Accountant confirms invoice/receipt format, numbering, tax/VAT/e-invoice authority, COD receipt role and seven-day refund trigger/calculation; update data model and tests. |
| LTI-005 | **Conditional — importer model unresolved** | Counsel/customs/accountant selects lawful Model A or B for each sourcing/product route; prove title, customs, tax, permits and contracts. NollyJolly remains customer-facing seller. |
| LTI-006 | **Conditional — update process incomplete** | Counsel/Department confirms field scope, 48-hour public-platform and seven-day portal triggers, outlet/warehouse classification and downtime evidence; assign owner/deputy and track each update with evidence. |

## 3.4 Current-matrix scope note

The original row-by-row review above remains a historical review of 39 rows at the recorded baseline. Later additions brought the current Requirements Traceability Matrix to 41 rows, including BIZ-FUTURE-SELLER and LTI-007. Those two later rows were not part of the original 39-row review. The Stage 6 Audit Area 9 register check does not claim to be a new row-by-row completeness review of all 41 current rows.

## 4. Consolidated cross-document findings

The following findings should be treated as the working reconciliation register. They are grouped to avoid creating duplicate issues for the same root cause.

| Finding | Affected requirements | Canonical documents to reconcile | Required disposition |
|---|---|---|---|
| F-01 COD customer payment vs courier settlement | BIZ-008, BIZ-009, SEC-003, QA-001, LTI-001 | Commerce Workflows, Data Dictionary, API Contracts, Test Strategy, Runbook, LTI Resolution Design | Obtain professional interpretation; approve one state/projection model; update all affected documents together. |
| F-02 Payment-state enum mismatch | BIZ-008, BIZ-009, LTI-001 | Data Dictionary, Commerce Workflows, API Contracts, Tests | Include/justify `remitted_pending_receipt` consistently in state examples, transition rules and API projections. |
| F-03 SKU compliance evidence and lifecycle | BIZ-002, BIZ-004 | Product Compliance Register, Schema Catalog, Data Dictionary, API, RLS, Test Strategy | Define SKU-level evidence records, reviewer, decision, expiry, source, access, publication gate and acceptance cases. |
| F-04 Pricing approval semantics | BIZ-003 | Discovery, Decisions, Commerce Workflows, Data Dictionary, RLS | Resolve which changes require approval and make workflow, nullable fields and constraints agree. |
| F-05 Importer/agent/title chain | BIZ-004, LTI-005 | Discovery, Product Compliance Register, Supplier Model, Data Dictionary, Provider Due Diligence, Contracts | Obtain professional selection of Model A/B; model parties, documents, title/risk transfer and evidence. |
| F-06 Inventory blocked/quarantine and low-stock policy | BIZ-005 | Commerce Workflows, Data Dictionary, Schema, Standards, Runbook, Tests | Define blocked quantity representation/projection and per-SKU/warehouse reorder threshold source and alert behaviour. |
| F-07 Search release-scope mismatch | BIZ-007 | Architecture Design, API Contracts, Master Prompt, Test Strategy | Separate launch keyword search from future semantic search and align route contract. |
| F-08 Proof-of-delivery and delivery exceptions | BIZ-010 | Data Dictionary, API, Commerce Workflows, Provider Due Diligence, Retention, Tests | Define POD evidence, validation, privacy/retention, provider API, failed delivery, refusal, RTO and redelivery costs. |
| F-09 Statutory grievance clocks | BIZ-011, LTI-003 | LTI Register/Resolution, Data Dictionary, API, Runbook, Responsibility Matrix, Tests | Model business and Department clocks separately; confirm day-counting and evidence with counsel. |
| F-10 Invoice and seven-day refund controls | BIZ-011, BIZ-012, BIZ-009, LTI-004 | Data Dictionary, Workflows, API, Runbook, Retention, Tests | Accountant confirms fiscal rules and refund trigger; add deadline and successful customer receipt evidence. |
| F-11 General accounting scope | BIZ-012 | Master Prompt, Schema Catalog, Data Dictionary, Domain Model, API, Finance Workflows | Decide launch versus later scope; if launch, define ledger, accounts, posting, expenses, budgets, assets and reports. |
| F-12 Role catalogue and owner interface | BIZ-013, OPS-001 | RLS, API, Responsibility Matrix, Runbook, Master Prompt | Area 2 clarifies Business Owner approval and Developer execution/provisioning boundaries, but final role bundles, exact grants/scopes, routine/material thresholds, delegation, owner/admin dashboard workflows and route-by-route permission/RLS/test evidence still require explicit approval. |
| F-13 Essential notification protection | BIZ-014 | Data Dictionary, Workflows, Data Governance, API, Tests | Explicitly disallow disabling essential transactional/security notices; preserve marketing opt-out and non-essential controls. |
| F-14 Reviews, UGC and moderation | BIZ-015 | Schema Catalog, Data Dictionary, API, Privacy, RLS, Workflows, Tests | Specify verified-purchase rules, moderation, appeals, negative-review protection, Q&A and support/community lifecycle. |
| F-15 SEO, feed and AI crawler policy | BIZ-016 | Master Prompt, Architecture, API, CMS/content design, Privacy, Tests | Specify SSR, Product/Offer data, Merchant feed, price/stock/shipping sync, bot policy, multilingual publishing and campaign consent. |
| F-16 Agent-specific AI controls | BIZ-017, SEC-002 | Master Prompt, Threat Model, RLS, Data Governance, Schema, Tests | Define per-agent identity, tool/data scope, prompts, injection tests, evaluations, failure/cost limits and approvals. |
| F-17 BI/reporting definitions | BIZ-018 | Architecture, Schema, RLS, API, Runbook, Privacy, Tests | Define metrics, formula lineage, dashboards, permissions, exports, freshness and reconciliation. |
| F-18 Customer data rights API | BIZ-020, PRIV-001 | Data Governance, Data Dictionary, API, RLS, Retention, Tests | Define request, identity verification, status, decision, completion and provider propagation endpoints. |
| F-19 Business-change compliance tracking | LTI-006, OPS-001 | LTI Resolution, Runbook, Responsibility Matrix, Release Readiness, Schema/API | Define a controlled change record with both deadlines, affected fields, owner/deputy, portal/public evidence and downtime handling. |
| F-20 Test traceability and measurable non-functional criteria | QA-001, QA-002, QA-003 | [Requirement-to-Test Traceability Register](testing/REQUIREMENT_TEST_TRACEABILITY.md), Test Strategy, Integration Design, Release Readiness, Requirements Matrix | Stable requirement-linked test IDs and planned cases are now documented. F-20 remains open for owner review, coverage refinement, exact device/assistive matrix, performance percentiles/population, traffic, rate/cost limits, evidence-owner approval and later executed results. |
| F-21 Provider and recovery evidence | ARCH-001, ARCH-002, OPS-002, OPS-003, SEC-004 | Deployment, Provider Due Diligence, Integration Design, Backup/Restore, Incident Response | Verify actual plans, contracts, regions, costs, recovery capabilities, contacts, backup/restore and incident exercises. |

## 5. Required reconciliation sequence

Do not edit approved Phase 3 specifications piecemeal. Use the following controlled order:

1. **Professional/legal decisions:** close or formally disposition LTI-001 through LTI-007 with written evidence and Business Owner acceptance. The original PR #9 proposal pack covers LTI-001 through LTI-006; LTI-007 is the later future marketplace-seller gate.
2. **Business rules:** settle pricing approvals, inventory policy, delivery/POD, notification policy, release scope and accounting scope.
3. **Canonical model changes:** update domain model, schema catalogue, typed data dictionary, constraints, RLS, workflows and API as one coordinated design change set.
4. **Operational/privacy alignment:** update provider contracts/evidence, responsibility, runbooks, privacy, retention, incident and release documents.
5. **Acceptance-test alignment:** add test IDs and expected outcomes for every requirement and every reconciled finding.
6. **Cross-document audit:** rerun table/field parity, state/enum parity, API/workflow, permission/RLS, privacy/retention, terminology, link and requirement/test traceability checks.
7. **Owner review:** present unresolved decisions and evidence explicitly; obtain approval of the consolidated documentation pack.
8. **Implementation gate:** only after the user explicitly approves the completed documentation programme may implementation planning begin.

## 6. Current completion decision

**The 39-row initial documentary review is complete. The documentation programme is not complete and must not yet be declared complete.**

Reasons:
- Several material cross-document gaps and one known COD legal/technical conflict remain.
- LTI-001 through LTI-007 are all still open; no item is legally closed.
- Provider and business evidence is outstanding.
- Some future capabilities have only roadmap or placeholder-level design.
- Acceptance tests have not been assigned comprehensive requirement-level IDs or executed.
- No implementation, provider, security, accessibility, performance or recovery evidence exists.

**No approved Phase 3 design has been silently changed by this review. No coding, SQL, migration, integration, infrastructure, DNS or deployment work has been performed or authorised.**

## 7. Source documents reviewed

Primary sources included:
- `docs/REQUIREMENTS_TRACEABILITY_MATRIX.md`
- `PROJECT_MASTER_PROMPT.md`, `PROJECT_MASTER_PLAN.md`, `DECISIONS.md`
- `docs/business/DISCOVERY.md`
- `docs/architecture/ARCHITECTURE_DESIGN.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`
- `docs/database/DATABASE_BACKEND_DESIGN.md`, `DOMAIN_MODEL.md`, `SCHEMA_CATALOG.md`, `CORE_COMMERCE_DATA_DICTIONARY.md`, `INDEX_AND_CONSTRAINT_CATALOG.md`, `ACCESS_CONTROL_RLS.md`, `COMMERCE_WORKFLOWS.md`, `INTEGRATIONS_STORAGE_TESTING.md`, `STANDARDS.md`
- `docs/api/API_CONTRACTS.md`
- `docs/security/THREAT_MODEL.md`, `SECURITY.md`
- `docs/privacy/DATA_GOVERNANCE.md`, `RETENTION_SCHEDULE.md`
- `docs/compliance/NEPAL_CHECKLIST.md`, `PRODUCT_COMPLIANCE_REGISTER.md`, `LEGAL_TECHNICAL_IMPACT_REGISTER.md`, `LTI_RESOLUTION_DESIGN.md`
- `docs/operations/RESPONSIBILITY_MATRIX.md`, `RUNBOOK.md`, `PROVIDER_DUE_DILIGENCE.md`, `BACKUP_RESTORE.md`, `INCIDENT_RESPONSE.md`, `RELEASE_READINESS.md`
- `docs/testing/TEST_STRATEGY.md`



## 8. Subsequent Business Owner instruction — import dispatch route

After the initial PR #13 review baseline, the Business Owner clarified the intended operating route: NollyJolly will instruct suppliers in China and India to dispatch goods through a Nepal-authorized import freight company. This clarifies the intended shipping route but does **not** close the BIZ-004 or LTI-005 finding. The freight company's current authorization, legal role, importer-of-record/customs-declarant status, title-transfer point, invoice/tax chain, product-category authority and contracts still require qualified Nepal review. The earlier Model A/Model B alternatives remain legal structures for professional assessment, not a selected legal conclusion.


## Owner clarification — future seller facility (conditional, disabled at launch)

The Business Owner clarified that the website may contain a future facility for Nepal-registered businesses (including retailers and local suppliers) to apply as sellers. This does not change the launch model: NollyJolly launches as a single-vendor store and seller registration/listing/checkout/settlement functions remain disabled. The future model is NollyJolly-managed checkout and collection, owner-approved seller listings and seller-proposed prices, a disclosed agreed commission, and net seller settlement to a verified bank account after applicable delivery/refund/dispute/reconciliation checks. Legal classification, required government registration/authorisation, payment-provider permissions, tax/accounting treatment, seller contracts, commission rate and payout schedule remain open gates. The owner has approved this direction for documentation only; it is not implementation or activation approval.


## 9. Supplementary cross-document audit after PR #16

The following two requirement rows were added after the historical 39-row review: **BIZ-FUTURE-SELLER** (owner-approved future marketplace-seller capability, disabled at launch) and **LTI-007** (the legal/provider/activation gate for that capability). They are now included in the 41-row Project Requirements Traceability Matrix. This supplement does not close the original F-01–F-21 findings or any LTI item.

| Supplemental ID | Current status | Required closure |
|---|---|---|
| LTI-007 | **Open and gated — future marketplace-seller facility disabled at launch** | Written legal classification and exact government authorisation; tax/accounting treatment; provider/bank approval for the exact customer collection, custody and settlement flow; marketplace-seller agreements and customer disclosures; separate detailed workflow/data/API/security/privacy/test design; explicit Business Owner activation approval. All six commercial decisions remain open. |

| Finding | Cross-document issue | Audit disposition |
|---|---|---|
| F-22 | The Master Prompt contained a second, obsolete responsibility model that described an “AI Engineer Assistant” as a project role and duplicated the Business Owner/GitHub authority sections. | Removed the obsolete duplicate block. The first, current two-person model remains authoritative: Business Owner and Developer / Technical Lead; AI and GitHub are tools, not team members or approvers. |
| F-23 | The BIZ-FUTURE-SELLER row was outside the Markdown table in the Project Requirements Traceability Matrix; the initial completeness audit and release-readiness checklist did not include LTI-007. | Corrected the matrix placement; added LTI-007 to the supplemental completeness record and a separate future activation/release gate. The six marketplace commercial/legal decisions remain open. |
| F-24 | Stage 4 and Stage 5 reconciliation logs incorrectly described historical PR #4 as still open/conflicted. | Corrected against GitHub: PR #4 is closed and was not merged; PR #5 is the approved replacement. |
| F-25 | Privacy, API, workflow and access-control descriptions still implied separate finance, support, marketing or operations personnel despite the two-person core-team decision. | Clarified that Business Owner and Developer / Technical Lead are the only core-team roles. Permission domains remain functional scopes, not assumed staff positions; any future delegation requires explicit appointment and scoped permissions. |
| F-26 | Future marketplace-seller provider and lifecycle tests were not separately called out in the integration and QA plans. | Added conditional pre-activation test requirements for seller verification, listing/price approval, customer collection, commission/discount accounting, refunds/chargebacks/reserves, verified-bank payout, reconciliation, access isolation and audit. These are specifications only and depend on the six open decisions and LTI-007 evidence. |

**Supplementary review status:** These documentary corrections were merged in the earlier Stage 6 follow-up. They remain a historical record of the BIZ-FUTURE-SELLER/LTI-007 traceability addition and conditional test-planning corrections. They do not change approved Phase 1–3 design decisions, resolve F-01–F-21, close LTI-001–LTI-007, establish external evidence or authorise implementation.


## 10. Stage 6 Audit Area 9 — register-level reconciliation (19 December 2026)

The F-01–F-21 consolidated findings remain open as recorded. The Stage 6 Audit Area 9 check compared the finding register with the current matrix and linked requirement-to-test register; it did not re-review every canonical subject document or establish closure evidence. F-12 and F-20 remain deliberately open. Later matrix additions BIZ-FUTURE-SELLER and LTI-007 are outside the original 39-row review baseline. The current matrix contains 41 rows; a fresh row-by-row review of all 41 remains outstanding.

No finding is closed, downgraded or reclassified by this check. Proposed controls, partial documentation, planned tests and historical scans are not acceptance or execution evidence. LTI-001–LTI-007 and external evidence gates remain open/conditional. Stage 6 remains in progress.


## 11. Stage 6 Audit Area 10 — 41-row traceability reconciliation (19 December 2026)

This pass reconciles the current 41-row Project Requirements Traceability Matrix against the requirement-to-test index and planned test-case catalogue. It supplements, but does not rewrite or misrepresent, the historical 39-row content review in Sections 1–3.

- 41 unique requirement rows are present in the matrix.
- The test index contains the same 41 requirement IDs exactly once.
- The test catalogue contains 77 unique planned test cases.
- The BIZ-FUTURE-SELLER index entry previously used a range phrase. It is now expanded to NJ-SELLER-01, NJ-SELLER-02, NJ-SELLER-03, NJ-SELLER-04 and NJ-SELLER-05.
- All 77 indexed test IDs match one catalogue entry; no missing or orphan cases remain.
- A targeted check of the matrix found 268 internal Markdown file-target references and no missing target files. Heading anchors, external URL availability and repository-wide links were not checked.

### 11.1 Current 41-row disposition register

| Requirement ID | Current matrix disposition | Planned test IDs | Evidence status |
|---|---|---|---|
| BIZ-001 | **Mapped — design only.** Verify registered legal entity, address, listing and actual delivery coverage before launch. | NJ-BIZ-001-01, NJ-BIZ-001-02 | Planned specification only; no execution evidence. |
| BIZ-002 | **Foundation mapped; detailed design required** for category-specific attributes, moderation, supplier feeds and each launch SKU. | NJ-BIZ-002-01, NJ-BIZ-002-02 | Planned specification only; no execution evidence. |
| BIZ-003 | **Mapped — design only; commercial formulas remain open.** Product-level margin and discount caps must be approved from actual costs. | NJ-BIZ-003-01, NJ-BIZ-003-02 | Planned specification only; no execution evidence. |
| BIZ-004 | **Conditional / external evidence open.** Supplier dispatch through a Nepal-authorized import freight company is the approved logistics direction; importer-of-record/title/invoice/customs model and category permits still require qualified Nepal review before stock purchase/listing. | NJ-BIZ-004-01, NJ-BIZ-004-02 | Planned specification only; no execution evidence. |
| BIZ-005 | **Mapped — design only.** Acceptance tests are specified; none have been executed against a live database. | NJ-BIZ-005-01, NJ-BIZ-005-02, NJ-BIZ-005-03 | Planned specification only; no execution evidence. |
| BIZ-006 | **Conditional.** Supabase Auth is the approved identity platform; phone OTP/email with optional Google is the current baseline. Passwordless-first is a proposal only pending LTI-002 advice and owner approval. | NJ-BIZ-006-01, NJ-BIZ-006-02 | Planned specification only; no execution evidence. |
| BIZ-007 | **Foundation mapped; detailed design required.** Distinguish launch search/filter from later AI discovery features. | NJ-BIZ-007-01, NJ-BIZ-007-02 | Planned specification only; no execution evidence. |
| BIZ-008 | **Mapped — design only.** Critical concurrency/idempotency tests are specified, not run. | NJ-BIZ-008-01, NJ-BIZ-008-02, NJ-BIZ-008-03 | Planned specification only; no execution evidence. |
| BIZ-009 | **Known conflict — amendment blocked for COD.** Phase 3 payment projection waits for independent business receipt; LTI-001 proposes paid status on verified authorised courier collection. Do not implement this mapping until counsel/accountant evidence and owner-approved coordinated amendment. eSewa, Khalti, IME Pay, ConnectIPS and bank-transfer merchant/account eligibility, QR flows, fees, settlement and refund support remain unverified. | NJ-BIZ-009-01, NJ-BIZ-009-02, NJ-BIZ-009-03 | Planned specification only; no execution evidence. |
| BIZ-010 | **Conditional.** Courier, coverage, rates, contracts, collection proof, remittance SLA and legal agency status are not selected/verified. | NJ-BIZ-010-01, NJ-BIZ-010-02 | Planned specification only; no execution evidence. |
| BIZ-011 | **Conditional / external legal confirmation open.** Category policy and statutory counting/response details require qualified advice; separate business and Department grievance clocks must be represented. | NJ-BIZ-011-01, NJ-BIZ-011-02 | Planned specification only; no execution evidence. |
| BIZ-012 | **Foundation mapped; detailed accounting design and accountant approval required.** Tax, invoice numbering, e-invoice authority and statutory ledger treatment are not closed. | NJ-BIZ-012-01, NJ-BIZ-012-02 | Planned specification only; no execution evidence. |
| BIZ-013 | **Foundation mapped; detailed dashboard/HR module designs required** before those capabilities enter a release. | NJ-BIZ-013-01, NJ-BIZ-013-02 | Planned specification only; no execution evidence. |
| BIZ-014 | **Foundation mapped; provider selection, templates, consent and detailed preferences require completion.** Saved language preference must override browser suggestion; avoid notification fatigue. | NJ-BIZ-014-01, NJ-BIZ-014-02 | Planned specification only; no execution evidence. |
| BIZ-015 | **Foundation mapped; detailed workflows and moderation/appeal rules required** for each capability before implementation. | NJ-BIZ-015-01, NJ-BIZ-015-02 | Planned specification only; no execution evidence. |
| BIZ-016 | **Foundation mapped; detailed SEO/feed/marketing consent and campaign specs required.** | NJ-BIZ-016-01, NJ-BIZ-016-02 | Planned specification only; no execution evidence. |
| BIZ-017 | **Governance mapped; each agent/capability requires a separate permission, data, prompt-injection, evaluation, failure and approval specification.** No autonomous money/access/legal/production actions. | NJ-BIZ-017-01, NJ-BIZ-017-02 | Planned specification only; no execution evidence. |
| BIZ-018 | **Foundation mapped; metric definitions, dashboard specifications and export catalogue required.** | NJ-BIZ-018-01, NJ-BIZ-018-02 | Planned specification only; no execution evidence. |
| BIZ-019 | **Foundation mapped; detailed module specifications required.** These are not assumed launch scope. | NJ-BIZ-019-01 | Planned specification only; no execution evidence. |
| BIZ-020 | **Conditional; design gaps recorded in Stage 6 Audit Area 4.** Retention and Nepal legal/provider evidence remain open; dedicated customer-rights API routes are not specified, and the current `data_subject_requests` record is only a minimal logical anchor. NJ-BIZ-020-01/02 and NJ-PRIV-001-01/02 remain blocked. | NJ-BIZ-020-01, NJ-BIZ-020-02 | Planned specification only; no execution evidence. |
| BIZ-FUTURE-SELLER | **Future conditional — not implemented or authorised.** Complete legal classification, government registration/authorisation, provider approval, tax/accounting, contracts, workflow/data/API/security/privacy/test design and explicit owner activation approval before implementation or onboarding. | NJ-SELLER-01, NJ-SELLER-02, NJ-SELLER-03, NJ-SELLER-04, NJ-SELLER-05 | Planned specification only; no execution evidence. |
| ARCH-001 | **Approved direction.** Provider plan/region/pricing and deployment details remain verification gates. | NJ-ARCH-001-01 | Planned specification only; no execution evidence. |
| ARCH-002 | **Design mapped.** No environments or infrastructure have been provisioned. | NJ-ARCH-002-01, NJ-ARCH-002-02 | Planned specification only; no execution evidence. |
| SEC-001 | **Design approved.** Implementation negative tests and current Supabase-version validation remain future gates. | NJ-SEC-001-01, NJ-SEC-001-02 | Planned specification only; no execution evidence. |
| SEC-002 | **Governance mapped.** Red-team and implementation tests are not run. | NJ-SEC-002-01, NJ-SEC-002-02 | Planned specification only; no execution evidence. |
| SEC-003 | **Design mapped.** Provider signatures, exact event schemas and merchant onboarding remain open. | NJ-SEC-003-01, NJ-SEC-003-02 | Planned specification only; no execution evidence. |
| SEC-004 | **Design mapped; operational readiness conditional.** Two-person incident ownership and contact boundaries are clarified in Stage 6 Audit Area 5. Monitoring, alerting, rotation drills and incident exercises remain unconfigured/unexecuted; exact emergency access remains open under F-12. | NJ-SEC-004-01, NJ-SEC-004-02 | Planned specification only; no execution evidence. |
| PRIV-001 | **Conditional.** Retention schedule and Nepal legal interpretation require adviser approval. | NJ-PRIV-001-01, NJ-PRIV-001-02 | Planned specification only; no execution evidence. |
| OPS-001 | **Two-person model documented; launch coverage and rehearsal remain open.** Incident coordination and alternate contacts are clarified in Stage 6 Audit Area 5. Final role/grant approval remains subject to F-12; operating hours and external escalation contacts must be recorded and tested. | NJ-OPS-001-01 | Planned specification only; no execution evidence. |
| OPS-002 | **Conditional.** Providers/plans are not all selected, contracted or verified; exact SLAs, incident notice, support, recovery, export and exit evidence remain outstanding. | NJ-OPS-002-01 | Planned specification only; no execution evidence. |
| OPS-003 | **Design mapped; recovery capability unverified.** RPO/RTO are conditional targets only; no production backup job, independent recovery copy or measured restore exercise exists. Recovery grants remain subject to F-12. | NJ-OPS-003-01, NJ-OPS-003-02 | Planned specification only; no execution evidence. |
| QA-001 | **Test design with stable IDs added.** No application exists; no implementation tests have run. F-20 remains open pending owner review, non-functional measurement decisions and later execution evidence. | NJ-QA-001-01, NJ-QA-001-02 | Planned specification only; no execution evidence. |
| QA-002 | **Target mapped.** Accessibility and device tests await implementation. | NJ-QA-002-01, NJ-QA-002-02 | Planned specification only; no execution evidence. |
| QA-003 | **Target mapped.** No load test or live monitoring evidence exists. | NJ-QA-003-01, NJ-QA-003-02 | Planned specification only; no execution evidence. |
| LTI-001 | **Known conflict — amendment blocked.** Written counsel/accountant interpretation and owner-approved coordinated Phase 3 amendment required, including payment projection and order-completion semantics. | NJ-LTI-001-01 | Planned specification only; no execution evidence. |
| LTI-002 | **Conditional / design choice not approved.** Passwordless-first remains proposal only; counsel/security/provider evidence and owner decision required. | NJ-LTI-002-01 | Planned specification only; no execution evidence. |
| LTI-003 | **Conditional.** Counsel must confirm day-counting, holidays, start event and procedure; operational rehearsal required. | NJ-LTI-003-01 | Planned specification only; no execution evidence. |
| LTI-004 | **Conditional.** Accountant confirms fiscal invoice type, numbering, tax, e-invoice authority, COD documents and refund trigger/calculation. | NJ-LTI-004-01 | Planned specification only; no execution evidence. |
| LTI-005 | **Conditional.** Counsel validates importer model, title/customs evidence and contracts; customer statutory rights remain with seller. | NJ-LTI-005-01 | Planned specification only; no execution evidence. |
| LTI-006 | **Conditional.** Counsel/Department confirms field scope, warehouse/outlet classification, portal process and downtime evidence. | NJ-LTI-006-01 | Planned specification only; no execution evidence. |
| LTI-007 | **Open and gated.** Legal classification, government authorisation, tax/accounting treatment, marketplace-seller agreements, customer disclosures and written provider/bank approval for the exact collection/settlement flow remain unverified. Disabled at launch; no marketplace-seller implementation or activation until all evidence and explicit owner approval. | NJ-LTI-007-01 | Planned specification only; no execution evidence. |

### 11.2 Protected status and review limits

F-01–F-21 remain open as recorded; F-12 and F-20 remain deliberately open. The previously recorded F-22–F-26 corrections are unchanged. LTI-001–LTI-007 and all external evidence gates remain open/conditional. Planned test specifications are not execution evidence.

This is a row-level traceability/index integrity reconciliation informed by the historical 39-row content review. It is not a fresh content-level re-reading of every canonical subject document, legal/accounting/provider validation, implementation review or test execution. It closes no finding and does not authorise coding, deployment, launch or final Stage 6 approval.


## 12. Targeted supplementary content review — BIZ-FUTURE-SELLER and LTI-007 (20 December 2026)

**Review baseline:** `main` after PR #42 merge commit `12584d9a6432bf5f6afe393f31d567074e1e703c`.

**Scope:** Targeted content-level review of the two requirements added after the original 39-row review, plus material requirement/control changes recorded in PRs #30–#42 after 19 December. This supplements the historical 39-row review; it does not claim a new source-by-source review of all 41 rows.

### 12.1 BIZ-FUTURE-SELLER

The future marketplace-seller boundary is materially consistent across Business Discovery, Decision B-001, Architecture Design, Domain Model, Schema Catalogue, the LTI register/resolution design, Provider Due Diligence, Release Readiness, Test Strategy, Integration/Storage Testing and the Requirements Traceability Matrix:

- The approved launch remains single-vendor. The future facility is disabled and inaccessible at launch; the approved Phase 3 schema remains single-vendor.
- Future sellers must be eligible Nepal-registered businesses, verified before any application progresses to seller rights. Seller-submitted products/prices remain untrusted until Business Owner approval.
- Customer funds may be collected only through expressly authorised future marketplace arrangements. Existing single-vendor merchant/provider approval is not evidence of marketplace-fund custody or settlement permission.
- Seller payout, commission, discounts, refunds, chargebacks, reserves, reconciliation, privacy, consumer rights, fulfilment, audit and access isolation require separate approved controls and design.
- Six commercial/legal decisions remain open: commission percentage; commission calculation before/after discounts; promotional discount funding; payout schedule; refund/chargeback/reserve rules; and legal classification plus exact government authorisation.
- Release Readiness §12 contains a distinct future activation gate. No seller onboarding, listing, checkout, payment collection, payout, tables, APIs or workflows are authorised by the existing Phase 3 baseline.

**Disposition:** No material conflict found in the reviewed source documents. BIZ-FUTURE-SELLER remains a future, separately gated requirement, not initial single-vendor launch scope. This is a content-consistency finding, not legal or provider clearance.

### 12.2 LTI-007

The LTI register, LTI resolution design §LTI-007, Business Discovery, Decision Register, Architecture Design, Release Readiness, Integration/Storage Testing, Test Strategy and requirement/test index consistently require written Nepal legal/tax/accounting and relevant authority determinations, exact payment-provider/bank approval for the customer collection/custody/refund/settlement flow, approved seller agreements and disclosures, separate future design, all six commercial decisions, and explicit Business Owner activation approval.

The requirement-to-test register assigns NJ-LTI-007-01. The seller capability has five initial mapped cases, NJ-SELLER-01 through NJ-SELLER-05, including a launch-negative check that the feature remains unavailable. These are planned specifications only. Test Strategy §12 previously said the scenarios still needed unique IDs; that wording has been corrected to acknowledge the assigned IDs while preserving the need for detailed acceptance expansion against the future approved design. No test has been executed.

**Disposition:** LTI-007 remains open and gated. Its existence in the matrix, legal register or test index does not establish legal classification, government authorisation, provider approval, implementation or activation readiness.

### 12.3 Material post-19-December deltas reviewed

- PRs #30–#33 are project-control/status and audit chronology synchronisations; they do not change the substantive content of the two later requirement rows.
- PR #34 (Audit Area 14) recorded two Phase 3 documentary gaps relevant to launch planning: the expired-payment-attempt terminal rule is ambiguous against delayed-provider-success reconciliation, and `goods_receipts.receipt_state` lacks an explicit CHECK requirement in the data dictionary/constraint catalogue. PRs #35–#38 synchronised subsequent audit/status baselines; they did not amend the approved Phase 3 baseline.
- PRs #39–#41 reconcile project-control chronology and phase authority; they do not change the substantive BIZ-FUTURE-SELLER or LTI-007 requirements.
- PR #42 completed mapping parity (41/41 requirement mappings; 77 planned test IDs present) and selected cross-document corrections. It did not perform a full 41-row content review or establish test execution.

The proposed domain-level [Release Priority Matrix](RELEASE_PRIORITY_MATRIX.md) records these post-19-December Phase 3 follow-up items as controlled dependencies, not silent changes to approved design.

### 12.4 Limits and protected disposition

This targeted supplement does not repeat the original 39-row review, certify legal/provider interpretations, close F-01–F-21, close LTI-001–LTI-007, or establish launch readiness. F-12 and F-20 remain deliberately open. All planned test cases remain unexecuted. Stage 6 final audit and Business Owner approval remain pending. No implementation authority is created.
