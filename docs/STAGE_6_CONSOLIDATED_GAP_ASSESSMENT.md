# Stage 6 — catalogue and inventory gap assessment (DB-010–018)

**Working gap list.** Narrowed from the initial 230-row inventory. No Stage 6 completion, implementation, schema changes, marketplace Phase 3 impact map or Phase 4 is authorized. F-12, F-20, LTI-001, LTI-004, legal gates and COD deferral remain open. No owner approval inferred.

## Method and limits

Start from [PR #94 crosswalk](database/DB_010_018_SOURCE_VERIFICATION.md). Historical decisions are in [decision history §9](database/PHASE_3_DECISION_HISTORY.md); compare [register](database/DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md), [requirements matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md), [design matrix](database/TRACEABILITY_MATRIX.md), [API contracts](api/API_CONTRACTS.md), [test traceability](testing/REQUIREMENT_TEST_TRACEABILITY.md), [schema catalogue](database/SCHEMA_CATALOG.md), [dictionary](database/CORE_COMMERCE_DATA_DICTIONARY.md), [workflows](database/COMMERCE_WORKFLOWS.md), and [DECISIONS](../DECISIONS.md). Findings below are documentary gaps or unconfirmed mappings, not proof of missing implementation. Individual original-source reconciliation remains incomplete; no row is marked verified. This is not a security assessment.

**Update 22 December:** the [design amendment](database/CATALOGUE_INVENTORY_GAP_DESIGN.md) for the original A rows is approved and folded into the Phase 3 documents. The table below records the gaps as found. Discounts combine one after the other. Still open: margin percentages, rounding, cost allocation, category depth, the two outside-advice rows and source verification.

## Specific gaps

A = fix before coding; B = owner decision; C = outside advice; D = can wait. Categories describe the gap, not the release class. The same decision can have multiple gaps. Where no specific gap has been established, do not infer that the decision is verified.

| Decision | Release / marketplace | Source | Specific gap and location | Proposed fix | Category |
|---|---|---|---|---|---|
| DB-010 | L1 / M1 | unclear | PR #94: detailed override/version lifecycle not established by SCHEMA_CATALOG §5 and dictionary size-chart sections alone; API_CONTRACTS §9/§13 does not identify a size-chart administration contract in the inspected routes. | Cross-reference the override/version workflow and document its API and acceptance cases. | A |
| DB-011 | L1 / M1 | unclear | PR #94: category hierarchy/default behavior needs reconciliation; SCHEMA_CATALOG §5 represents primary/additional categories, but API_CONTRACTS §9 does not specify the category-default change contract in inspected routes. | Map primary-category changes, defaults and hierarchy to requirements and API acceptance cases. | A |
| DB-012 | L1 / M1 | unclear | CORE_COMMERCE_DATA_DICTIONARY §3 catalogue attribute definitions: data_type CHECK lists text/number/boolean/option/multi_option, not date; history §9 DB-012 and attribute requirements include date. Label/choice translation storage not established in the inspected definition. | Reconcile date support and label/choice translation representation with original requirements; document the intended design and API contract, without changing schema here. | A |
| DB-013 | L1 / M1 | unclear | PR #94: SCHEMA_CATALOG §5 typed validation does not by itself establish impact review, controlled activation or version history for attribute changes. API_CONTRACTS §9 does not identify an attribute administration contract in inspected routes. | Document the change-review/activation lifecycle, version history and corresponding API and tests. | A |
| DB-014 | L2 / M0 | unclear | PR #94: SCHEMA_CATALOG §5 product translations/publication state does not establish the AI draft and human review workflow; API_CONTRACTS §9 inspected routes do not identify that workflow. | Keep AI drafting deferred; specify review, evidence and provider scope before later release. | D |
| DB-015 | L1 / M2 | unclear | PR #94 identifies missing detailed catalogue permission matrix and workflow approval. API_CONTRACTS §9 lists product editing and separate price/publish actions, but does not establish the full create/review/publish/unpublish/archive approval workflow. | Record the owner-approved catalogue action matrix and map each action to its contract and acceptance evidence. No new permissions approved here. | B |
| DB-016 | L1 / M1 | unclear | PR #94: SCHEMA_CATALOG §§5–6 represents prices and landed costs, but suggested-price formula, allocation and owner approval workflow remain open; API_CONTRACTS §9 inspected routes do not specify the price approval contract. | Document calculation and approval requirements and obtain accountant validation of cost treatment; map price-change contract to planned tests. | A |
| DB-016 | L1 / M1 | unclear | PR #94: accountant validation of cost allocation and suggested-price formula remains open (SCHEMA_CATALOG §6; COMMERCE_WORKFLOWS §7). | Obtain written accounting advice before relying on the cost model. | C |
| DB-017 | L2 / M2 | unclear | PR #94: SCHEMA_CATALOG §5 promotion fields do not establish recommendation logic, stacking, margin guardrails or approval workflow; API_CONTRACTS §6 quote references promotions, but inspected routes do not identify promotion administration. | Document launch discount validation, approval, expiry and stacking contract; keep advanced recommendations separately deferred. | A |
| DB-018 | L1 / M2 | unclear | NJ-BIZ-005-03 in testing/REQUIREMENT_TEST_TRACEABILITY.md expects approved SKU/location low-stock threshold; storage and rule mapping not established in inspected SCHEMA_CATALOG §7 and dictionary inventory sections. | Locate or document threshold representation and link it to the planned test; do not infer absence from this limited inspection. | A |
| DB-018 | L1 / M2 | unclear | PR #94: detailed replenishment, reconciliation and approval workflow needs verification. API_CONTRACTS §13.8 describes inventory adjustment; inspected routes do not establish a goods-receipt contract. COMMERCE_WORKFLOWS §§5, 14.4, 14.7 describes receipt workflow and state; PROJECT_STATUS records missing explicit receipt-state CHECK. | Reconcile receipt-state documentation and PO/receipt/ledger acceptance cases; document receipt API boundary and human approval. No schema change in this PR. | A |
| DB-018 | L1 / M2 | unclear | PR #94: supplier/importer, title/customs and accounting evidence remains external (requirements matrix BIZ-004; design traceability DB-018/199). | Obtain required external advice and evidence before supplier commitments or payments. | C |

## API coverage check

- Attributes and size charts: no dedicated administration contracts identified in the inspected API_CONTRACTS §9 routes or §13 shapes; this is a mapping gap, not a definitive absence claim.
- Prices: public/checkout pricing and separate admin price action are referenced; detailed price approval contract not identified in inspected routes.
- Promotions: checkout quote includes promotions; promotion administration, stacking and approval contract not established in inspected routes.
- Goods receipts: inventory adjustment contract is not a goods-receipt contract; receipt workflow exists in COMMERCE_WORKFLOWS §§5, 14.4, 14.7. Dedicated receipt API contract not identified in inspected routes.

## Summary

Nine decisions, twelve gap rows: A 8, B 1, C 2, D 1 (corrected recount of the table). Counts are gap rows, not distinct decisions or closure counts. All nine source statuses remain unclear; no full decision/design/requirement/API/test agreement has been established. No verified status is inferred from PR #94.

## Owner decisions — 22 December 2026

Both Business Owners approved all four recommendations (confirmed in the project conversation).

1. A Business Owner approves publishing, price changes, promotions and impactful (risky) attribute changes. The developer only prepares drafts.
2. Low-stock alert thresholds are set per product variant (SKU) and location. Actual numbers are chosen later.
3. Price and discount rules are written down before coding, and accountant advice is obtained on cost treatment.
4. AI-written product descriptions wait for a later release. Staff write them for now.

These decisions do not authorise coding or schema changes, verify any source, or close any gate. Accounting advice and supplier import, title and customs evidence remain open.

## Remaining checks and boundaries

The original decision entries, PR #94, selected design sections, requirements and planned test entries were inspected. A complete per-decision API, requirement, design and test crosswalk, and all relevant inventory/verification files from PRs #94–#130, have not been independently reconciled. Exact owner approval and outside-advice evidence remain unverified. No security-focused review was performed. This is a working gap list, not a closure assessment. No code, schema or implementation changes are proposed for execution.

## Follow-up review on PR #132 — documentation only

The original rows above are the findings at discovery, not a claim that each fix is still unwritten. The approved amendment supplies proposed design coverage, and the [canonical test register](testing/REQUIREMENT_TEST_TRACEABILITY.md) now contains planned cases. Neither a documented design nor a planned test is executed evidence or full source verification.

| Original A row | Amendment / contract | Planned test | Remaining disposition |
|---|---|---|---|
| DB-010 | Amendment §1; size-chart routes and version fields | NJ-CAT-010-01 | Design documented; verify against original requirements and exact relationships before verification. |
| DB-011 | Amendment §2; category change preview | NJ-CAT-011-01 | Owner approved configurable category depth and explicit inheritance; numeric bounds and URL/SEO policy remain open. |
| DB-012 | Amendment §3; date and translation tables | NJ-CAT-012-01 | Explicit inheritance approved; conditional rules, units, filter normalisation, shared-group representation and product/variant applicability remain open. |
| DB-013 | Amendment §4; attribute impact and version workflow | NJ-CAT-013-01 | Versioned attribute history approved; conversion plans, invalid-value handling, activation evidence and historical snapshot details remain open. |
| DB-016 | Amendment §6; price proposal and approval | NJ-PRI-016-01 | Formula documented; cost allocation, rounding and accountant advice remain open. |
| DB-017 | Amendment §7; promotion targets and sequential discounts | NJ-PRI-017-01 | Launch stacking documented; margin settings, rounding and exception details remain open. |
| DB-018 (threshold) | Amendment §8; variant/warehouse threshold | NJ-INV-018-01 | Rule documented; actual values are later owner settings; verify original test mapping. |
| DB-018 (receipts) | Amendment §9; receipt API and state allow-list | NJ-INV-018-02 | Design documented; reconcile receipt transitions and source evidence; import advice remains open. |

The ninth original A row is not a separate decision: the original list has eight A rows (DB-010, 011, 012, 013, 016, 017 and two DB-018 rows). The prior summary's A 9 count is inconsistent with the actual table. The DB-015 owner decision is now recorded in amendment §5 with NJ-CAT-015-01; it was originally category B, not A. Recount the original table as A 8, B 1, C 2, D 1 (12 rows). The historical owner-decision summary above is retained as a record, not a closure declaration.

### Open design and evidence items

- Category hierarchy depth and margin scope are now decided: category-level target/minimum margins are defaults, with explicit product-level overrides. Numeric target/floor percentages, detailed effective-period handling, low-stock values and calculation settings remain open. This does not settle cost allocation, rounding or accounting treatment.
- The six proposed tables have now been compared field-by-field across the design amendment, data dictionary and schema catalogue. Field-name parity is recorded, but relationship integrity, lifecycle/delete behaviour, effective-period representation, alert-event history and behavioural constraints remain unresolved as detailed in the amendment; do not infer implementation or approval from matching field lists.
- The original-source crosswalk remains partial. Reconcile each decision with its original requirement, design, API and planned tests; do not mark source verified solely because a new design is approved.
- Both outside-advice rows remain open: accounting cost treatment and supplier/importer, title/customs and accounting evidence. No supplier commitment or payment is authorised by this document.
- DB-014 AI drafting remains deferred; no AI provider or automatic publication is approved.
- F-12, F-20, LTI-001, LTI-004 and all other existing gates remain open. No coding, migration, marketplace impact map, Phase 4 or build approval is implied.


## PR #132 reconciliation — subsequent documentation review

The original twelve gap rows (A 8, B 1, C 2, D 1) remain the discovery baseline, not a count of unresolved implementation tasks. No rows have been removed or reclassified by this update. The [design reconciliation](database/CATALOGUE_INVENTORY_GAP_DESIGN.md) now includes field-level comparisons, proposed attribute and commercial/inventory behaviour, and remaining review criteria. The [test register](testing/REQUIREMENT_TEST_TRACEABILITY.md) contains supplemental planned cases; the [API contracts](api/API_CONTRACTS.md) contain proposed route mappings. These are documentary mappings, not executed tests or proof of source verification.

Before requesting merge permission, reconcile the proposed behaviour against the canonical dictionary, workflows, original requirements and test register; identify any remaining discrepancies explicitly. Owner decisions on configurable catalogue action assignments and promotion exceptions remain open. Pricing margin scope is now decided (category defaults with product overrides), but percentages, cost allocation and accounting validation remain open. Accounting and supplier/importer, title and customs advice remain external dependencies. DB-014 remains deferred. Do not treat a proposal as owner approval, or a planned case as passed. F-12, F-20, LTI-001, LTI-004 and other existing gates remain open. No coding, migrations, marketplace impact map or Phase 4 is authorised.


## PR #132 — row-level reconciliation disposition

The following is a documentary crosswalk, not a change to the original classifications or a closure record. References to the amendment are to [CATALOGUE_INVENTORY_GAP_DESIGN](database/CATALOGUE_INVENTORY_GAP_DESIGN.md); test IDs are planned in [the acceptance register](testing/REQUIREMENT_TEST_TRACEABILITY.md). The [API appendix](api/API_CONTRACTS.md) maps the proposed contract boundaries. The original source rows remain the authority for the discovery baseline.

| Original row | Documentary disposition | Remaining prerequisite |
|---|---|---|
| DB-010 A | Amendment §1 and order snapshot reconciliation; NJ-CAT-010-01–06 | Approve snapshot representation, retention, precision and concurrent placement behaviour. |
| DB-011 A | Amendment §2; NJ-CAT-011-01–05 | Configurable depth and explicit no-silent-inheritance are owner-approved; numeric bounds, depth-count convention, safe limit reduction, URL/SEO and redirect policy remain open. |
| DB-012 A | Amendment §3 and attribute reconciliation; NJ-CAT-012-01–10 | Typed values and translations are represented; conditional dependency semantics, unit normalization, filter policy, translation coverage and shared/cross-category applicability remain open. |
| DB-013 A | Amendment §4 and change-control reconciliation; NJ-CAT-013-01–05 | Versioned history is owner-approved; immutable revision content and historical value interpretation are required, while storage/linkage, conversion, invalid-value handling and activation evidence remain open. |
| DB-014 D | AI drafting deferred by owner decision | Separate future scope and approval; no launch implementation. |
| DB-015 B | Amendment §5; NJ-CAT-015-01/02 | Exact grants, scopes and delegation remain under F-12; the recorded action matrix is not a grant. |
| DB-016 A | Amendment §6; NJ-PRI-016-01–06 | Category-default/product-override scope is approved; numeric margins, effective-period end/overlap representation, rounding and allocation remain open; accounting advice is separate. |
| DB-016 C | Cost treatment advice remains external | Written accountant advice and owner-approved coordinated amendment before reliance. |
| DB-017 A | Amendment §7; NJ-PRI-017-01–05 | Sequential percentage calculation is documented; campaign ordering/tie-break, exclusions, intermediate rounding and below-floor exception authority remain open; advanced recommendations remain deferred. |
| DB-018 A (threshold) | Amendment §8; NJ-INV-018-01/05/07 | Available-stock projection is defined; owner selects actual SKU/location values; durable alert/deduplication state, threshold-change trigger and reset semantics remain open. |
| DB-018 A (receipts) | Amendment §9; NJ-INV-018-02–04/06/08/09 | Receipt line classification and cumulative PO quantity rules are clarified; verify state transitions, over-delivery exception authority and ledger projection. |
| DB-018 C | Supplier/importer, title, customs and accounting evidence remains external | Obtain required professional advice and evidence before commitment or payment. |

This crosswalk covers all twelve original rows (A 8, B 1, C 2, D 1); it does not claim twelve closed gaps. The original four owner decisions are retained above. Later proposals do not extend those decisions without approval. The six proposed tables' field and relationship comparisons and the historical snapshot mismatch are documented in the design amendment; they do not constitute a deployed schema. All acceptance cases remain planned or blocked, not passed. Source verification, owner review and external evidence remain distinct from documentary coverage. No gate is closed and no implementation is authorised.


### Original requirement boundary check

The [requirements matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md) maps DB-010–018 to BIZ-002–BIZ-005. The following distinction prevents the new catalogue/inventory cases from being mistaken for complete business-requirement verification:

- BIZ-005 includes variant stock, reservations, movements, POs, goods receipt, damaged/quarantined stock and low-stock controls. The DB-018 receipt and threshold cases cover only a subset. They do not independently verify reservation concurrency, no-negative-stock behaviour, the entire stock ledger or recovery. Retain the original NJ-BIZ-005-03 threshold case alongside the new NJ-INV-018 cases; do not replace it or mark BIZ-005 passed.
- BIZ-004 includes supplier onboarding, authenticity, import chain, customs, title, permits and supplier performance. A receipt or PO approval is not evidence that these obligations are satisfied. The logistics direction is approved, but importer-of-record, title, invoice/customs model and category permits still require qualified Nepal review. Keep LTI-005 and the external DB-018 row open.
- The BIZ-002–BIZ-005 mapping is a requirement-group reference, not proof that every original requirement has been verified. The new planned cases supplement the original register. Owner review of complete coverage and execution evidence remain outstanding under F-20.

This boundary check does not change the original requirement status, approve a supplier commitment, or authorise implementation. No existing entries are removed.


### PR #132 — planned-test reference integrity check

On the PR branch, a textual cross-check of the catalogue, pricing and inventory test IDs in the design amendment, API contracts and consolidated assessment against the canonical planned-test rows found 35 unique IDs, no duplicate rows among those IDs, and no references to missing IDs in those three documents. This is a reference-integrity check only: it does not establish completeness of business requirements, correctness of expected results, execution, source verification or approval. The original business-requirement tests remain in force. All existing gates and external advice requirements remain open.


### PR #132 — owner approval of documentation-only merge approach

The owner approved the approach of merging the documentation reconciliation while explicitly retaining outstanding implementation decisions and external advice. This is approval of the documentation-only approach, not a merge action or approval of proposed policies. No content is removed. The 12 original rows remain classified A 8, B 1, C 2, D 1; the 35 planned test IDs checked above are not executed evidence. Outstanding owner decisions, professional advice and existing gates remain open. No coding, migrations, Phase 4 or implementation is authorised. The owner retains the merge action.


## Owner decision — DB-016 margin scope (23 December 2026)

Both Business Owners approve configuring target and minimum profit margins at both category and product levels. Category-level settings are defaults; an explicitly configured product-level setting overrides the category default for that product. This decision does not approve any numeric percentage, global fallback, cost allocation method, rounding rule, or accounting treatment. Conflicting, missing or out-of-period rules must not be silently resolved by an invented default. Accountant advice remains required before the cost model is relied upon. This is a documentation decision only; no implementation, migration, or gate closure is authorised.


DB-011 clarification: the owner-approved setting is configurable hierarchy depth, not a numeric maximum or URL structure. Proposed safe handling rejects a limit reduction that would strand deeper existing categories until an explicit restructuring plan is approved. No category is automatically reparented or deleted. URL/SEO and redirect behaviour remains a separate unresolved owner decision. These are documentation boundaries, not implementation approval.


DB-012 clarification: the current `validation_rules` field is not authority for executable conditions. Conditional rules require a validated declarative format and acyclic, explicitly applicable dependencies. Numeric unit normalization and translation fallback/coverage remain unresolved; do not infer them from `unit_code` or the language allow-list. Multi-attribute variant filters must match one and the same variant. Shared groups and cross-category applicability need explicit design review consistent with the no-silent-inheritance decision. The added cases are planned only.


DB-013 clarification: the existing `version` counter is not sufficient evidence of historical versioning because the current definition row alone does not preserve prior definition content. Each activated revision must remain interpretable with its options, labels, units, validation and applicability context; existing values must remain tied to their original meaning. The implementation storage model is not approved. No value conversion or activation is permitted without preview, approved disposition and retained evidence.


DB-018 receipt clarification: an in-progress receipt may have unclassified quantities, but every line must reconcile accepted + damaged + rejected = received before the inspected state. Cumulative receipt quantity per PO line must stay within the approved PO unless a separate authorised and evidenced over-delivery exception is approved. Only accepted quantities post to sellable stock, once. This does not approve supplier commitments or replace supplier/importer, title/customs or accounting advice.


## DB-011 owner decision — permanent product URLs, sharing and availability (23 December 2026)

The owner has now decided the customer-facing URL and availability policy. Each product has one permanent public URL independent of category; a category change never changes that product URL. Listed products have a native device/browser Share action and an always-available Copy link action. Public product viewing through a shared URL requires no login and resolves the exact product.

The same URL remains available for out-of-stock, discontinued and fault-withdrawn products. The page shows the relevant pop-up and persistent status, disables ordering while unavailable, and offers same-category, close-price, in-stock alternatives; if none exist, it directs the customer to the main shop. Availability, not listing age, determines presentation. Changed category URLs permanently redirect to their new URL.

This resolves the owner-policy question previously recorded as open, but not the implementation-level specification. Numeric depth bounds/count convention remain open. Also specify the permanent product route/slug, category redirect status and chain behaviour, multiple-category matching, close-price tolerance and ranking, unavailable-record retention, API state mapping and acceptance cases. The owner-approved customer behaviour must not be weakened by these remaining details.

## Final cross-document precedence and disposition — DB-010–018 (23 December 2026)

This section is the controlling documentary disposition for the older discovery rows, crosswalks and examples above. Historical text is preserved; where it conflicts with the later approved decisions or reconciliation notes, this section controls.

- **DB-010:** Product-specific chart overrides and immutable published chart versions are accepted at documentation level. An order must preserve the exact purchase-time guide as a self-contained snapshot or explicit absence. Exact payload/schema field, retention, precision/units and checkout-versus-publication concurrency remain unresolved and must be coordinated across dictionary/API before implementation.
- **DB-011:** Category-independent permanent product URLs, public viewing/sharing, unavailable-product persistence/status, ordering disablement, alternatives/fallback, availability-over-age and permanent redirects for changed category URLs are owner-approved policy. Older rows saying URL/SEO/redirect policy remains wholly open are superseded. Route/slug, redirect status/chains, numeric hierarchy-depth bounds/count convention, multiple-category matching, close-price tolerance/ranking, unavailable-record retention and API state mapping remain technical details.
- **DB-012:** Typed values, stable option keys, declarative allow-listed acyclic conditions and explicit no-silent-inheritance are the behavioural baseline. Unit catalogue/conversion precision and rounding, translation coverage/fallback, shared-group representation and cross-category applicability remain unresolved. Multi-attribute filtering must match the same variant.
- **DB-013:** Versioned history means prior complete definition meaning remains interpretable for existing values. A counter alone is insufficient. Immutable revision/value linkage or equivalent snapshots, conversion and invalid-value disposition, and activation evidence remain unresolved; no silent reinterpretation or conversion.
- **DB-014:** AI drafting remains deferred; no provider, workflow or automatic publication is approved.
- **DB-015:** The action matrix is illustrative, not a permission grant. Configurable assignments, scope, delegation, exceptions and audit evidence require owner approval. No access-control/RLS review is claimed; independent qualified review remains required. F-12 stays open.
- **DB-016:** Category target/minimum margins are defaults; explicit product settings override them for that product. Numeric percentages, global fallback, effective-period end/overlap, cost allocation, suggested-price rounding and written accountant advice remain open. A proposal never activates a live price.
- **DB-017:** Only the existence of the stacking-policy field is approved. Older sequential-discount wording and tests are historical, not launch policy. Campaign combination/default, ordering/tie-break, inclusion/exclusion precedence, intermediate rounding and below-floor exception authority remain unapproved. Do not execute NJ-PRI-017-03 as written or silently combine/order campaigns.
- **DB-018:** Receipt line classification, PO quantity reconciliation, accepted-only idempotent sellable posting and advisory replenishment are documented. Alert event/deduplication/reset/re-arm and threshold-change trigger, stock-count/ledger reconciliation, discrepancy authority, replenishment approval and supplier/import/title/customs/accounting evidence remain open. Proposed re-arm test outcomes are not policy approval.

All acceptance cases remain planned or blocked, not executed. Original business requirement tests remain in force; DB-018 cases do not prove full BIZ-005 coverage, and receipt/PO records do not satisfy BIZ-004 supplier/import compliance. Source verification, owner approval, professional advice, independent review and test execution are separate gates. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. No implementation, migration, security review, marketplace impact map, Phase 4 or merge is authorised by this reconciliation.


## DB-011 final owner-policy approval and supersession — 23 December 2026

The Business Owner approved the exact consolidated DB-011 policy now recorded in DECISIONS.md. This later decision supersedes earlier wording that category depth is configurable without a numeric maximum and earlier wording that product URL format, hierarchy bounds or alternative-ranking priority were still awaiting owner policy decisions.

Controlling policy: product URLs use `/products/product-name-ID`; the unique product ID is permanent and independent of product name/category; old product-name URLs permanently redirect to the current canonical URL; category depth is at most three levels including the top-level category; sharing uses the native device/browser share menu with Copy link always available; public product viewing requires no login; unavailable products retain their URL, disable ordering and show the approved pop-up plus persistent status wording; and up to eight in-stock alternatives are ranked by category relevance, then product type or brand relevance, then closest price. If no suitable alternatives exist, link to the main shop page.

Still-open technical specification only: slug normalization/ID representation, redirect status and canonical/chain mechanics, discontinued/fault-withdrawn record retention, API availability-state mapping, multiple-category matching, exact price tolerance and tie-breaking. Do not describe the newly approved policy points as unresolved owner decisions. Tests remain planned/unexecuted. This note does not authorise implementation, migration, professional-gate closure, independent assurance or merge of PR #132.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 2. Published chart versions

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. Checkout and publication concurrency

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Snapshot retention

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, database trigger, application code, test execution/pass, independent assurance or professional-gate closure is claimed or authorised by these documentation approvals. F-12, F-20 and the applicable legal/independent assurance gates remain open. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


## DB-018 owner-approved low-stock alert lifecycle policy — 23 December 2026

The Business Owner explicitly approved the following exact low-stock alert lifecycle policy:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### B. Evidence provenance and verification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### C. Document integrity, versions and preservation

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Business relationship and traceability

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### E. Import, customs and landed-cost safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Retention, legal holds and disposal

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### G. Retrieval, access and disclosure

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### H. Audit, reconciliation and operational safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### I. Technical boundaries

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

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

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.
