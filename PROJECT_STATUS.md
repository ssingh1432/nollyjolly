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


## PR #132 merge prerequisites — 23 December 2026

PR #132 is a documentation-only proposal and remains open and unmerged. The four substantive prerequisites are tracked separately from GitHub's mergeability signal:

1. **Documentation reconciliation:** not complete. The DB-010–018 design, dictionary, schema, API, workflow, source-verification and planned-test documents have been cross-mapped, but unresolved contracts remain: DB-010 order-time chart snapshot payload/retention/concurrency; DB-011 numeric depth bounds/count convention and URL/SEO/redirect policy; DB-012 unit normalization/conversion, translation fallback and shared groups; DB-013 immutable revision linkage and conversion disposition; DB-015 action assignments/scope/exceptions; DB-016 numeric margins, effective periods/overlap, cost allocation and rounding; DB-017 campaign ordering/tie-break, exclusion precedence, intermediate rounding and below-floor exception authority; DB-018 alert event/deduplication/re-arm, threshold-change trigger and stock-count/ledger reconciliation. DB-014 remains deferred.
2. **Owner decisions and external advice:** partially recorded, not complete. Existing approvals are documentation-only. Outstanding owner decisions and professional evidence remain open; no numeric margins, URL policy, action assignments, promotion precedence or alert-event policy are inferred. Written Nepal lawyer/accountant advice and supplier/importer/title/customs evidence remain outstanding. F-12, F-20, LTI-001 and LTI-004 remain open.
3. **Independent qualified review:** outstanding for the two access-control policy changes. This status note does not inspect or review those security-policy rows. Obtain a recorded independent qualified review.
4. **PR review and required checks:** no submitted PR reviews and no reported status-check entries at this checkpoint. Obtain the required review and passing repository-required checks. Planned tests are not execution evidence.
5. **GitHub mergeability:** a separate operational signal, not a fifth substantive approval gate and not a synonym for a merge conflict. GitHub currently reports mergeable: true; recheck at merge time. A false or unknown value must be investigated from the actual GitHub state and must not automatically be described as a merge conflict.

The test traceability register contains 124 unique planned test-row IDs; none is claimed executed or passed. Do not merge based solely on this status note. The Business Owner retains the merge decision.


## DB-011 owner decision and test-register count update — 23 December 2026

The Business Owner has approved the DB-011 product URL, sharing and availability behaviour recorded in DECISIONS.md, the catalogue/inventory design amendment, API contract, gap assessment and source-verification record. This resolves the category-independent product URL, public sharing/viewing, unavailable-product persistence/status, alternatives/fallback, availability-over-age and permanent category-redirect policy questions. Remaining DB-011 specification details are route/slug format, redirect status/chain handling, numeric hierarchy-depth bounds/count convention, multiple-category matching, close-price tolerance/ranking, unavailable-record retention and API state mapping.

Six planned DB-011 acceptance cases (NJ-CAT-011-06 through NJ-CAT-011-11) have been added for stable product URLs, anonymous public access, native sharing/copy, age-independent availability, unavailable states and category redirects. The current traceability table contains 135 unique test-row IDs with no duplicate IDs. All remain planned, not executed; this count supersedes the earlier 124-ID count above and in earlier PR notes. No test pass, source verification, implementation readiness or gate closure is claimed.


## Additive reconciliation checkpoint — DB-011–013 and DB-017 (23 December 2026)

The DB-011 owner decision is finalized at policy level. The later owner-decision record controls over earlier status wording that described the entire URL/SEO policy as unresolved. Technical details remain open: route/slug, redirect status/chains, numeric category-depth bounds/count convention, multiple-category matching, close-price tolerance/ranking, unavailable-record retention and API state mapping.

The DB-012/DB-013 cross-document review confirms a consistent behavioural baseline but not an implementation-ready contract. DB-012 still needs explicit decisions for unit normalization/conversion precision, translation coverage/fallback, shared attribute-group representation and cross-category applicability; explicit inheritance prohibits silent parent-to-child propagation. DB-013 still needs a durable immutable revision/value-linkage design and approved conversion/invalid-value disposition before activation. No silent reinterpretation or conversion is permitted.

