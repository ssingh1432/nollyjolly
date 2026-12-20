# DB Decision Release and Marketplace Impact Register

**Status:** Working classification register — Batches 1–3 of 10 (DB-001–DB-075)  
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

## 5. Source quality and interpretation notes

1. The historical decision file explicitly labels DB-019 onward. DB-001–DB-018 are represented in the historical design content and the approved traceability matrix, but the current historical text does not expose a separate numbered heading for each of DB-001–DB-009. Their descriptions above therefore use the traceability matrix's range-level labels and are marked with confidence notes rather than inventing exact decision titles.
2. DB-010–DB-018 are mapped to the sequential product catalogue, content, publishing, pricing, promotion, inventory and procurement decisions in the historical record. The source-to-ID mapping should be confirmed against the original decision chronology before these rows are treated as high-confidence.
3. DB-023 and DB-025 are classified G because the legal/safety policy and evidence prerequisites must be resolved before the affected workflow is enabled. This does not mean the customer-service capability is out of initial-release scope.
4. DB-007 and DB-008 retain their existing Phase 3 design approval status. Proposed release class does not reopen or alter that approval.
5. Marketplace M2 flags identify areas needing coordinated Phase 3 schema-readiness analysis; they do not approve any table, column, RLS policy, API or workflow change.

## 6. Batch 1 status (historical)

- Decisions individually assessed in Batch 1: **25 / 230**.
- At the time Batch 1 was completed, decisions remaining were **205**.
- No original decision wording or historical approval status has been changed.
- No Phase 3 amendment is made by this register.
- No application code, SQL, migration, database object, integration or deployment work is included.
- Confidence remains provisional where the historical record does not expose a separately labelled decision title or where the original chronology needs reconciliation.


## 3. Batch 2 — DB-026 to DB-050

