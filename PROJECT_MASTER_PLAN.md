# Controlling programme-status addendum — 24 December 2026

**Current main baseline:** `646f7300d3cc5574f75fcc30a31f4fb02c5e0421`, after PR #143. PRs #142 and #143 are merged; PR #144 is the append-only canonical status correction currently open. PRs #145–#147 are prepared Stage 6 traceability/source/marketplace inventories and remain open/unmerged. Earlier references to PR #136 or PRs #133–#135 as the latest status synchronization are historical and superseded for current status by this addendum.

**Current disposition:** Stage 6 remains in progress; Audit Areas 1–18 are focused documentary passes only. Phase 4 preparation exists, but implementation has not started or been authorised. F-12/F-20 and LTI-001–LTI-007 retain their existing open/conditional status. The 135 test definitions remain planned; none is executed or passed.

**New evidence work:** PR #145 records the 54 DB-specific test cases missing separate requirement-index links; PR #146 inventories DB-001–DB-048 source references without claiming substantive verification; PR #147 enumerates the 123 M2 decisions without claiming the complete marketplace impact map. None is merged or a completion declaration.

---

# NollyJolly — Master Delivery and Documentation Plan

**Current status (24 December 2026):** See [canonical project status](PROJECT_STATUS.md) for the live phase, audit, finding and external-gate baseline. PRs #133–#135 are merged; PR #136 records the post-merge status reconciliation. Stage 6 final audit and Business Owner close-out approval remain pending. Phase 3 follow-up remains controlled. Phase 4 preparation documentation exists, but Phase 4 implementation has not started and is not authorised.

## 1. How to use this plan

The 17 phases below describe the eventual delivery roadmap. They are **not permission to begin coding**. The current work is a documentation programme: complete and approve the design, operational, legal-validation, security, testing and release documents for all relevant phases first.

- Work sequentially and preserve explicit approval gates.
- Complete documentation for each phase before treating its design as settled.
- Keep one canonical source for each subject and link to it from other documents rather than maintaining conflicting copies.
- Record open questions as verification items; do not invent answers.
- No application code, production database objects, live integrations, VPS purchase, DNS changes or deployment during the documentation-only programme unless the owner separately authorizes a specific action.
- No implementation phase begins until the complete documentation programme has passed cross-document review and the owner explicitly approves the transition.

## 2. Current phase status

**Current business baseline:** NollyJolly launches as a sole-owner, single-vendor store operated by Punam Kumari Chaudhary and the developer. The future marketplace-seller facility is an approved owner direction for documentation, disabled at launch and subject to legal/provider authorisation and explicit activation approval. Initial business capital is NPR 200,000. Supported payment methods are COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer, with QR support required for each method subject to provider/bank verification. Chinese and Indian suppliers are to be instructed to dispatch through a Nepal-authorized import freight company; its legal import/title role remains unverified. See `DECISIONS.md` and `docs/business/DISCOVERY.md` for the canonical details.