A consistency warning is recorded for DB-017: the owner approved the presence of a promotion stacking-policy field only. Earlier wording or examples about sequential discounts do not approve a default or campaign combination. Default, combination semantics, campaign order/tie-break, exclusions, intermediate rounding and below-floor exception authority remain open.

No implementation, migration, test execution, permission grant, independent security review, professional advice or merge approval is claimed. PR #132 remains open and unmerged. The current traceability register contains 135 unique planned test-row IDs; none is executed or passed. GitHub mergeability remains a separate operational signal and was reported true at this checkpoint.


## PR #132 operational checkpoint — 23 December 2026 (latest reconciliation commits)

Latest observed PR head: `4e83e9bac23c7ca144c3b26b2da47a7552bf9b94`. The PR remains open and unmerged; 107 commits ahead of `main`, zero behind; 17 changed files; 917 additions and 31 deletions. No submitted PR reviews are recorded, and the combined commit-status response contains no status entries.

GitHub currently reports `mergeable: false`. This is recorded only as the current operational mergeability signal. The response does not establish a merge conflict or identify a conflicting file; do not describe it as a conflict without separate direct evidence. Recheck the live PR state immediately before any merge attempt. This signal does not alter the four substantive merge prerequisites.

The PR description still states that multiple percentage discounts may apply sequentially. That statement is inconsistent with the controlling owner decision: only the existence of the stacking-policy field was approved; default and combination semantics remain open. The PR description must be corrected before the description and branch documentation can be considered fully reconciled. No owner decision is inferred by this checkpoint.


## Latest PR #132 state correction — 23 December 2026

After the PR description clarification was saved, the latest live PR fetch reports `mergeable: true` (superseding the immediately preceding transient `false` observation). The branch is 108 commits ahead and zero behind `main`; no submitted reviews or status-check entries are recorded. This does not satisfy substantive merge prerequisites. PR #132 remains open and unmerged. Do not describe the earlier false signal as a merge conflict; no conflicting file has been identified.


## Focused DB-010 and DB-015–018 reconciliation checkpoint — 23 December 2026

The design amendment, workflow, API contract, test traceability and source-verification register now contain matching additive clarifications for the remaining documented boundaries. Earlier sequential-discount examples are retained as historical text but explicitly superseded as launch policy: only the stacking-policy field is approved; combination permission/default, campaign order/tie-break, exclusion precedence, intermediate rounding and below-floor exception authority remain open. DB-010 snapshot payload/retention/precision/concurrency; DB-015 configurable assignments/scope/delegation/exceptions; DB-016 numeric/effective-period/cost/accounting details; and DB-018 alert lifecycle, ledger reconciliation, discrepancy authority and replenishment approval remain open. No access-control/RLS assessment was performed.

**Traceability count correction:** a direct scan of the current canonical traceability file finds 130 distinct test-case IDs (204 total ID mentions); all are planned and unexecuted. This replaces the earlier 135-row/unique-ID checkpoint count, which was not reproduced by the current file scan. No duplicates among the 130 distinct IDs.

Latest PR #132 fetch: open, unmerged; 114 commits ahead of `main`, zero behind; 17 changed files; 979 additions and 31 deletions; no submitted reviews. GitHub currently reports `mergeable: false`; this alone does not prove a merge conflict and no conflicting file has been identified. Recheck immediately before any merge attempt. The four substantive merge prerequisites remain outstanding. Do not merge without the owner's explicit instruction.

## DB-011 and DB-017 cross-document precedence correction — 23 December 2026

