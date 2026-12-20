# DB Decision Release and Marketplace Impact Register

**Status:** Working classification register — Batch 1 of 10 (DB-001–DB-025)  
**Baseline:** Phase 3 Decision History and Phase 3 Decision Traceability Matrix on `main` after PR #48 (20 December 2026)  
**Purpose:** Record one proposed release classification and one marketplace-impact assessment for each original DB decision.  
**Boundary:** This is a planning classification only. It does not amend approved Phase 3 decisions, authorise implementation, close external gates or change the historical approval status.

## 1. Classification key

### Proposed release class
- **G — Gate / prerequisite:** foundational, legal, security, provider or other control that must be resolved before the affected implementation/release.
- **L1 — Initial release candidate:** required for the initial single-vendor customer/store operation, subject to applicable gates.
- **L2 — Later release candidate:** useful capability deliberately staged after the initial release.
- **F — Future conditional:** future/optional/AI or wider business capability requiring separate scope and design before inclusion in a release.

A proposed band is not a statement that a requirement is implemented, tested, legally cleared or launch-ready. Where a capability has a release candidate band and a separate legal/provider prerequisite, the gate is stated in the rationale.

### Marketplace impact
- **M0 — No material marketplace impact:** no direct dependency identified.
- **M1 — Shared foundation:** common platform, security, catalogue, order or operational control that a later marketplace may reuse, but does not itself establish seller tenancy.
- **M2 — Marketplace schema-readiness:** logical design must account for seller identity, ownership, attribution, isolation or financial separation before the Phase 3 baseline is amended.
- **M3 — Marketplace-specific capability:** directly implements seller onboarding, seller operations, marketplace settlement or other seller-facing capability.

Marketplace impact is assessed against the owner direction: marketplace remains in the planned product, initial single-vendor launch stays dark, Phase 3 requires a controlled schema-readiness impact assessment, and complete seller workflows are a later feature-complete-but-dark milestone behind one master switch.

## 2. Batch 1 — DB-001 to DB-025