| Decision | Original decision area / concise source description | Proposed release class | Marketplace impact | Rationale, dependency and confidence |
|---|---|---:|---:|---|
| DB-026 | Customer complaints and disputes | L1 | M1 | Accessible complaint intake, case ownership, escalation and auditable resolution are essential customer-service controls for initial commerce. Nepal statutory deadlines, escalation routes and retention require legal verification before launch. **High confidence** in source title. |
| DB-027 | Customer account security and session management | G | M1 | Authentication, MFA/recovery safeguards, server-side session revocation and ownership enforcement are security prerequisites for account features. Detailed design belongs to the not-yet-started Phase 4; current provider capabilities must be verified. |
| DB-028 | Customer sign-in methods and identity-provider choices | L1 | M1 | Email/password is a baseline candidate; Google and phone OTP are conditional on provider support, Nepal delivery, cost, abuse controls and owner enablement. Do not treat every provider as committed or enabled. |
| DB-029 | Customer registration information and profile completion | L1 | M1 | Minimal registration and progressive collection support initial customer accounts and checkout. Field inventory, retention and legal basis must align with DB-030 and the approved privacy baseline. |
| DB-030 | Customer personal-data privacy and governance | G | M1 | Data inventory, lawful purpose, consent, retention, rights handling, processor safeguards and breach response are foundational prerequisites. Nepal legal/privacy review and operational procedures remain outstanding. |
| DB-031 | Saved delivery addresses and map-pin locations | L1 | M1 | Multiple saved addresses and customer-selected map pins support checkout and delivery. Mapping/geocoding provider, cost, availability, location-data minimisation and consent require verification; no marketplace seller location model is inferred. |
| DB-032 | Customer phone-number verification and sensitive-action checks | G | M1 | Phone verification is a security and fraud-control prerequisite where phone numbers are relied upon, including the intended COD workflow. OTP provider, delivery reliability, cost, privacy and COD legal/accounting gates remain open. |
| DB-033 | Customer password reset and account recovery | G | M1 | Secure verified-email/phone recovery and controlled staff-assisted exceptions are required before account access is enabled. Recovery channels, provider support and anti-takeover controls belong to Phase 4 design. |
| DB-034 | Guest checkout and post-purchase account linking | L1 | M1 | Guest checkout reduces purchase friction and is an initial commerce capability. Secure order ownership, verified account linking, privacy and duplicate-account handling require detailed design and tests. |
| DB-035 | Order invoices and receipts delivery | G | M1 | Customer documents are required, but the legally correct document type, issue trigger, numbering, tax treatment and delivery channels must be confirmed by Nepal-qualified advisers before the workflow is enabled. |
| DB-036 | Multi-shipment invoicing and fulfilment documents | G | M1 | Split-shipment documents and financial reconciliation depend on verified Nepal accounting rules and the actual fulfilment arrangement. Preserve parent-order linkage and avoid duplicate or premature invoicing. |
| DB-037 | Partial availability and unavailable order items | L1 | M1 | Customer choice for available/unavailable quantities supports reliable initial fulfilment. Depends on atomic stock reservation, shipment allocation, clear customer consent and consistent payment/refund treatment. |
| DB-038 | Product becomes unavailable after customer payment | L1 | M1 | Explicit exception handling and customer-approved refund, wait or alternative options are essential commerce safeguards. Refund approval, accounting allocation, stock revalidation and provider/legal controls remain prerequisites. |
| DB-039 | Failed COD delivery and customer risk review | G | M2 | COD is intended for launch but remains blocked pending LTI-001/LTI-004 advice and a controlled Phase 3 amendment. Fair attribution, appeal and human review are required; marketplace seller responsibility and settlement effects need schema-readiness analysis. |
| DB-040 | Customer delivery-address changes after order placement | L1 | M1 | Controlled pre-dispatch address changes support customer service. Preserve immutable order-time history, revalidate serviceability and prevent unauthorised changes after dispatch. |
| DB-041 | Customer delivery date and time-slot changes | L2 | M1 | Useful self-service capability, but depends on verified capacity, operating schedules, courier/serviceability data and reliable slot commitments. Stage after core delivery operations are established. |
| DB-042 | Delivery-delay detection, customer updates and resolution tracking | L1 | M1 | Timely customer updates and staff escalation are important initial operational controls. Distinguish confirmed delay from risk/stale tracking and verify courier event availability before making promises. |
| DB-043 | Delivery confirmation and proof of delivery | L1 | M1 | Shipment-level delivery evidence is required for reliable order closure and disputes. OTP or other evidence depends on courier capability, privacy safeguards and provider verification. |
| DB-044 | Incomplete orders and missing-item reports | L1 | M1 | Customer reporting, dispatch comparison and controlled remedies are core post-purchase support. Evidence must be proportionate; refunds/replacements require authorised approval and split shipments must be reconciled. |
| DB-045 | Products damaged during delivery | L1 | M1 | Damage reporting and fair investigation/remedy are essential customer protections. Legal time limits, courier evidence, evidence retention and refund/replacement controls require verification. |
| DB-046 | Wrong product, colour, size or variant received | L1 | M1 | Order-snapshot versus dispatched-variant checks and authorised correction are core fulfilment safeguards. Requires reliable pick/pack evidence, return/quarantine handling and lawful remedies. |
| DB-047 | Quantity shortage in a delivered order | L1 | M1 | Item/quantity-level reporting and reconciliation protect customers and financial accuracy. Depends on shipment-level records, partial-refund accounting, evidence and authorised remedy controls. |
| DB-048 | Extra item received that was not ordered | G | M1 | The report and investigation workflow is an initial customer-protection need, but treatment of unsolicited goods, return/collection costs and privacy incidents requires Nepal legal review before policy automation. Do not charge customers without explicit agreement. |
| DB-049 | Order reported not received despite courier-delivered status | G | M2 | Evidence-based investigation and remedy are required, but courier proof standards, privacy and legal treatment need verification. Marketplace readiness must account for seller/fulfilment responsibility and financial remedy allocation. |
| DB-050 | Counterfeit or suspected counterfeit reports | G | M2 | Authenticity standards, supplier traceability, Nepal legal/regulatory duties and proportionate stop-sale/remedy controls are pre-launch safeguards. Marketplace design must later attribute seller responsibility and preserve urgent platform-wide safety controls. |

## 4. Batch status