| Phase | Subject | Documentation status | Implementation status |
|---|---|---|---|
| 1 | Business discovery and MVP scope | **Completed and approved** — canonical Phase 1 baseline exists; supplementary Phase 1 detail gaps remain explicitly tracked in Stage 6 and do not silently reopen the approved baseline | No application implementation authorised |
| 2 | Architecture and technical design | **Completed and approved** — canonical architecture exists | No application implementation authorised |
| 3 | Database and backend design | **Approved logical design baseline; Phase 3 follow-up in progress** — 99-table design (93 approved 18 December 2026 plus 6 approved 22 December 2026), RLS, API and workflows were approved as design artifacts; Audit Area 14's payment-state and goods-receipt constraint clarifications and other recorded gaps remain subject to controlled review | No SQL/database implementation authorised |
| 4 | Authentication and accounts | **Preparation documentation drafted** — see [Phase 4 Authentication & Accounts Preparation](docs/authentication/PHASE_4_AUTHENTICATION_PREPARATION.md). D-005's approved baseline is Supabase Auth with phone OTP and email, plus optional Google sign-in. The exact password/passwordless policy and detailed flow remain subject to LTI-002, project-specific provider evidence and explicit owner approval | Not started — no Phase 4 implementation authorised |
| 5 | Storefront | **Partially documented** — storefront, catalogue, content and SEO requirements exist; detailed release acceptance and content workflows need reconciliation | Deferred — implementation gate remains closed pending documentation approval |
| 6 | Cart, checkout and orders | **Documented foundation** — Phase 3 domain, workflow, API and data design exist; COD/payment and acceptance gaps remain | Deferred — implementation gate remains closed pending documentation approval |
| 7 | Nepal payments | **Documented, conditional** — payment lifecycle and reconciliation design exist; LTI-001/LTI-004 and provider/QR verification remain open | Deferred — implementation gate remains closed pending final documentation and provider approval |
| 8 | Inventory, suppliers and logistics | **Documented foundation** — inventory, procurement, landed-cost and delivery designs exist; import/title chain, courier/POD and SKU evidence remain open | Deferred — implementation gate remains closed pending documentation approval |
| 9 | Owner/admin dashboard | **Partially documented** — roles, permissions, operational workflows and API foundations exist; screen-level workflows and acceptance remain incomplete | Deferred — implementation gate remains closed pending documentation approval |
| 10 | Security hardening | **Stage 5 security documentation completed and approved** — SECURITY, Threat Model, RLS, incident and privacy controls exist; technical verification remains future work | Deferred — implementation security tests have not run |
| 11 | Nepal legal and compliance | **Stage 5 legal/compliance documentation completed and approved** — checklist, product compliance and LTI registers exist; LTI-001–007 and external professional evidence remain open | Deferred — implementation gate remains closed; legal/operational gates block affected releases |
| 12 | Marketing and growth | **Partially documented** — SEO, content and marketing principles exist; campaign, referral and consent workflows need detailed scope | Deferred — implementation gate remains closed pending documentation approval |
| 13 | Notifications and support | **Documented foundation** — notification, privacy, support and grievance requirements exist; providers, templates and case workflow reconciliation remain open | Deferred — implementation gate remains closed pending documentation approval/provider verification |
| 14 | Analytics and reporting | **Partially documented** — reporting and privacy/access foundations exist; metric definitions, report catalogue and acceptance criteria remain open | Deferred — implementation gate remains closed pending documentation approval |
| 15 | Performance and reliability | **Stage 5 operational/reliability documentation completed** — deployment, monitoring, backup/restore and incident plans exist; measurable thresholds/provider recovery evidence remain open | Deferred — implementation gate remains closed; no infrastructure or recovery tests executed |
| 16 | Testing and QA | **Stage 5 QA documentation completed and approved** — Test Strategy and release checks exist; requirement-to-test traceability and executed evidence remain open | Deferred — no application tests have been executed |
| 17 | Launch and operations | **Stage 5 release/operations documentation completed and approved** — Runbook, Responsibility Matrix, Provider Due Diligence and Release Readiness exist; two-person staffing details, provider/legal evidence and rehearsals remain open | Deferred — no launch has been authorised |

