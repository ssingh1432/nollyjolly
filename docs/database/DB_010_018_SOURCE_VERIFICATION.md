# DB-010–DB-018 source verification batch

## Status and method

Documentation-only review under the unchanged PR #61 classification rules. This batch compares the historical owner decision entries in PHASE_3_DECISION_HISTORY.md §9 with the current register and selected catalogue, pricing, procurement and inventory design sections. It does not establish implementation, specialist assurance or final approval of detailed designs. Existing classifications and marketplace impact tags are unchanged. Source verification is partial until the outstanding evidence below is resolved.

## Individual source crosswalk

All history references below are to PHASE_3_DECISION_HISTORY.md §9, which records Business Owner approval on 16 December 2026 and identifies outstanding detailed design work. References to the traceability matrix are grouped, not individual approval evidence.

| ID | Existing L / M | Current design reference and finding | Remaining evidence or scope |
|---|---|---|---|
| DB-010 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 size chart templates, versions, measurements, values and product assignments. The amendment defines category-standard/product-override versioning and purchase-time chart snapshot requirements. | Confirm exact order snapshot payload, retention, measurement precision and concurrent placement behaviour; planned cases NJ-CAT-010-01–06 remain unexecuted. |
| DB-011 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 products, categories and product_categories. One primary category and additional category links are represented; owner-approved configurable depth and explicit no-silent-inheritance are recorded. | Numeric depth bounds/count convention, safe limit reduction, category URL/SEO/redirect policy and exact setting storage remain open; planned cases NJ-CAT-011-01–05 are unexecuted. |
| DB-012 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 product_attribute_definitions, product_attribute_values and variant_attribute_values; the dictionary adds date and translated option structures. Product and variant values remain distinct. | Declarative conditional-rule representation, unit normalization, filter policy, translation coverage/fallback and shared/cross-category applicability remain open; planned cases NJ-CAT-012-01–10 are unexecuted. |
| DB-013 | L1 / M1 | SCHEMA_CATALOG §5 and the dictionary describe typed definitions, lifecycle and a version counter; the amendment requires owner-approved impact review and immutable historical revision meaning. | A version counter alone does not preserve old definition content. Immutable revision storage/value linkage, conversion, invalid-value disposition and activation evidence remain open; planned cases NJ-CAT-013-01–05 are unexecuted. |
| DB-014 | L2 / M0 | DOMAIN_MODEL §5 and SCHEMA_CATALOG §5 product_translations describe content and publication state; they do not establish an AI drafting workflow. | Provider, review workflow and detailed schema pending; no automatic publication or unsupported facts. |
| DB-015 | L1 / M2 | Historical decision and existing register identify catalogue permissions. | Detailed permission matrix and workflow approval remain missing; no new seller role or marketplace permission is approved. No security assessment is performed here. |
| DB-016 | L1 / M1 | SCHEMA_CATALOG §5 variant_prices and price_history; §6 landed_cost_batches, expenses and allocations; dictionary `pricing_rules`. Margin formula and owner approval workflow are documented; category defaults/product overrides are owner-approved. | Numeric margins, effective-period end/overlap representation, rounding, cost allocation and written accountant validation remain open. Planned cases NJ-PRI-016-01–06 are unexecuted. |
| DB-017 | L2 / M2 | SCHEMA_CATALOG §5 promotion_campaigns, coupons and order_promotions; dictionary promotion targets and immutable applied-rule snapshots. Launch percentage stacking direction and approval lifecycle are documented; advanced recommendations remain deferred. | Campaign ordering/tie-break, exclusions, intermediate rounding and below-floor exception authority remain open. Planned cases NJ-PRI-017-01–05 are unexecuted; L2 recommendations do not defer launch controls. |
| DB-018 | L1 / M2 | DOMAIN_MODEL §6; SCHEMA_CATALOG §§6–7; dictionary inventory balances, movements, thresholds, purchase orders and goods receipts. Available stock is defined as on_hand − reserved − damaged; receipt classification and PO quantity reconciliation are clarified. | Durable threshold-alert event/deduplication and reset representation, complete stock-count/ledger reconciliation, replenishment approval and external supplier/importer/title/customs/accounting evidence remain open. Planned NJ-INV-018-01–09 are unexecuted. |

## Evidence handling

The historical entries support the recorded decisions, not a claim that every detailed design has been approved. The register's mixed source labels should not be converted wholesale to verified. The references above are a first individual crosswalk, not proof of complete requirement or planned-test coverage. Next reconcile each applicable BIZ requirement and planned test ID against its exact source, record gaps and seek owner approval where necessary. Do not infer missing requirements or create new schema from this review.

