# NollyJolly — Canonical Project Status

**As of:** 22 December 2026  
**Status last reconciled:** PRs through #131 are merged; the numbered DB-001–DB-230 inventory is present, but individual source verification and closure remain incomplete. PR #131 adds a catalogue and inventory working gap list and records owner decisions; PR #132 documents the proposed design amendment and planned acceptance cases. Neither is a completion declaration. Stage 6 follow-up is governed by the [Stage 6 Documentation Completion Criteria](docs/STAGE_6_COMPLETION_CRITERIA.md).

This file is the single current status summary. Detailed requirements, approved decisions, audit evidence, and legal/provider records remain authoritative in their respective subject documents. Historical PR summaries and dated audit baselines must not be treated as the current status.

## Current phase and programme state

- **Phase 1 — Business Discovery:** approved.
- **Phase 2 — Architecture & Technical Design:** approved.
- **Phase 3 — Database & Backend Design:** logical design baseline approved by the Business Owner on 18 December 2026. Controlled documentary follow-up and cross-document reconciliation remain in progress. Audit Area 14 identified an ambiguous expired-payment-attempt terminal rule against delayed-provider-success reconciliation and a missing explicit CHECK requirement for `goods_receipts.receipt_state` in the data dictionary/constraint catalogue. These require controlled review; they do not authorise a silent amendment to the approved baseline.
- **Phase 4 — Authentication & Accounts:** not started. D-005 approves Supabase Auth as the provider direction only. Detailed account, role, session and authentication design has not commenced. LTI-002 remains open; passwordless-first remains a proposal.
- **Owner scope direction (20 December 2026):** advanced customer-facing catalogue search is approved for initial-release planning. COD remains launch-intended but blocked; the owners deferred the LTI-001/LTI-004 professional-advice engagement on 20 December 2026. The approved Phase 3 COD mapping remains unchanged, and no COD amendment/state/API/workflow change may be drafted before written advice. Written Nepal lawyer/accountant advice is required before the earlier of (a) any payment-provider application or (b) any COD implementation. Phase 4 start is not a COD-specific trigger. A possible online-payments-only launch without COD is an option only, not a decision, and does not narrow B-009. Marketplace capability remains in the planned product, default OFF. Phase 3 must first become schema-ready through a controlled impact assessment and amendment; complete seller workflows are a later implementation milestone and can be enabled by one master switch without a code change only after they are built and tested. See [Business Owner Scope Decisions and Impact Assessment](docs/business/OWNER_SCOPE_DECISIONS_AND_IMPACT_ASSESSMENT.md).
- **Stage 5 documentation:** completed and merged as a documentation deliverable; this is not evidence of deployed controls.
- **Stage 6 — Full Cross-Document Audit and Final Approval:** in progress. Audit Areas 1–18 are completed focused documentary passes only. PR #42 completed Area 18. Final Stage 6 disposition and explicit Business Owner approval remain pending.

## Requirements and verification status

- Current Requirements Traceability Matrix: 41 requirement rows.
- Requirement-to-test index: 41 matching requirement mappings.
- Planned test catalogue: 124 unique test IDs, including 48 additional catalogue and inventory acceptance cases introduced by PR #132 relative to `main`; all remain planned, not executed.
- Mapping parity does not establish complete acceptance criteria, implementation, execution, pass status or accepted evidence.
- No application exists and no tests have been executed.

## Protected findings and external gates

- F-01–F-21 remain open as recorded. F-12 and F-20 remain deliberately open and must not be closed without explicit Business Owner direction and supporting evidence.
- LTI-001–LTI-007 remain open/conditional. External legal, accounting, customs, government, product, courier, bank and provider evidence remains outstanding as recorded.
- LTI-001 COD customer-payment versus courier-remittance conflict and LTI-004 invoice/receipt/tax timing remain open and blocked. The owners deferred external professional engagement on 20 December 2026; this is carried forward, not resolved. Written Nepal lawyer/accountant advice is required before the earlier of (a) any payment-provider application or (b) any COD implementation. Phase 4 start is not a COD-specific trigger. No COD state/API/workflow amendment is to be drafted before advice; the approved Phase 3 mapping remains unchanged. Documentation or AI-generated content cannot resolve these gates.
- BIZ-FUTURE-SELLER / LTI-007 remains a planned marketplace capability, default OFF and unavailable at initial single-vendor launch. A controlled Phase 3 schema-readiness impact assessment/amendment is required; complete seller workflows are a later implementation milestone. All legal, government, provider/bank, tax/accounting, commercial, contractual, design, test and activation gates remain mandatory.