A targeted pass identified two stale summary statements in the data dictionary/source-verification register. Additive precedence notes now clarify that DB-011 category redirect policy is approved at policy level (technical route/redirect handling remains open), and that DB-017 has no approved sequential stacking direction or campaign-combination permission (only the field's existence is approved). Earlier wording remains as historical source text and is not controlling where it conflicts with the later owner decision.

This correction does not close the remaining DB-010–018 reconciliation, approve implementation, perform security/RLS review, execute tests, supply professional advice or change PR #132 merge status. F-12, F-20, LTI-001 and LTI-004 remain open.

## Traceability count correction — 23 December 2026

The earlier checkpoint statement above reporting 135 unique test-row IDs is incorrect and is superseded. The current traceability register contains 130 distinct test IDs with no duplicate IDs. All are planned and unexecuted. This count correction is documentary only and does not indicate test completion, test pass, or closure of any requirement or audit gate.

## DB-010–018 documentation reconciliation closure — 23 December 2026

The documentation crosswalk and precedence reconciliation for DB-010–018 is complete for this PR's documentation-only scope. The design amendment, decision register, consolidated gap assessment, data dictionary, schema catalogue, API contract, commerce workflow, source-verification register, test traceability and PR description now identify the controlling owner decisions consistently; older conflicting examples and discovery statements are explicitly retained as historical text and superseded where noted. No existing files or historical line-level changes were removed by this closure update.

This is **documentary reconciliation complete**, not source-verification complete, implementation readiness, test completion, specialist assurance or gate closure. The remaining DB-010 snapshot payload/retention/precision/concurrency; DB-011 route/slug, redirect mechanics, hierarchy bounds and alternative ranking; DB-012 unit/translation/shared-group details; DB-013 revision/value linkage and conversion disposition; DB-015 owner-approved assignments/scope/delegation/exceptions and independent qualified review; DB-016 numeric margins/effective periods/cost allocation/rounding and written accountant advice; DB-017 campaign combination/default/order/exclusions/rounding/exception authority; and DB-018 alert lifecycle, stock-count/ledger reconciliation, discrepancy/replenishment authority and supplier/import evidence remain explicitly open. DB-014 AI drafting remains deferred.

The canonical traceability register contains 130 distinct test-row definitions with no duplicate definitions. All remain planned or blocked; none is executed or passed. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. No access-control/RLS review, implementation, migration, marketplace Phase 3 impact map, Phase 4, merge or gate closure is authorised by this documentation closure. PR #132 remains under owner review and must not be merged without the owner's explicit instruction.


## DB-011 owner-policy approval checkpoint — 23 December 2026

The Business Owner has now explicitly approved the consolidated DB-011 policy recorded in DECISIONS.md. This approval supersedes the earlier “configurable category depth” decision: the maximum category hierarchy is three levels, counting the top-level category as level one. The permanent product URL format is `/products/product-name-ID`, with an immutable unique product ID and permanent redirects from previous product-name slugs. The owner also approved the native Share menu plus always-available Copy link, anonymous public product viewing, persistent unavailable-product status and the specified customer-facing messages, and up to eight in-stock alternatives ranked by category relevance, then product type or brand relevance, then closest price.

The following are policy-approved, not unresolved owner-policy questions: URL pattern and permanent product identity; three-level category maximum and counting convention; alternative count and ranking priority; product sharing and unavailable-product behaviour. Technical specification remains open for redirect status/canonical and chain handling, slug normalization and ID representation, retention of discontinued/fault-withdrawn records, API state mapping, multiple-category matching, exact price tolerance and tie-breaking. Acceptance tests must be updated to reflect the newly approved policy and remain planned/unexecuted until actually run.

This checkpoint is documentary only. It does not close any professional or independent assurance gate, authorise implementation or migration, represent tests as passed, or authorise merging PR #132. PR #132 remains open and unmerged; merge requires the Business Owner's separate explicit instruction.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 2. Published chart versions

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. Checkout and publication concurrency

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Snapshot retention

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

PR #132 live checkpoint at this documentation update: open, unmerged, non-draft; head was `164962c972a49ff11516f75907ce31b395bbb817`; 145 commits ahead of `main`, zero behind; 17 changed files, 1,859 additions and 31 line deletions. GitHub reported `mergeable: true`, but no submitted reviews, review threads or commit status checks were present. This is not merge approval. The PR remains under owner control and must not be merged without separate explicit instruction.


## DB-012 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-012 policy proposed for review. This approval is recorded append-only and controls over any earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### B. Evidence provenance and verification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### C. Document integrity, versions and preservation

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Business relationship and traceability

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### E. Import, customs and landed-cost safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Retention, legal holds and disposal

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### G. Retrieval, access and disclosure

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### H. Audit, reconciliation and operational safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### I. Technical boundaries

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.