- Decisions individually assessed in this batch: **25 / 230** (DB-026–DB-050).
- Cumulative decisions individually assessed: **50 / 230**.
- Decisions remaining: **180**.
- Proposed classifications remain planning labels, not implementation, legal clearance, test evidence or launch approval.
- No original decision wording or historical approval status has been changed.
- No Phase 3 amendment is made by this register.
- No application code, SQL, migration, database object, integration or deployment work is included.
- Legal, provider, accounting and operational dependencies are retained in the row rationales; confidence is high for the individually headed DB-026–DB-048 source titles and based on the traceability/source index for DB-049–DB-050.


## 7. Batch 3 — DB-051 to DB-075

| Decision | Original decision area / concise source description | Proposed release class | Marketplace impact | Rationale, dependency and confidence |
|---|---|---:|---:|---|
| DB-051 | Post-sale product recall management | G | M2 | Recall traceability, stop-sale/dispatch controls, customer notification and authorised remedies are safety prerequisites. Marketplace readiness must preserve seller/product/batch attribution while allowing urgent platform-wide protective action. Nepal recall duties and authority procedures require verification. |
| DB-052 | Customer product-safety incident management | G | M2 | Dedicated incident intake, conservative triage and proportionate authorised holds are pre-launch safety controls. Seller/product/batch responsibility and cross-seller incident visibility need marketplace design; qualified safety/legal protocols remain required. |
| DB-053 | Missing accessories or product components | L1 | M1 | Customer reporting, purchase-time package-content comparison and authorised remedy support basic post-purchase service. Supplier specifications and Nepal consumer-law treatment require verification. |
| DB-054 | Missing or incorrect product documentation | L1 | M1 | Correct manuals, warranty and safety documents are part of accurate product fulfilment. Verify authoritative sources, category-specific legal duties, secure delivery and safety escalation before launch. |
| DB-055 | Expired, invalid or unfulfilled warranty promises | L1 | M1 | Warranty claim handling is needed where products carry warranty promises. Preserve purchase-time terms and distinguish commercial warranty from statutory rights; supplier/manufacturer service capability and Nepal legal treatment require verification. |
| DB-056 | Products not matching advertised specifications | L1 | M2 | Purchase-time listing snapshots, conformity checks and authorised remedies are essential consumer protections. Marketplace readiness must attribute listing claims and seller responsibility; Nepal legal conformity standards require review. |
| DB-057 | Missing or incorrect product safety information | G | M2 | Verified safety information and rapid, proportionate stop-sale/dispatch controls are pre-launch safeguards. Marketplace design must support seller/listing accountability without weakening central safety intervention. Product-category standards and regulator duties require specialist verification. |
| DB-058 | Manufacturer or regulatory product recall management | G | M2 | Verified recall notices, affected-unit/customer traceability, protective holds and controlled remedies are mandatory safety capabilities. Seller attribution and cross-seller recall coverage require marketplace design; Nepal regulator deadlines and release rules remain unverified. |
| DB-059 | Suspected counterfeit product risk management | G | M2 | Supplier/authenticity evidence, customer reporting, precautionary controls and lawful remedies are pre-launch trust safeguards. Seller responsibility and platform-level investigation/hold powers need marketplace design; authenticity standards and legal procedures require advice. |
| DB-060 | Country-of-origin declarations and discrepancy management | G | M2 | Origin claims, supporting evidence and discrepancy handling are tied to customs, labelling and consumer disclosures. Marketplace readiness must retain seller/product/batch origin responsibility; Nepal customs and product-specific rules require specialist verification. |
| DB-061 | Supplier compliance document management | G | M1 | Supplier identity, required-document verification, expiry monitoring and proportionate purchasing holds are foundational sourcing controls. Supplier records must remain distinct from marketplace seller accounts; exact document requirements depend on supplier activity and Nepal law. |
| DB-062 | Supplier performance management | L2 | M1 | Reliable supplier metrics and corrective-action tracking are useful after core purchasing/receiving data exists. Scores must remain explainable and advisory; supplier suspension or major commercial decisions require human approval. |
| DB-063 | Supplier invoices, accounts payable and payment reconciliation | L1 | M1 | Invoice capture, PO/receipt matching and supplier payment reconciliation support initial retail operations. Supplier AP must not be repurposed as seller payout accounting; Nepal invoice/tax and payment evidence require professional verification. |
| DB-064 | Financial records and accounting management | G | M2 | A reliable accounting foundation and controlled postings/reconciliation are prerequisites for lawful commerce. Marketplace readiness requires distinct seller/platform balances, attribution and settlement accounting in a controlled Phase 3 amendment; Nepal accounting design needs qualified review. |
| DB-065 | Tax management and compliance records | G | M2 | Tax classification, invoice treatment, adjustments and reporting require Nepal-qualified accountant/legal confirmation before relevant transactions are enabled. Marketplace seller/platform tax treatment and responsibility must be assessed separately. |
| DB-066 | Business expense management | L2 | M1 | Expense capture, approvals and accounting integration are useful operational capabilities but can follow the initial sales/accounting baseline. Reimbursement and tax treatment require accountant validation; no seller settlement authority is implied. |
| DB-067 | Cash-flow management and forecasting | L2 | M2 | Forecasting and obligation visibility can be staged after reconciled financial data exists. Marketplace readiness must distinguish platform cash from seller funds and settlement obligations; forecasts remain advisory and transfers require human approval. |
| DB-068 | Profitability management | L2 | M2 | Product/category profitability and advisory analysis depend on verified cost, tax, discount and allocation rules. Marketplace commission, seller net payable and promotion funding require separate approved accounting definitions. |
| DB-069 | Financial year-end and accounting period management | G | M2 | Period close, reconciliation, locking and controlled reopening protect financial records. Marketplace seller/platform sub-ledgers and settlement periods must be accounted for in the future design; Nepal financial-year and close requirements need accountant validation. |
| DB-070 | Financial fraud and suspicious-transaction management | G | M2 | Suspicious payment/refund monitoring, evidence and human-reviewed restrictions are core financial safeguards. Marketplace fraud signals and seller/customer/platform exposure need separate attribution; provider capability, privacy basis and procedures remain to be verified. |
| DB-071 | Financial dashboards and reporting | L1 | M2 | Owner visibility into sales, profit, expenses, inventory, supplier balances and tax indicators supports initial operations, subject to verified KPI definitions and access controls. Marketplace reporting must separate seller and platform financial views. AI explanations remain advisory, not a release dependency. |
| DB-072 | Business budget management | L2 | M2 | Budgets, variance alerts and approval workflows can follow reliable accounting and cash-flow data. Marketplace budgets may need seller/platform separation; automated recommendations remain advisory and changes require human approval. |
| DB-073 | Business asset and equipment lifecycle management | L2 | M1 | Asset custody, maintenance, depreciation and disposal are useful back-office capabilities but are not essential to initial customer commerce. Capitalisation, depreciation and tax treatment require accountant validation. |
| DB-074 | Employee and staff lifecycle management | L2 | M1 | Recruitment, employment records, role history, training and exit controls can be staged after essential owner/staff access controls. Nepal labour, payroll, privacy and retention obligations require professional review; restricted HR data needs strict access. |
| DB-075 | Staff attendance and working-hours management | L2 | M1 | Attendance, shifts, leave and payroll inputs are later operational capabilities. Nepal labour calculations, overtime/holiday rules, location privacy and retention require professional validation before use. |

## 8. Batch 3 status

- Decisions individually assessed in this batch: **25 / 230** (DB-051–DB-075).
- Cumulative decisions individually assessed: **75 / 230**.
- Decisions remaining: **155**.
- Release classes are proposed planning labels, not proof of implementation, legal clearance, test execution or launch readiness.
- Marketplace M2 flags identify areas requiring seller/platform attribution or financial separation analysis; they approve no schema, API, RLS or workflow changes.
- No original decision wording or historical approval status has been changed.
- No Phase 3 amendment is made by this register.
- No application code, SQL, migration, database object, integration or deployment work is included.
- DB-051–DB-075 are individually headed in the historical decision source; classifications remain subject to later cross-document reconciliation and professional verification where stated.