## Boundaries

PR #61 rules remain unchanged. F-12 and F-20 deliberately remain open; LTI-001 and LTI-004 remain open. COD remains deferred subject to the existing written professional advice gate. No coding, marketplace Phase 3 impact map or coordinated design amendment is authorised by this batch. No change to canonical completion counts is proposed here.


## PR #132 reconciliation gate status — 23 December 2026

This is a documentation-control record, not a gate closure or merge approval.

1. **DB-010–018 documentation reconciliation:** substantially cross-mapped across the design amendment, data dictionary, schema catalogue, API contracts, workflow, traceability and source-verification records. It is not complete: the unresolved items below still prevent a fully reconciled, implementation-ready contract. In particular, the order-time size-chart snapshot representation must be decided and coordinated across dictionary/API; DB-011 depth bounds and URL/SEO policy; DB-012 translation fallback, unit normalization and shared-group representation; DB-013 immutable revision linkage and conversion disposition; DB-015 action assignments/scope/exceptions; DB-016 effective-period end/overlap and accountant-approved cost treatment; DB-017 campaign order/tie-break, exclusions, intermediate rounding and below-floor exception authority; DB-018 alert event/deduplication/re-arm, threshold-change trigger, stock-count/ledger reconciliation and replenishment approval remain open. DB-014 AI drafting remains deferred.
2. **Owner decisions and professional advice:** the approved decisions are recorded in DECISIONS.md and the design amendment. No numeric margin values, category URL policy, catalogue action assignments, promotion precedence/exception authority or stock-alert event policy are inferred. Written Nepal professional legal/accounting advice, supplier/importer/title/customs evidence and other applicable external confirmations have not been supplied; LTI-001/LTI-004, F-12 and F-20 remain open.
3. **Independent qualified review:** still required for the two access-control policy changes in docs/database/ACCESS_CONTROL_RLS.md. This reconciliation does not inspect, validate or alter those security-policy rows. A qualified independent reviewer must provide a recorded review outcome before merge.
4. **PR review and checks:** no submitted PR reviews are recorded at this checkpoint. The head commit has no reported status-check entries. A required reviewer must review the complete PR, and any repository-required checks must pass; planned acceptance cases are not executed tests.
5. **GitHub mergeability signal (separate operational check):** GitHub currently reports mergeable: true. This is not a conflict diagnosis, substantive review, approval or permission to merge. Recheck this signal immediately before the owner merges; do not treat a transient/unknown mergeability value as proof of a conflict.

The planned acceptance register contains 124 unique test-row IDs with no duplicate row IDs in the checked table. None of these cases has been executed or marked passed by this documentation work. PR #132 remains open and unmerged. The Business Owner alone decides when to merge.


## DB-011 owner decision update — product URLs, sharing and availability (23 December 2026)

The owner has approved permanent category-independent product URLs; native device/browser sharing plus an always-available Copy link action; public exact-product viewing without login; URL persistence and visible unavailable states for out-of-stock, discontinued and fault-withdrawn products; disabled ordering while unavailable; same-category, close-price, in-stock alternatives with main-shop fallback; availability-driven presentation regardless of listing age; and permanent redirects from changed category URLs. See DECISIONS.md, the DB-011 section in CATALOGUE_INVENTORY_GAP_DESIGN.md and the API contract appendix.

This resolves the owner-policy decision on product/category URL behaviour. It does not resolve numeric category-depth bounds/count convention, permanent product route/slug format, category redirect status/chain handling, multiple-category alternative matching, close-price tolerance/ranking, unavailable-record retention, API state mapping or acceptance-test details. Those must be coordinated before implementation. No source verification, test execution, legal-gate closure or implementation approval is asserted by this update.

## Reconciliation checkpoint — DB-011 policy precedence and DB-012/DB-013 cross-document review (23 December 2026)

This checkpoint is additive and clarifies precedence; it does not delete or rewrite earlier source notes.