## Approved owner decision — COD advice trigger (21 December 2026)

The Business Owners explicitly approved the trigger change on 21 December 2026: written Nepal lawyer/accountant advice is required before the earlier of **(a) any payment-provider application** or **(b) any COD implementation**. Phase 4 start is removed as a COD-specific trigger because Authentication/Phase 4 does not depend on COD. This changes only the COD advice timing trigger; all independent Phase 4 requirements and gates remain in force. COD remains launch-intended but blocked; LTI-001/LTI-004 remain open; the approved Phase 3 COD mapping remains unchanged. No COD amendment, state change or API/workflow change may be drafted before written advice.

## Current planning work

1. BIZ-007 advanced multilingual catalogue-search specification and its requirement/test mappings are documented in PR #48.
2. The DB-001–DB-230 combined register contains all 230 decisions. PR #60 corrected the DB-001–DB-009 source descriptions and DB-010–DB-018 one-ID mapping error; its reproducible 20-row comparison was a spot check, not a full reconciliation. PR #61 established the approved three-axis classification rules. PR #63 added the DB-019–DB-025 source-reference inventory. PR #64 (DB-019–DB-043), PR #66 (DB-044–DB-068) and PR #67 (DB-069–DB-093) are merged. PR #68 covered DB-094–DB-118. Subsequent reconciliation, including the final 31-decision batch, gives classification coverage of 230/230. Reconciliation is not specialist assurance. PR #59 clarifies human-authored/moderated product Q&A (L2 candidate) versus AI-grounded answer generation (F). Do not prepare the marketplace Phase 3 impact map until all 230 decisions are individually reconciled.
3. Continue the DB-001–DB-230 reconciliation under PR #61 in controlled, related batches. Classification coverage is 230/230, but source verification is incomplete: 24 rows are marked source verified, 141 source unclear and 65 carry no evidence label. Individual specialist evidence and outstanding gates remain open. Complete source/requirement reconciliation before preparing the marketplace Phase 3 schema-readiness impact map and coordinated design amendment. Do not add guessed columns/tables.
4. COD advice is a parked external dependency by joint owner decision dated 20 December 2026. Keep LTI-001/LTI-004 open; do not draft a COD amendment or state/API/workflow change before written advice. Written Nepal lawyer/accountant advice is required before the earlier of (a) any payment-provider application or (b) any COD implementation. Phase 4 start is not a COD-specific trigger. When ready, send only question-pack Sections 2–3 to one Nepal lawyer and one accountant; hold customs Section 5 until the supplier chain is chosen and grievance Section 4 until the first advice is answered. A no-COD/online-payments-only launch remains an option, not a decision, and does not narrow B-009.
5. Reconcile all 41 requirement rows, 81 planned test IDs and the remaining canonical documents against the owner scope directions.
6. Track every remaining finding and external gate with evidence needed, dependency, owner and next action; F-12 and F-20 remain deliberately open.
7. Produce one Stage 6 close-out evidence summary against [Stage 6 Completion Criteria](docs/STAGE_6_COMPLETION_CRITERIA.md). No Audit Area 19 is created without a distinct substantive audit gap.


## Work restrictions

Documentation and controlled review only. No application code, SQL, migrations, database objects, live integrations, infrastructure, DNS, provider configuration, deployments, test execution or launch work is authorised by this status record. Do not change approved Phase 1–3 decisions without explicit owner direction and a controlled evidence-backed amendment. Coding remains blocked pending complete documentation reconciliation and explicit Business Owner approval.
