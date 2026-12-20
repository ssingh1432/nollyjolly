# NollyJolly — Canonical Project Status

**As of:** 20 December 2026  
**Status last reconciled:** after PR #46 (20 December 2026); owner scope directions recorded in a separate reviewable decision/impact document.

This file is the single current status summary. Detailed requirements, approved decisions, audit evidence, and legal/provider records remain authoritative in their respective subject documents. Historical PR summaries and dated audit baselines must not be treated as the current status.

## Current phase and programme state

- **Phase 1 — Business Discovery:** approved.
- **Phase 2 — Architecture & Technical Design:** approved.
- **Phase 3 — Database & Backend Design:** logical design baseline approved by the Business Owner on 18 December 2026. Controlled documentary follow-up and cross-document reconciliation remain in progress. Audit Area 14 identified an ambiguous expired-payment-attempt terminal rule against delayed-provider-success reconciliation and a missing explicit CHECK requirement for `goods_receipts.receipt_state` in the data dictionary/constraint catalogue. These require controlled review; they do not authorise a silent amendment to the approved baseline.
- **Phase 4 — Authentication & Accounts:** not started. D-005 approves Supabase Auth as the provider direction only. Detailed account, role, session and authentication design has not commenced. LTI-002 remains open; passwordless-first remains a proposal.
- **Owner scope direction (20 December 2026):** advanced customer-facing catalogue search is approved for initial-release planning. COD is intended for launch subject to written LTI-001/LTI-004 advice and an explicitly approved coordinated Phase 3 amendment. Marketplace capability is directed to be included as a complete default-off capability behind one owner-controlled master switch; this is a proposed change to the current single-vendor Phase 3 design and is not yet incorporated into or approved as a Phase 3 amendment. See [Business Owner Scope Decisions and Impact Assessment](docs/business/OWNER_SCOPE_DECISIONS_AND_IMPACT_ASSESSMENT.md).
- **Stage 5 documentation:** completed and merged as a documentation deliverable; this is not evidence of deployed controls.
- **Stage 6 — Full Cross-Document Audit and Final Approval:** in progress. Audit Areas 1–18 are completed focused documentary passes only. PR #42 completed Area 18. Final Stage 6 disposition and explicit Business Owner approval remain pending.

## Requirements and verification status

- Current Requirements Traceability Matrix: 41 requirement rows.
- Requirement-to-test index: 41 matching requirement mappings.
- Planned test catalogue: 77 unique test IDs, all mapped in the current index.
- Mapping parity does not establish complete acceptance criteria, implementation, execution, pass status or accepted evidence.
- No application exists and no tests have been executed.

## Protected findings and external gates

- F-01–F-21 remain open as recorded. F-12 and F-20 remain deliberately open and must not be closed without explicit Business Owner direction and supporting evidence.
- LTI-001–LTI-007 remain open/conditional. External legal, accounting, customs, government, product, courier, bank and provider evidence remains outstanding as recorded.
- LTI-001 COD customer-payment versus courier-remittance conflict remains blocked pending written Nepal counsel/accountant disposition and an explicit Business Owner-approved coordinated Phase 3 amendment. Documentation alone cannot resolve it.
- BIZ-FUTURE-SELLER / LTI-007 remains a future marketplace-seller capability, disabled at launch. It does not alter the approved single-vendor Phase 3 schema and requires all legal, government, provider/bank, tax/accounting, commercial, contractual, design, test and owner-activation gates before implementation or activation.

## Current planning work

1. Reconcile the Business Owner's 20 December scope directions through the [owner scope decision and impact assessment](docs/business/OWNER_SCOPE_DECISIONS_AND_IMPACT_ASSESSMENT.md); its marketplace and search impacts require focused follow-up before the release matrix is finalised.
2. Prepare a separate marketplace Phase 3 impact map and a focused BIZ-007 advanced-search specification. Do not silently amend the approved Phase 3 baseline.
3. Reconcile the proposed [Release Priority Matrix](docs/RELEASE_PRIORITY_MATRIX.md) against the owner's directions while preserving all legal, security and provider gates.
4. After scope and impact reconciliation, classify DB-001–DB-230 individually in evidence-led batches; preserve original wording and approval status and do not reclassify by inference.
5. Pursue written professional advice for LTI-001 and LTI-004 in parallel; advice and any required Phase 3 amendment remain external-evidence and owner-approval gates.

No Audit Area 19 is created by the release-priority planning deliverable. A new audit area should be defined only if a distinct substantive audit gap is identified.

## Work restrictions

Documentation and controlled review only. No application code, SQL, migrations, database objects, live integrations, infrastructure, DNS, provider configuration, deployments, test execution or launch work is authorised by this status record. Do not change approved Phase 1–3 decisions without explicit owner direction and a controlled evidence-backed amendment. Coding remains blocked pending complete documentation reconciliation and explicit Business Owner approval.