- **DB-011:** The owner-approved product URL, sharing, availability, unavailable-state, alternatives/fallback and category redirect policy recorded in the later owner-decision section supersedes earlier rows that describe all URL/SEO policy as open. Only the implementation details listed in that later section remain open. Do not continue to report the owner-policy decision itself as unresolved.
- **DB-012:** The dictionary and API agree that attribute values are typed, option keys are stable, conditional rules are declarative/allow-listed, and dependencies must be applicable and acyclic. This is a useful behavioural baseline, not a complete contract. Unit catalogue and canonical-unit choice, conversion direction/precision/rounding, translation coverage and fallback, shared-group representation, and explicit cross-category applicability still need coordinated owner/schema decisions. Explicit inheritance means no implicit parent-to-child propagation; a shared group must not become a hidden inheritance mechanism. Filter matching across multiple attributes must remain scoped to one and the same variant.
- **DB-013:** The dictionary and API agree that the integer version counter is not sufficient history and that a complete prior definition revision and historical value meaning must remain interpretable. The storage/linkage choice is not approved. Before activation, the impact preview and disposition must account for every affected product and variant value; valid, explicitly mapped, or otherwise owner-approved dispositions need durable evidence. No silent conversion, reinterpretation, or activation with unresolved invalid values is allowed.
- **DB-017 consistency warning:** Any earlier phrase describing sequential discount stacking or discounts combining is not an owner approval of the default, campaign combination, campaign order, tie-break or intermediate rounding. The owner approved the existence of a stacking-policy field only; its default and combination semantics remain open. Preserve the later explicit clarification in the design and API contract as controlling. Do not infer campaign ordering from timestamps, IDs or storage/UI order.

The above cross-check is documentary only. It does not verify source completeness, approve schema, grant permissions, execute tests or close any external or audit gate. DB-014 remains deferred; DB-015 permission assignments remain outside this review and require independent qualified review of the access-control changes.


## Targeted cross-document reconciliation — DB-010 and DB-015–018 (23 December 2026)

The design, workflow, API and traceability records have been checked for cross-document ambiguity. The sequential percentage-discount wording in older design/workflow/API examples is superseded as launch policy: only the existence of a stacking-policy field was approved. The campaign combination default/permission, order/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority remain open. Preserve the historical examples but do not use them as an approved launch rule.

DB-010 retains the approved product-specific chart override and immutable published-version design; snapshot payload, retention, precision/units and concurrency remain open. DB-015 action assignments/scope/delegation/exceptions remain owner decisions; no RLS review is claimed. DB-016 category defaults/product overrides are approved, while numeric margins, effective periods, cost allocation, suggested-price rounding and accountant validation remain open. DB-018 alert lifecycle, stock-count/ledger reconciliation, discrepancy authority and replenishment approval remain open; proposed re-arm tests are not policy approval.

All cases are planned and unexecuted. This update does not close external advice, F-12, F-20, LTI-001 or LTI-004, and does not authorise implementation or merge.

## Source-verification precedence correction — DB-011 and DB-017 (23 December 2026)

The earlier summary rows above are retained as historical source descriptions, but their status wording is superseded as follows:

- **DB-011:** Category URL/SEO policy is not wholly open. The owner-approved policy includes permanent category URL redirects and permanent category-independent product URLs. Remaining open items are technical: route/slug format, redirect status/chain handling, numeric hierarchy-depth bounds/count convention, and related validation/storage details. Do not reopen the approved policy decision.
- **DB-017:** The owner did not approve launch percentage stacking direction, sequential application, campaign combination or a margin exception workflow. Only the existence of the stacking_policy field is approved. The earlier source-row wording that describes a launch stacking direction is superseded. Combination permission/default, campaign ordering/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority remain open.

This correction changes no source-verification classification and does not claim that any source, test, professional or audit gate has been independently verified or closed.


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

The Business Owner approved the DB-017 promotion policy: promotions do not automatically combine; only one promotion applies per order line; the existence of `stacking_policy` does not authorise stacking; no sequential or additive calculation is permitted. Each campaign explicitly identifies eligible products, variants or categories; explicit exclusions override inclusions within that campaign; eligibility is checked against the purchased product/variant. Where multiple campaigns qualify, an explicit auditable priority selects the highest-priority campaign; missing or tied priorities cause a flagged conflict and no automatic selection. Percentage discounts use the applicable undiscounted selling price; only the selected campaign applies; rounding occurs once at the final payable amount under separately approved currency precision rules. Promotional prices are checked against the applicable minimum margin; below-minimum prices are blocked from automatic activation and no exception is authorised absent a separate owner decision. Every campaign requires Business Owner approval before activation; material campaign changes require applicable approval; applied campaign, eligibility, discount and calculation evidence and historical order rules must be preserved. Exact field values/storage, priority/conflict mechanics, matching, currency precision/rounding, promotion snapshots/history, API validation and checkout failure behaviour remain technical specifications. This is documentation approval only: no implementation, migration or test execution is authorised or claimed. Earlier sequential-discount wording remains historical and is superseded as launch policy. PR #132 remains open and unmerged; this approval is not merge authorisation.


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
