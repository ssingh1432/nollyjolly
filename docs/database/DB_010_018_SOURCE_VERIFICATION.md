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
