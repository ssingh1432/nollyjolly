# NollyJolly — Canonical Project Status

**As of:** 20 December 2026  
**Repository baseline:** `main` after PR #43, merge commit `6c76798dd2c0de2678dd3c6702cddfffdba10812`.

This file is the single current status summary. Detailed requirements, approved decisions, audit evidence, and legal/provider records remain authoritative in their respective subject documents. Historical PR summaries and dated audit baselines must not be treated as the current status.

## Current phase and programme state

- **Phase 1 — Business Discovery:** approved.
- **Phase 2 — Architecture & Technical Design:** approved.
- **Phase 3 — Database & Backend Design:** logical design baseline approved by the Business Owner on 18 December 2026. Controlled documentary follow-up and cross-document reconciliation remain in progress. Audit Area 14 identified an ambiguous expired-payment-attempt terminal rule against delayed-provider-success reconciliation and a missing explicit CHECK requirement for `goods_receipts.receipt_state` in the data dictionary/constraint catalogue. These require controlled review; they do not authorise a silent amendment to the approved baseline.
- **Phase 4 — Authentication & Accounts:** not started. D-005 approves Supabase Auth as the provider direction only. Detailed account, role, session and authentication design has not commenced. LTI-002 remains open; passwordless-first remains a proposal.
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

1. Present the proposed domain-level [Release Priority Matrix](docs/RELEASE_PRIORITY_MATRIX.md) to the Business Owner for review and explicit prioritisation. It remains a proposal; no requirement is dropped or downgraded by inference.
2. Use a concise minimum-launch feature summary to support the owner discussion. Any L1/L2 boundary or scope decision remains subject to explicit Business Owner approval.
3. Plan a separate evidence-led classification of DB-001–DB-230 as launch, later or future. The 230 decisions must be reviewed individually; a schema-table keyword scan is not a substitute and no decision is reclassified by inference.
4. Pursue written professional advice for LTI-001 in parallel with planning; this is an owner action, not a documentation-only closure task.

No Audit Area 19 is created by the release-priority planning deliverable. A new audit area should be defined only if a distinct substantive audit gap is identified.

## Work restrictions

Documentation and controlled review only. No application code, SQL, migrations, database objects, live integrations, infrastructure, DNS, provider configuration, deployments, test execution or launch work is authorised by this status record. Do not change approved Phase 1–3 decisions without explicit owner direction and a controlled evidence-backed amendment. Coding remains blocked pending complete documentation reconciliation and explicit Business Owner approval.
