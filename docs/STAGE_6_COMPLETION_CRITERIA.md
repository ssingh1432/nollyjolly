# NollyJolly — Stage 6 Documentation Completion Criteria and Exit Plan

**Status:** Proposed Stage 6 exit-control document  
**Owners:** Markush and Punam (Business Owners), as confirmed on 20 December 2026  
**Scope:** Documentation completeness and controlled hand-off only. This is not implementation, legal clearance, provider approval, test execution or launch authorisation.

## 1. Why Stage 6 needs a fixed finish line

Stage 6 must not become an endless cycle where each new clarification generates an unlimited set of parallel audits. New work is admitted only when it closes a documented contradiction, completes an agreed requirement, records external evidence, or is explicitly authorised as a new scope decision.

The 90-day launch target remains conditional on legal, supplier, provider, budget, staffing and verification dependencies. It is not a reason to skip documentation or external gates.

## 2. Stage 6 documentation exit criteria

Stage 6 documentation may be declared complete when criteria 1–4 and 6–11 are evidenced. The former COD amendment criterion 5 has been removed from the exit criteria and is carried forward as an unsatisfied external gate under criteria 9 and 11. The deferral does not satisfy or close that gate.

1. **Owner scope baseline:** The seven owner scope decisions and the advanced BIZ-007 search clarification are reflected consistently in the canonical scope, requirement, architecture, release-priority and status documents. The owner authority record identifies Markush and Punam as the Business Owners. No additional owner approval round is required for the already-issued directions.
2. **Release plan:** The Release Priority Matrix is reconciled to the owner directions and explicitly separates initial-release capability, later capability, future marketplace scope and external preconditions. It is reviewed and accepted by the Business Owners.
3. **BIZ-007 search:** The conventional multilingual search specification is complete, traceable to data/API/security/operations and test design, and distinguished from AI/semantic/image/voice search.
4. **Marketplace Phase 3 amendment:** A complete impact assessment identifies all affected DB decisions and canonical documents. The coordinated logical design amendment covers seller identity/verification, seller ownership/attribution, tenant-safe access/RLS, seller-linked product/order records, settlement/reconciliation, audit, privacy, APIs, workflows and tests. No exact schema change is approved by inference.

6. **DB decision classification:** Every DB-001 through DB-230 is individually reviewed once and recorded in a single combined register with proposed release class, marketplace impact, rationale, confidence and source references. Preserve the original decision wording, historical approval status and existing traceability. Do not classify from range summaries or keyword scans.
7. **Requirement and test traceability:** All current business, system, legal, security, operational and quality requirements have current document mappings and planned test mappings. Planned tests remain clearly distinguished from executed evidence.
8. **Audit disposition:** Audit Areas 1–18 have their evidence and dispositions recorded. Every open finding and LTI has an accountable owner, evidence needed, dependency, next action and status. F-12 and F-20 remain deliberately open unless the owners separately direct closure with supporting evidence.
9. **External gate register:** Legal, tax/accounting, customs, government, product, privacy, bank, payment-provider, courier, hosting and other external gates remain visible and are not represented as closed without authoritative evidence.
10. **Canonical consistency:** README, project status, master plan/prompt, decision register, requirements matrix, Phase 3 design index, architecture, API, workflows, privacy/security, compliance, operations, test and release documents do not contain contradictory current-state claims.
11. **Owner close-out:** The Business Owners review the final Stage 6 evidence summary and record an explicit Stage 6 documentation disposition, including any intentionally open findings and external gates carried forward.

### Carried-forward external gate — former criterion 5 (not a Stage 6 exit criterion)

The owners deferred the Nepal professional-advice engagement by joint owner decision on 20 December 2026. The former COD amendment criterion remains **unsatisfied and open**; it is not part of the Stage 6 documentation exit criteria while deferred. The deferral is not evidence, advice, legal clearance or completion of the COD amendment.

LTI-001 and LTI-004 remain open, COD remains launch-intended but blocked, and the approved Phase 3 COD mapping is unchanged. Written advice from a Nepal-qualified lawyer and accountant is required before the earlier of (a) any payment-provider application or (b) any COD implementation. Phase 4 start is not a COD-specific trigger. No COD amendment, state change, or API/workflow change is to be drafted before that advice is received. Track this gate under criterion 9 (External gate register) and explicitly carry it forward in criterion 11 (Owner close-out).

A possible launch without COD using online payments only is an owner option, not a decision, and does not narrow B-009; online payment methods require their own provider/bank approvals.


## 3. What Stage 6 completion does not mean

