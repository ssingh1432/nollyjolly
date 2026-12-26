> **Read [ROADMAP.md](../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# Current marketplace assessment checkpoint — 24 December 2026

**Current baseline:** `main` at `646f7300d3cc5574f75fcc30a31f4fb02c5e0421` (post-PR #143). PR #147 proposes the row-level inventory of all 123 current M2 decisions, including the rationale, source references, explicit requirement IDs and supporting test references carried by the current register. It remains open/unmerged and is an inventory, not the completed seller-impact map.

The complete exact source-section-to-design-section comparison, affected-document change map, owner resolution of the zero-M3 question and coordinated Phase 3 logical design amendment remain outstanding. No DB marketplace tag, schema, table, column, API, RLS policy or workflow is changed by this checkpoint. The approved single-vendor initial launch and future marketplace-disabled boundary remain unchanged.

---

# Stage 6 — Marketplace Phase 3 impact assessment: evidence and gap register

**Prepared:** 24 December 2026  
**Baseline:** `main` after PR #141 merge, commit `3a957209cceacbc7be4c11cadf2aef08ed74b051`  
**Status:** Preliminary impact inventory and design-gap assessment; **not** the completed coordinated Phase 3 amendment required by Stage 6 criterion 4.  
**Authority:** Business Owner scope direction is recorded in `docs/business/OWNER_SCOPE_DECISIONS_AND_IMPACT_ASSESSMENT.md`. This report does not approve schema changes, seller activation or implementation.

## 1. Owner requirement and current design boundary

The approved direction is a single-vendor initial launch with future marketplace-seller capability retained in the planned product, disabled by default and ultimately controlled by one owner-only master switch. The current approved Phase 3 design is single-vendor. Seller identity, seller-owned catalogue/inventory/order attribution, tenant-safe access, financial segregation, seller settlement, disputes and marketplace operating controls must be assessed together; no guessed columns or tables may be added.

## 2. Current register classification snapshot

A fresh first-row count of the 230 unique DB decisions gives:

| Marketplace tag | Rows | Interpretation |
|---|---:|---|
| M0 | 1 | No identified marketplace dependency |
| M1 | 106 | Shared foundation only |
| M2 | 123 | Seller-aware design dependency |
| M3 | 0 | Marketplace-specific capability |

The current register therefore identifies **123 M2 decisions** requiring seller-aware design assessment. They are:

DB-007, DB-008, DB-015, DB-017, DB-018, DB-019, DB-020, DB-021, DB-023, DB-025, DB-044, DB-045, DB-046, DB-047, DB-048, DB-049, DB-050, DB-051, DB-052, DB-053, DB-054, DB-055, DB-056, DB-057, DB-058, DB-059, DB-060, DB-064, DB-065, DB-067, DB-068, DB-069, DB-070, DB-071, DB-072, DB-095, DB-096, DB-103, DB-104, DB-108, DB-109, DB-110, DB-111, DB-112, DB-117, DB-118, DB-122, DB-123, DB-124, DB-125, DB-127, DB-128, DB-129, DB-130, DB-131, DB-132, DB-133, DB-134, DB-135, DB-136, DB-137, DB-138, DB-139, DB-140, DB-141, DB-142, DB-143, DB-144, DB-145, DB-146, DB-147, DB-148, DB-149, DB-150, DB-155, DB-156, DB-157, DB-158, DB-159, DB-160, DB-162, DB-164, DB-165, DB-168, DB-169, DB-170, DB-171, DB-172, DB-175, DB-178, DB-182, DB-183, DB-184, DB-186, DB-187, DB-188, DB-189, DB-190, DB-194, DB-195, DB-196, DB-197, DB-198, DB-199, DB-200, DB-201, DB-202, DB-203, DB-206, DB-207, DB-210, DB-211, DB-212, DB-213, DB-215, DB-223, DB-224, DB-225, DB-226, DB-227, DB-228, DB-229, DB-230.

The register currently has **zero M3 DB rows**. The seller-specific capability is separately represented in BIZ-FUTURE-SELLER and LTI-007. This is a reconciliation question, not permission to reclassify: the Business Owners must confirm whether seller onboarding/listing/order/settlement capabilities are adequately represented outside the DB-001–230 decision set or whether a specific decision-level M3 classification is missing. Do not change any M tag in this report.

## 3. Required coordinated impact surfaces

The following canonical documents must be assessed together; updating one in isolation would create a partial or contradictory marketplace design:

| Design surface | Required assessment |
|---|---|
| Decision history and combined DB register | Preserve original decisions; identify each M2 decision's seller-aware dimension and any M3 capability decision. |
| Domain model | Seller identity, verification lifecycle, seller ownership and attribution across product, variant, inventory, order, item, shipment, return and financial records. |
| Schema catalogue and data dictionary | Seller-linked ownership/attribution and immutable history; no guessed table/column additions before full impact review. |
| Access control / RLS | Tenant-safe row and field isolation; server-side enforcement; owner/staff/seller/customer boundaries; default-deny behaviour while master switch OFF. |
| API contracts | Seller onboarding, listing moderation, seller-owned catalogue operations, seller order access, fulfilment, disputes, settlement and administrative routes; all unavailable while OFF. |
| Commerce workflows | Seller verification, listing approval, order/item attribution, fulfilment responsibility, cancellations, returns, refunds, disputes and seller/platform exception ownership. |
| Financial model and reconciliation | Commission basis, discounts/funding, fees, settlement schedule, reserves, refunds, chargebacks, payout evidence and separation of platform/customer/seller funds. |
| Privacy and data governance | Seller/customer role boundaries, notices, lawful basis, processor/controller roles, retention, rights requests, disclosure and cross-border processing. |
| Audit and operations | Master-switch authority, maker/checker or compensating review, change history, emergency disable, incident response, seller support and reconciliation. |
| Testing and release controls | Negative tests while OFF; tenant-isolation tests; seller ownership/attribution; settlement/refund reconciliation; feature completeness before activation; no launch seller routes. |

## 4. Commercial/legal decisions still open

The owner impact assessment already identifies six unresolved marketplace commercial/legal decisions:
1. Commission rate.
2. Commission basis before/after discounts.
3. Promotional discount funding.
4. Payout schedule.
5. Refund, chargeback and reserve rules.
6. Legal classification and required authorisation.

In addition, the following evidence remains necessary before marketplace activation: qualified Nepal legal/tax/accounting advice; government registration/listing/licensing evidence; written bank/payment-provider approval for the exact collection and settlement flow; seller agreements; customer disclosures; privacy terms; product/logistics responsibility allocation; and operational/security acceptance.

## 5. Assessment disposition

This preliminary assessment identifies the M2 decision set and the cross-document design surfaces, but it does not yet give an individual seller-impact rationale for every M2 row or a complete DB-to-document change map. The current 230-row source verification remains incomplete, so the M2 set must be validated against each original decision and current design before a coordinated amendment is drafted.

**Stage 6 criterion 4 remains open.** The next valid deliverable is a row-by-row marketplace impact map for all 123 M2 decisions, with exact source sections, seller-aware dimension, affected canonical documents, requirement/test references, and explicit no-change/changed-design disposition. Only after that map is reviewed should a coordinated logical design amendment be proposed. No implementation, schema migration, seller onboarding, marketplace activation or change to approved single-vendor design is authorised.
