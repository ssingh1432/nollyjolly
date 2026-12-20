# NollyJolly — Master Delivery and Documentation Plan

**Current status (20 December 2026):** Phase 1 Business Discovery, Phase 2 Architecture and Phase 3 Database & Backend design are completed and approved. Stage 4 was merged through PR #5. The initial Stage 5 documentation baseline was merged through PR #6 (merge commit `edd322697d7c5e81779b92c48b781b955008f507`). Stage 5 completion was reviewed and merged through PR #7 (merge commit `c09c7e5d1505c3926002b960ca4232177f622d15`). Stage 6 full cross-document audit and final approval are in progress. PR #8 corrected the Stage 6 audit baseline; PR #9 merged the LTI-001 to LTI-006 technical resolution proposal (merge commit `3aa43a92cae8a5cd8458cf78c2f3c73ce7b3635e`); PR #10 synchronized the project status and Stage 6 audit (merge commit `8de36d445a5c61aa5171752937c7141497fef794`); PR #11 merged the initial system-wide traceability audit and central [Requirements Traceability Matrix](docs/REQUIREMENTS_TRACEABILITY_MATRIX.md) (merge commit `ee30c431b4e54b7a24616354f2e54e5048ad686a`). PR #13 merged the initial 39-row [Requirements Completeness Audit](docs/REQUIREMENTS_COMPLETENESS_AUDIT.md) (merge commit `fb47dc2d1e3bb2c9a32856e2e79dee841ef56c2f`). PR #14 aligned owner/team/payment documentation; PR #15 aligned terminology, roles and LTI-007; PR #16 merged the next cross-document corrections. The PR #16 merge commit `a6af247128315a16ab7c4bef7a18d4d59e0626d5` and the 41-document count remain historical audit baselines. The initial repository-wide navigation pass and initial row-by-row documentary review are also historical, not current verification. PR #25 completed Audit Area 7, PR #26 completed Area 8, PR #27 completed Area 9, PR #28 completed Area 10, PR #29 (merge commit `95896041bd46d95e630527b19a36feb0591cbbfd`) completed Area 11, and PR #30 (merge commit `f30cbe26a03351645c05b09e5d4332c44ae0d7cb`) completed Area 12; PR #31 (merge commit `22d28bc22f2c07eff205320b0b49628c1c724f7d`) synchronized that baseline; and PR #32 (merge commit `78d3c1d8dd7e6df1441f62899a7a8a6842c4d670`) completed Audit Area 13; PR #33 (merge commit `37ef3186a757c39512664ac3408da362a5e7f73a`) synchronized the merged Area 13 baseline. Audit Areas 1–13 are completed focused documentary passes, not final programme approval. Audit Area 14's fresh state-machine/schema-constraint parity recheck is recorded in the current proposed change set. The Area 12 repository-wide Markdown file-target scan checked 43 Markdown files and 403 relative Markdown file-target links, with zero missing targets. The Area 13 inline Markdown fragment-reference inventory checked 43 Markdown files and found zero inline Markdown links containing fragment identifiers; inline heading-anchor target validation was therefore not applicable. External-URL availability remains unchecked. F-01–F-21 remain open as recorded; F-12 and F-20 remain deliberately open. LTI-001–LTI-007 and external evidence gates remain open/conditional. The complete documentation set must be consolidated, reconciled, reviewed and explicitly approved before any application coding begins.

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
| 3 | Database and backend design | **Completed and approved as logical design only** — 93-table design, RLS, API and workflows documented | No SQL/database implementation authorised |
| 4 | Authentication and accounts | **Documented foundation** — Master Prompt, architecture, Auth/RLS/API/privacy/security docs; LTI-002 and provider evidence remain open | Deferred — implementation gate remains closed pending final documentation approval |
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
6. **Full cross-document audit and final approval — in progress.** PR #8 through PR #33 are merged, including the Stage 6 focused passes through Audit Area 13. Audit Area 14's fresh state-machine/schema-constraint parity recheck is proposed in the current review change. PR #11's navigation scan and PR #13's 41-document count are historical measurements only, not fresh repository-wide results. PR #25 completed Audit Area 7, PR #26 completed Audit Area 8, PR #29 completed Audit Area 11, PR #30 completed Audit Area 12 and PR #32 completed Audit Area 13. Audit Area 9 now checks the requirements-completeness finding register against the current matrix; F-01–F-21 remain open as recorded, with F-12 and F-20 deliberately open. Continue subject-level cross-document review, retain all professional/provider gates, and obtain explicit Business Owner approval before coding.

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
