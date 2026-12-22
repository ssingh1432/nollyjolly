# DB-010–DB-018 source verification batch

## Status and method

Documentation-only review under the unchanged PR #61 classification rules. This batch compares the historical owner decision entries in PHASE_3_DECISION_HISTORY.md §9 with the current register and selected catalogue, pricing, procurement and inventory design sections. It does not establish implementation, specialist assurance or final approval of detailed designs. Existing classifications and marketplace impact tags are unchanged. Source verification is partial until the outstanding evidence below is resolved.

## Individual source crosswalk

All history references below are to PHASE_3_DECISION_HISTORY.md §9, which records Business Owner approval on 16 December 2026 and identifies outstanding detailed design work. References to the traceability matrix are grouped, not individual approval evidence.

| ID | Existing L / M | Current design reference and finding | Remaining evidence or scope |
|---|---|---|---|
| DB-010 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 size chart templates, versions, measurements, values and product assignments; CORE_COMMERCE_DATA_DICTIONARY size chart sections. Reusable category charts and product overrides are represented. | Confirm detailed override/version lifecycle and individual design approval. |
| DB-011 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 products, categories and product_categories. Primary and additional categories are represented. | Confirm category-default behaviour and hierarchy details against approved requirements. |
| DB-012 | L1 / M1 | DOMAIN_MODEL §5; SCHEMA_CATALOG §5 product_attribute_definitions, product_attribute_values and variant_attribute_values; CORE_COMMERCE_DATA_DICTIONARY corresponding sections. Descriptive and variant attributes are distinct. | Final attribute catalogue and detailed validation/approval evidence pending. |
| DB-013 | L1 / M1 | SCHEMA_CATALOG §5 and CORE_COMMERCE_DATA_DICTIONARY product_attribute_definitions describe typed validation. | Attribute administration impact review, controlled activation and version history are not established by these table definitions alone; workflow and approval evidence pending. |
| DB-014 | L2 / M0 | DOMAIN_MODEL §5 and SCHEMA_CATALOG §5 product_translations describe content and publication state; they do not establish an AI drafting workflow. | Provider, review workflow and detailed schema pending; no automatic publication or unsupported facts. |
| DB-015 | L1 / M2 | Historical decision and existing register identify catalogue permissions. | Detailed permission matrix and workflow approval remain missing; no new seller role or marketplace permission is approved. No security assessment is performed here. |
| DB-016 | L1 / M1 | SCHEMA_CATALOG §5 variant_prices and price_history; §6 landed_cost_batches, expenses and allocations; CORE_COMMERCE_DATA_DICTIONARY §12 and §13. Approved price records and landed cost structures are represented. | Suggested price formula, cost allocation, owner approval workflow and accountant validation remain open. |
| DB-017 | L2 / M2 | SCHEMA_CATALOG §5 promotion_campaigns, coupons and order_promotions; CORE_COMMERCE_DATA_DICTIONARY §12. Approval reference and expiry fields are represented. | Recommendation logic, guardrails, stacking and approval workflow need individual verification; L2 recommendations do not defer required launch controls. |
| DB-018 | L1 / M2 | DOMAIN_MODEL §6; SCHEMA_CATALOG §§6–7; CORE_COMMERCE_DATA_DICTIONARY §5 and §7. Stock ledger, balances, reservations, purchase orders and receipts are represented. | Verify detailed replenishment, reconciliation and approval workflows; supplier commitments and payments require human approval. Accounting and marketplace ownership remain separate. |

## Evidence handling

The historical entries support the recorded decisions, not a claim that every detailed design has been approved. The register's mixed source labels should not be converted wholesale to verified. The references above are a first individual crosswalk, not proof of complete requirement or planned-test coverage. Next reconcile each applicable BIZ requirement and planned test ID against its exact source, record gaps and seek owner approval where necessary. Do not infer missing requirements or create new schema from this review.

## Boundaries

PR #61 rules remain unchanged. F-12 and F-20 deliberately remain open; LTI-001 and LTI-004 remain open. COD remains deferred subject to the existing written professional advice gate. No coding, marketplace Phase 3 impact map or coordinated design amendment is authorised by this batch. No change to canonical completion counts is proposed here.