Canonical approved records:
- Phase 1 business baseline: `docs/business/DISCOVERY.md`.
- Phase 2 architecture: `docs/architecture/ARCHITECTURE_DESIGN.md`.
- Phase 3 database/backend design: `docs/database/DATABASE_BACKEND_DESIGN.md` (approved and merged through PR #5; design only).
- Project-wide operating instructions: `PROJECT_MASTER_PROMPT.md`.

## 3. Documentation consolidation stages

1. **Master prompt alignment — completed.** Reconcile the controlling project instructions with approved decisions and the documentation-first rule.
2. **Business discovery and requirements consolidation — completed.** Make the approved Phase 1 baseline complete and canonical; reconcile README, master plan and decision register; list unresolved business/legal/provider verification items.
3. **Architecture and technical documentation consolidation — completed.** Reconcile architecture summaries, topology, infrastructure assumptions, environments, integration boundaries, costs, reliability and deployment direction with the approved architecture document.
4. **Database and backend design — completed and approved (documentation only).** The reconciled design pack was approved and merged to `main` through PR #5 on 18 December 2026. No implementation was authorized.
5. **Security, legal, operations, deployment and testing documentation — completed and approved (documentation only).** Consolidate security/privacy, Nepal legal validation, operational workflows, incident response, deployment, backup/restore, QA, accessibility, performance and launch readiness. Canonical working documents include `SECURITY.md`, `docs/security/THREAT_MODEL.md`, `docs/privacy/DATA_GOVERNANCE.md`, `docs/privacy/RETENTION_SCHEDULE.md`, `docs/compliance/NEPAL_CHECKLIST.md`, `docs/compliance/PRODUCT_COMPLIANCE_REGISTER.md`, `docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md`, `docs/operations/RUNBOOK.md`, `docs/operations/RESPONSIBILITY_MATRIX.md`, `docs/operations/PROVIDER_DUE_DILIGENCE.md`, `docs/operations/INCIDENT_RESPONSE.md`, `docs/operations/BACKUP_RESTORE.md`, `DEPLOYMENT.md`, `docs/testing/TEST_STRATEGY.md` and `docs/operations/RELEASE_READINESS.md`; progress and verification are tracked in `docs/STAGE_5_RECONCILIATION_LOG.md`.
6. **Full cross-document audit and final approval — in progress.** PR #18–#43 are merged, including focused Stage 6 documentary passes through Audit Area 18 and subsequent project-control baseline synchronizations. PR #41 is not a new audit area; PR #43 added the canonical project status and proposed release-priority matrix, including the targeted BIZ-FUTURE-SELLER/LTI-007 supplement. Audit Areas 1–18 are completed focused documentary passes only; this is not final programme approval. The current recursive `main` tree contains 45 Markdown files (20 December 2026, after PR #43). Earlier counts are historical measurements: Area 12 checked 43 Markdown files and 403 relative file-target links with zero missing targets; Area 13 found no inline fragment references; Area 15 found no reference-style Markdown definitions or raw HTML anchor/href/src syntax in the 43-file review baseline. External URL availability, generated heading IDs and rendered navigation remain unchecked. Phase 3 retains its approved logical design baseline with follow-up reconciliation in progress; Phase 4 has not started. F-01–F-21 remain open, including deliberately open F-12 and F-20; LTI-001–LTI-007 and external evidence gates remain open/conditional. Continue evidence-led cross-document review and obtain explicit Business Owner approval before coding.

## 4. Eventual 17-phase delivery roadmap

1. **Business Discovery & MVP Scope** — products, customers, pricing/margins, suppliers, landed cost, delivery, policies, competitors, budget, KPIs and launch plan. Exit document: `docs/business/DISCOVERY.md`. Completed and approved.
2. **Architecture & Technical Design** — topology, environments, integrations, cost model, threat model and final decisions. Exit document: `docs/architecture/ARCHITECTURE_DESIGN.md`. Completed and approved.
3. **Database & Backend Design (documentation only)** — logical domain model, ERD, typed data dictionary, constraints/indexes, RLS/permissions, state machines, API contracts, webhook/jobs, storage, migration/seed/backup/rollback strategy and test design. Documentation completed and approved through PR #5; no SQL migrations, database objects or application code were created.
4. **Authentication & Accounts** — customer login/recovery, staff roles, permissions and session security.
5. **Storefront** — responsive home, categories, search, product pages, media and SEO.
6. **Cart, Checkout & Orders** — server-calculated totals, stock checks, order lifecycle and confirmation.
7. **Nepal Payments** — COD reconciliation and approved gateways using current official documentation.
8. **Inventory, Suppliers & Logistics** — stock ledger, purchase orders, import batches, landed cost, delivery zones and dispatch.
9. **Owner/Admin Dashboard** — simple catalogue, order, stock and approval workflows.
10. **Security Hardening** — authorization/RLS tests, rate limits, secrets, dependencies, logging and recovery.
11. **Nepal Legal & Compliance** — validate business, tax, consumer, privacy, e-commerce, import and payment obligations with qualified local professionals.
12. **Marketing & Growth** — SEO, content, campaigns and measurable acquisition experiments.
13. **Notifications & Support** — email/SMS/approved messaging, FAQs, tickets and escalation.
14. **Analytics & Reporting** — sales, margin, stock, delivery and customer reports with privacy controls.
15. **Performance & Reliability** — load tests, caching, media optimization, monitoring, backups and restore drills.
16. **Testing & QA** — end-to-end, devices/browsers, accessibility, security and operational rehearsal.
17. **Launch & Operations** — controlled launch, rollback, support, monitoring, reconciliation and review.

## 5. Phase exit and definition of done

For each phase, maintain:
- Approved scope, assumptions, exclusions and acceptance criteria.
- Canonical design and operating documents.
- Dependencies, risks, cost assumptions and unresolved verification items.
- Security, privacy, legal and data-integrity review where relevant.
- Change history and links to affected documents.
- Actual test/check evidence when implementation is eventually authorized.

A phase is complete only after deliverables are reviewed, gaps are disclosed and the Business Owner explicitly approves completion. Approval of an individual design document does not by itself authorize implementation or public launch.

## 6. Current restrictions

Until the full documentation programme is complete and explicitly approved:
- Do not start application coding.
- Do not create or alter production database objects.
- Do not connect live payment, courier, messaging or other business integrations.
- Do not purchase or activate hosting, change DNS or deploy infrastructure.
- Do not treat planning estimates, provider listings or legal checklists as verified facts.
- Do not reopen approved discovery decisions without new evidence or a clearly identified gap.


### Conditional future marketplace-seller capability

Document the future verified-business marketplace-seller capability as a separate post-launch, legally gated workstream. It is not part of initial launch implementation. Its discovery and legal/provider requirements are documented, but detailed seller workflows, schema/API, security/privacy, accounting, commission and settlement specifications must be completed and approved before implementation is considered. No marketplace-seller facility may be activated merely because it exists in the website roadmap.


## Current PR #132 and Phase 4 readiness checkpoint — 23 December 2026

This dated addendum is the current status snapshot; earlier dated roadmap and reconciliation entries are retained as historical records and are not silently rewritten.

- PR #132 is open, unmerged and not a draft. The current head is `c97444fcca2edfcac7208f4cc889c0ab75e17455`. The comparison against `main` reports 440 commits ahead and 0 behind; the PR tree diff is 17 documentation files, 14,175 additions and 31 line-level deletions. No file is deleted. The 31 line-level replacements were previously confirmed by the Business Owner for retention. The large commit count is a history/review consideration and must not be mistaken for 440 changed files.
- The latest cross-document review records 99 catalogue tables and 135 unique canonical test-row definitions. All 135 test rows remain planned or blocked; none is executed or passed.
- DB-010–DB-018 owner-policy reconciliation is complete only for the decisions explicitly approved. Physical schema and database-source verification, DB-018-T01–T15 technical dependencies, API/concurrency specifications, implementation verification and test execution remain open as recorded in the canonical design and source-verification documents.
- F-12 and F-20 remain open. LTI-001, LTI-004 and LTI-005 remain open. Required Nepal legal/accounting advice, supplier/import-chain verification, retention decisions and independent qualified security/access-control review have not been supplied or completed. No such review or assurance is claimed.
- GitHub currently reports `mergeable: true`, but there are no submitted PR reviews, no inline review threads and no commit status checks reported. This is not substantive approval.
- Phase 4 remains not started and is not authorised by this PR. This checkpoint does not approve implementation, migrations, integrations, test execution, security/RLS changes, closure of external gates or merging. The Business Owner retains the merge decision and must give separate explicit instruction.


### Snapshot sequencing note — 23 December 2026

The readiness checkpoint above was appended as a new commit to this same PR, so its stated head SHA, ahead count and addition count describe the immediately preceding snapshot. Use the live PR metadata for current commit identifiers and counts; the substantive readiness conclusions and open gates remain unchanged. This note preserves the earlier checkpoint as historical evidence.