| Decision | Original decision area / concise source description | Proposed release class | Marketplace impact | Rationale, dependency and confidence |
|---|---|---:|---:|---|
| DB-001 | PostgreSQL/Supabase platform foundation (range-level label in current traceability) | L1 | M1 | Core database platform supports initial commerce and later shared marketplace foundations. Existing provider/platform verification remains required. **Medium confidence:** individual title is not separately labelled in the historical decision text surfaced for this range. |
| DB-002 | Identity foundation (range-level label) | L1 | M1 | Customer and staff identity is required for initial operations and reusable for future seller identities, but does not itself define seller tenancy. Detailed authentication/account design remains outside Phase 4, which has not started. **Medium confidence:** individual title is not separately labelled in the historical record. |
| DB-003 | Region and environment strategy (range-level label; Mumbai region noted in traceability) | G | M1 | Actual region availability, plan constraints, data location, environment separation and provider capability must be verified before project creation and implementation. Shared infrastructure foundation. **Medium confidence:** individual title is not separately labelled in the historical record. |
| DB-004 | Customer/staff roles and access foundation (range-level label) | L1 | M1 | Initial customer/owner/staff permissions are required; future seller roles must be added only through the marketplace impact amendment. **Medium confidence:** individual title is not separately labelled in the historical record. |
| DB-005 | Customer/staff role and security controls (range-level label) | L1 | M1 | Least-privilege role separation and owner-controlled administration support launch and provide shared foundations. No seller role or seller permission is inferred. **Low-to-medium confidence:** individual wording needs a precise source cross-reference. |
| DB-006 | Product variant and sizing foundation (range-level label) | L1 | M1 | Variant identity, size/colour and stock accuracy are central to initial catalogue operations and could be reused by seller-owned listings later; seller ownership is not currently represented. **Medium confidence:** individual title is not separately labelled in the historical record. |
| DB-007 | Row Level Security policy matrix | G | M2 | The RLS design was approved as a Phase 3 specification on 18 December 2026. Implementation security tests remain a release gate. Marketplace schema readiness must extend the current single-vendor ownership model to tenant-safe seller scopes without weakening existing policies. |
| DB-008 | API/workflow contracts | L1 | M2 | The API/workflow design was approved as a Phase 3 specification on 18 December 2026. Initial customer/order contracts are launch foundations; marketplace-specific seller endpoints and attribution require a coordinated amendment and are not implied by the existing contracts. |
| DB-009 | Layered security (range-level label) | G | M1 | Security controls are prerequisites to implementation and launch; marketplace later reuses the common baseline but needs additional tenant isolation and seller-specific threat coverage. **Medium confidence:** individual title is not separately labelled in the historical record. |
| DB-010 | Product measurement charts and product-level customisation | L1 | M1 | Approved sizing and category chart behaviour supports the initial catalogue. Seller-specific ownership of charts or content is not inferred. |
| DB-011 | Product categories and category assignment | L1 | M1 | One primary category with optional additional categories is needed for initial discovery and supports later catalogue reuse. Seller ownership and seller-specific category permissions remain un-designed. |
| DB-012 | Category-specific product attributes and controlled administration | L1 | M1 | Public attributes support product specifications, filters and BIZ-007 search. Attribute definitions and values must remain validated and publication-controlled. Seller-scoped administration is a later amendment. |
| DB-013 | AI-assisted product descriptions, specifications and translations; human review before publication | L2 | M1 | AI drafting is not an initial-release dependency; human-reviewed catalogue content is required, but AI assistance can be staged. Seller-submitted content would require additional trust, review and ownership controls. |
| DB-014 | Product publishing and catalogue permissions | L1 | M2 | Owner/staff-controlled product publication is required for initial retail. Marketplace seller submission, owner approval, seller-scoped permissions and seller listing lifecycle need explicit schema/API/workflow impact design. |
| DB-015 | Product cost calculation and owner-approved pricing | L1 | M1 | Reliable landed-cost and owner-approved retail pricing are initial business controls. Marketplace commission and seller net-payable accounting are not covered by this single-vendor pricing decision and must be designed separately. |
| DB-016 | Discounts and promotional pricing recommendations | L2 | M1 | The recommendation capability is advisory and later-stage; deterministic approved promotions may be separately specified for launch. Marketplace promotion funding and seller/platform discount allocation remain unresolved. |
| DB-017 | Inventory lifecycle, stock ledger and replenishment | L1 | M2 | Accurate variant-level stock, reservations, returns and purchasing are initial operational requirements. Marketplace readiness must later define seller-owned stock, location/fulfilment attribution, reservation authority and tenant-safe inventory access. |
| DB-018 | Supplier purchase orders, receiving and procurement | L1 | M1 | Procurement and stock receiving support initial retail. Marketplace sellers are not suppliers by default; supplier procurement records must not be repurposed as seller accounts or seller settlement records. Importer/customs/accounting evidence remains an external gate. |
| DB-019 | Configurable order processing and automation | L1 | M2 | Core order lifecycle is initial-release critical. Marketplace extension must attribute order items, fulfilment, seller responsibility, seller-level state and financial effects without changing the approved single-vendor model by inference. |
| DB-020 | Customer-requested order cancellation and change requests | L1 | M1 | Customer self-service with controlled staff escalation is an initial commerce workflow. Marketplace-specific seller consultation/approval and multi-seller order consequences require later design. |
| DB-021 | Customer order tracking and delivery exception alerts | L1 | M1 | Customer tracking and staff exception handling are initial operational needs. Courier integration and live tracking depend on provider capability and evidence. Marketplace fulfilment attribution is a later extension. |
| DB-022 | Customer order notifications and delivery monitoring | L1 | M1 | Essential transactional communications and failure monitoring support launch. Channel availability, cost, consent and delivery receipts require provider verification. Seller-specific notification routing is a later extension. |
| DB-023 | Customer returns, exchanges and refunds | G | M2 | The workflow is essential to commerce, but the legal policy and statutory interaction require Nepal-qualified legal review before launch. Marketplace readiness also requires seller responsibility, platform/customer remedy ownership, refund allocation and settlement reversal design. |
| DB-024 | Electronics warranty and after-sales support | L1 | M1 | Required where the catalogue includes products with warranty promises. Warranty terms, supplier/manufacturer service capacity and Nepal legal requirements must be verified. Seller-specific warranty responsibility requires later marketplace design. |
| DB-025 | Product recalls and safety warnings | G | M2 | Safety case handling, stop-sale/quarantine, traceability and customer remedy are pre-launch controls. Marketplace readiness must later support seller/product/batch responsibility and seller-linked customer/order impact without delaying urgent safety action. |

## 3. Source quality and interpretation notes

1. The historical decision file explicitly labels DB-019 onward. DB-001–DB-018 are represented in the historical design content and the approved traceability matrix, but the current historical text does not expose a separate numbered heading for each of DB-001–DB-009. Their descriptions above therefore use the traceability matrix's range-level labels and are marked with confidence notes rather than inventing exact decision titles.
2. DB-010–DB-018 are mapped to the sequential product catalogue, content, publishing, pricing, promotion, inventory and procurement decisions in the historical record. The source-to-ID mapping should be confirmed against the original decision chronology before these rows are treated as high-confidence.
3. DB-023 and DB-025 are classified G because the legal/safety policy and evidence prerequisites must be resolved before the affected workflow is enabled. This does not mean the customer-service capability is out of initial-release scope.
4. DB-007 and DB-008 retain their existing Phase 3 design approval status. Proposed release class does not reopen or alter that approval.
5. Marketplace M2 flags identify areas needing coordinated Phase 3 schema-readiness analysis; they do not approve any table, column, RLS policy, API or workflow change.

## 4. Batch status

- Decisions individually assessed in this batch: **25 / 230**.
- Decisions remaining: **205**.
- No original decision wording or historical approval status has been changed.
- No Phase 3 amendment is made by this register.
- No application code, SQL, migration, database object, integration or deployment work is included.
- Confidence remains provisional where the historical record does not expose a separately labelled decision title or where the original chronology needs reconciliation.
