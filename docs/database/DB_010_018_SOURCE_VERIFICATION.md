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