Even after the documentation exit criteria are met:
- It does not mean all legal or government approvals have been obtained.
- It does not mean payment, courier, bank, hosting or other providers have approved or been integrated.
- It does not mean Phase 4 has started or that authentication design is approved.
- It does not mean code, SQL, migrations, infrastructure or deployments are authorised.
- It does not mean planned tests have run or passed.
- It does not mean COD or marketplace transactions may be enabled.
- It does not close F-12, F-20 or any LTI by implication.
- It does not authorise launch.

Implementation start requires a separate, explicit owner decision after the relevant documentation, external gates, cost/budget and delivery plan are ready.

## 4. Marketplace delivery distinction

The owner requirement is that marketplace capability remains part of the planned product and can ultimately be enabled by one configuration switch without a code change at activation time. This must be separated into two delivery states:

### 4.1 Schema-ready foundation — Phase 3 design follow-up

Before Phase 3 is treated as complete, the coordinated marketplace impact assessment must decide and document the required foundations, including:
- seller identity and verification lifecycle;
- seller ownership and attribution for applicable products, inventory, orders and financial records;
- tenant-safe RLS and server-side permission boundaries;
- seller-linked order/item and fulfilment attribution;
- financial segregation, commission, settlement, refund, chargeback and reconciliation evidence;
- audit, privacy, retention, API and workflow implications.

Do not add guessed seller columns or tables. Review the original DB decisions and current 93-table design, then make a coordinated proposed amendment. This is documentation/design work only.

### 4.2 Feature-complete but dark — later implementation milestone

The one-switch activation promise is met only after the complete marketplace feature has actually been built and verified. Seller onboarding, seller listing workflows, seller order operations, payout/settlement, disputes, customer disclosures, admin controls and security tests must exist before activation. They need not all be implemented before the initial single-vendor launch.

The master switch must default OFF, be enforced server-side and gate every seller-facing route and consequential marketplace operation. While OFF, no seller application, onboarding, publication, seller checkout, seller settlement or marketplace transaction is accessible. When the feature is complete and all legal/provider/operational/security gates are satisfied, the owners can enable it through controlled configuration without writing new code merely to activate it.

This reconciles the no-code activation requirement with the need to avoid building a large, untested seller and payout platform before the small single-vendor shop has validated its core operation.

## 5. Controlled work order to reach the finish line

1. Complete BIZ-007 multilingual catalogue-search specification and reconcile the release matrix.
2. Complete the single-pass DB-001–DB-230 combined release/marketplace-impact register in batches, preserving original decisions.
3. Use that register to prepare the marketplace Phase 3 impact map and identify the precise design amendment required.
4. COD advice is currently parked by the 20 December 2026 joint owner decision and carried forward under criteria 9 and 11. Do not draft a COD amendment or state/API/workflow change before written advice. When the owners are ready, send Sections 2–3 of the question pack to one Nepal lawyer and one accountant; hold customs Section 5 until the supplier chain is chosen and grievance Section 4 until the first two questions are answered. Under the joint owner decision dated 21 December 2026, written advice is required before the earlier of any payment-provider application or any COD implementation. Phase 4 start is not a COD-specific trigger.
5. Reconcile all 41 requirement rows and the current 135 unique planned test-row definitions against owner scope and the combined decision register. Confirm stable IDs, complete mappings and that planned cases remain distinct from executed evidence.
6. Reconcile the remaining canonical documents and external-gate register; retain F-12/F-20 as open.
7. Produce one Stage 6 close-out evidence summary and obtain the Business Owners' final disposition.

**Traceability count clarification — 24 December 2026:** The canonical traceability register contains 135 unique planned test-row definitions (135 table rows; no duplicate IDs), superseding the earlier 81-test count in this work order. None is recorded as executed or passed. This count correction does not change the exit criteria or imply test completion.

## 6. Change-control rule after close-out

After Stage 6 close-out, documentation changes are limited to:
- corrections supported by new authoritative evidence;
- implementation-preparation details within the approved scope;
- approved amendments to existing decisions;
- newly identified material safety, legal, privacy, security, financial or operational gaps.

Any new feature or material scope expansion requires a separate owner decision and impact assessment. Do not create a new Audit Area simply to accommodate ordinary follow-up documentation.

## Amendment, 26 December 2026 (D-037)

Criterion 4 and the source-verification part of criterion 6 are carried forward and no longer block Stage 6. Each decision's source is checked when its feature is built. The marketplace design amendment must be completed and approved before any seller work. Marketplace stays off. See the [sign-off page](STAGE_6_SIGN_OFF.md).
