# NollyJolly — DB Decision Classification Rules

**Status:** Approved classification method (PR #61, merged 20 December 2026); applied through controlled row-level reconciliation PRs.
**Applies to:** The combined DB-001–DB-230 release and marketplace-impact register.
**Purpose:** Establish a consistent, evidence-led planning method before any further row-level classification.

## 1. Protected boundary

These rules classify decisions for release planning and marketplace impact only. They do not amend, replace, reinterpret or revoke original decision wording, historical approval status, or any approved Phase 3 decision or design text. They do not authorise implementation, schema/API/RLS/workflow changes, close external gates, establish legal or provider clearance, or make a planned capability launch-ready.

The historical decision log remains the source for the original decision and its wording. Current relevant design documents and the requirement supported by each decision must also be checked before a row is classified. A register description is a concise index, not a substitute for those sources.

## 2. Three independent classification axes

Each decision receives one value on each axis. Do not use one axis as a proxy for another.

### 2.1 Release class

- **L1 — Initial-release candidate:** The capability or control is needed for the intended initial single-vendor operation, or is an expressly approved initial-release requirement. This is a planning band, not proof that it is implemented, tested, approved for launch, or free of dependencies.
- **L2 — Later-release candidate:** The capability is in the planned product scope but can reasonably be delivered after the initial single-vendor release without making that release incomplete against its approved requirements.
- **F — Future conditional:** The capability is optional, exploratory, AI-dependent, materially broader than the currently approved scope, or requires a separate future scope/design decision before it can be placed in a release.

Choose the class from the capability's intended product timing and approved requirement—not from the existence or seriousness of a legal, tax, provider, security or owner-decision prerequisite. A required legal review does not automatically make a capability an L1 launch gate. Do not use **G** as a release class. Record prerequisites on the separate gate axis.

Where one historical decision bundles capabilities with materially different timing, do not silently split or rewrite the original decision. Record the classification limitation and identify the owner input or controlled clarification needed.

### 2.2 Gate flag

Record **none** when no external or approval prerequisite of the types below is evidenced. Otherwise record one or more applicable typed flags; multiple independent prerequisites may coexist.

- **legal** — written legal interpretation, advice, statutory compliance or legal authorisation is required.
- **tax/accounting** — tax treatment, accounting treatment, invoicing, receipts, settlement or financial-control advice/evidence is required.
- **provider/bank** — payment, bank, courier, hosting, platform or other provider capability, approval, contract or terms must be confirmed.
- **security** — a security review, control, threat assessment or security evidence is a prerequisite to the affected capability.
- **owner decision** — an explicit Business Owner decision or approval is required and is not already evidenced in the authoritative record.

A gate flag identifies a prerequisite; it does not by itself say that the whole release is blocked. State the affected capability/scope and the evidence needed in the row rationale. Do not label a row a launch gate merely because a later module has a legal or other gate. Distinguish a gate applying to initial release from one applying only before a later/future capability is enabled. Do not mark an already-recorded owner approval as missing.

### 2.3 Marketplace impact

Apply the following tests in order. Use the lowest level that accurately describes the decision; do not inflate impact because a feature might someday be useful to a marketplace.

- **M0 — No identified marketplace dependency:** The decision can remain as designed for the single-vendor product and no seller-specific change, attribution, separation or marketplace extension is identified as necessary. General usefulness to a future marketplace is not enough to exceed M0.
- **M1 — Shared foundation only:** The decision provides a generic platform or operational foundation that a marketplace may reuse, but the decision does not require seller-specific identity, ownership, attribution, isolation or financial separation, and does not itself implement seller capability.
- **M2 — Seller-aware design dependency:** The decision requires, or materially constrains, logical design for at least one of: seller identity; seller ownership; seller/item/order/inventory/fulfilment attribution; tenant or seller isolation/access boundaries; or seller/platform financial separation. The rationale must name the applicable dimension and explain why the existing single-vendor design cannot simply be reused unchanged.
- **M3 — Marketplace-specific capability:** The decision directly defines or implements seller-facing or marketplace-operating capability, such as seller onboarding/verification, seller listing operations, seller order management, seller payouts/settlement, seller disputes or marketplace administration. A generic shared control is not M3 merely because sellers will eventually use it.

**M2 is not a synonym for “could be reused”.** If none of the listed seller-aware design dependencies is evidenced, use M0 or M1. M2 does not approve a schema/API/RLS/workflow change. M3 identifies marketplace-specific capability; it does not authorise building or enabling it.

## 3. Evidence and uncertainty vocabulary

For each row, compare and record the outcome of all three checks:

1. **Historical decision:** the individually numbered original entry in `PHASE_3_DECISION_HISTORY.md`, including its original wording and relevant narrative context.
2. **Relevant design:** the applicable current design source(s), such as database/backend design, domain model, data dictionary/schema catalogue, RLS, API contracts or workflows. Cite the exact document/section where possible.
3. **Supporting requirement:** the applicable business/system requirement and its traceability entry. Confirm that the proposed timing and impact are consistent with the requirement.

Use these exact evidence labels; more than one may apply to a row:

- **source verified** — the historical decision, relevant design and supporting requirement are identifiable and materially consistent for the classification being proposed.
- **source unclear** — one or more sources are missing, ambiguous, not uniquely traceable, or materially inconsistent. State what is unclear; do not resolve the conflict by guesswork.
- **approval evidence missing** — the classification or capability depends on an approval/decision/evidence item that the authoritative records do not show as obtained. Name the missing evidence and the affected scope.

These labels describe evidence quality, not a numeric confidence score and not the historical approval status. Do not convert “source verified” into “approved”, “implemented”, “tested” or “cleared”. Retain existing confidence fields only if their meaning is clearly defined; do not substitute confidence for the evidence labels.

## 4. Row review and change control

For each row being reviewed:

1. Preserve the original decision ID and wording, historical approval status and approved Phase 3 text.
2. Check the three sources in Section 3.
3. Assign release class, gate flag(s), and marketplace impact independently using Section 2.
4. Give a concise rationale for each non-default classification and cite the source locations.
5. If evidence is incomplete or conflicting, retain the uncertainty label and list the exact source check or owner input needed. Do not guess.
6. Change a prior classification only where the three-source review supports the change. Summarise every row whose release class changes; also report gate and marketplace retags separately.
7. Keep the register's batch history and source corrections intact. Do not repeat completed source work without a specific discrepancy or new evidence.

A row-level batch PR must include the revised rows, review summary, counts by release class, gate type and marketplace impact, and a complete list of rows needing source checks or owner input. Counts must be calculated from the register state being reported and must make clear whether they cover the reviewed batch or all 230 rows.

## 5. Worked interpretation: legal gate versus release timing

A payroll capability intended for a later operational module must not be classified as an initial-release gate solely because payroll has legal or tax obligations. Its release class should reflect its actual planned timing (L2 or F, based on the source and requirement), while the relevant legal and/or tax/accounting prerequisite is recorded as a gate applying before that later capability is used. This example establishes the separation of axes; it does not pre-judge the final DB-076 row classification without its three-source review.

## 6. Sequence and Stage 6 control

These rules must be reviewed and merged by the Business Owners before any further DB register rows are re-tagged under this method. After that, review the register in controlled batches, beginning with DB-019–DB-025 and rows whose existing evidence/confidence indicates uncertainty. Preserve the PR #60 source corrections for DB-001–DB-018; revisit them only if a specific source discrepancy is found.

Do not prepare the marketplace Phase 3 impact map until all 230 decisions have been individually reconciled under the approved rules. Record completion as part of the existing Stage 6 DB decision-classification and canonical-consistency exit criteria. This document does not create a new Audit Area or change any other Stage 6 criterion.

The COD legal/accounting advice is a parked external dependency by joint owner decision dated 20 December 2026, recorded in the owner decision and external-gate register (PR #62). LTI-001 and LTI-004 remain open; COD remains launch-intended but blocked; the approved Phase 3 COD mapping is unchanged. Do not draft a COD amendment, payment-state change or API/workflow change before written advice is received and reviewed. When the owners are ready, use the staged referral in the Nepal Professional Advice Question Pack: Sections 2–3 to one Nepal-qualified lawyer and one accountant; hold customs Section 5 until the supplier chain is chosen and grievance Section 4 until the initial questions are answered. AI-generated content is not professional advice. This deferral does not alter the DB-019–DB-043 reconciliation sequence or permit the marketplace impact map before all 230 decisions are individually reconciled.
