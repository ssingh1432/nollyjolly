# Project Decision Register

This is the concise index of material business and architecture decisions. Canonical subject documents hold the detailed requirements and technical specifications.

## Business decisions — Phase 1

| ID | Decision | Status / source |
|---|---|---|
| B-001 | NollyJolly launches as a Nepal-focused, sole-owner single-vendor retail store. A future verified-business seller facility is a conditional roadmap capability, disabled at launch and not activatable until legal authorisation, compliance readiness and explicit owner approval. | Approved launch scope and conditional future direction — [Business Discovery](docs/business/DISCOVERY.md) |
| B-002 | Proposed legal owner is Punam Kumari Chaudhary; proposed sole-proprietorship/private-firm registration in Kathmandu Metropolitan City is not yet completed | Approved planning baseline; registration and legal status must be verified |
| B-003 | Initial delivery area is Kathmandu Valley: Kathmandu, Lalitpur and Bhaktapur | Approved planning baseline; courier coverage/rates remain unverified |
| B-004 | Customer-facing languages are Nepali, English and Hindi; saved preference takes priority over browser detection | Approved |
| B-005 | Initial product categories are clothing/fashion, electronics/mobile accessories, and household/daily-use goods | Approved direction; final assortment/suppliers remain open |
| B-006 | Initial catalogue planning range is approximately 100–300 SKUs, working estimate approximately 200 | Approved planning estimate; not a committed launch count |
| B-007 | Sourcing may include Nepal-based wholesalers and suppliers in India/China; NollyJolly will instruct Chinese and Indian suppliers to dispatch goods through a Nepal-authorized import freight company. Its legal role, importer-of-record status, title/invoice/customs/tax chain and SKU authority require verification | Dispatch-route direction approved; legal import/title model not validated |
| B-008 | Hybrid inventory: stock popular goods and offer selected expensive/supplier-dependent products as preorders | Approved direction; product-specific rules to be documented |
| B-009 | Supported payment methods: COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer. QR support is required for each method; exact QR and collection flows, merchant eligibility, fees, settlement, refunds and reconciliation require provider/bank verification | Payment-method scope approved; no provider integration or QR capability is verified |
| B-010 | Proposed free-delivery threshold is conditional on courier rates and product economics | Proposed; amount not approved |
| B-011 | Initial business capital: NPR 200,000; marketing planning NPR 3,000–5,000/month | Capital amount owner-stated; availability, classification and allocation require confirmation |
| B-012 | First-six-month sales revenue target NPR 200,000/month; working AOV NPR 500–1,000 (midpoint NPR 750) | Planning targets, not profit or guaranteed forecast |
| B-013 | Business operating principle: customer-friendly, legally compliant, fair to the business and simple to operate | Approved |
| B-014 | Owner approval is required for sensitive pricing, promotions, refunds, financial actions, privileged access and binding customer policies | Approved governance principle |
| B-015 | The two-person core team is Punam Kumari Chaudhary (Business Owner) and the developer. External advisers and service providers are not core-team members | Approved operating-team baseline; developer identity and external contacts to be recorded before launch |

## Architecture and engineering decisions

| ID | Decision | Status |
|---|---|---|
| D-001 | Custom single-vendor platform; no packaged commerce engine as core | Approved |
| D-002 | Modular monolith at launch | Approved |
| D-003 | Next.js, React, TypeScript and Tailwind CSS | Approved baseline |
| D-004 | PostgreSQL via Supabase | Approved baseline |
| D-005 | Supabase Auth; phone OTP/email with optional Google sign-in | Approved baseline |
| D-006 | Cloudflare R2 for product media | Approved baseline |
| D-007 | Cloudflare DNS/CDN/security | Approved baseline |
| D-008 | Hostinger KVM 2 planning selection: 2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth | Planning selection only; not purchased/activated; recheck current checkout/renewal/region/backup/specifications |
| D-009 | Caddy or Nginx reverse proxy | Open; final choice belongs to deployment design |
| D-010 | Vitest, Playwright, strict TypeScript and ESLint | Approved baseline |
| D-011 | Support COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer, with QR support required for each method; verify each provider/bank's official merchant eligibility, QR flow, fees, settlement, refund and technical requirements before activation | Approved payment-method scope; provider-specific verification and onboarding remain open |
| D-012 | Human approval for sensitive business, financial, access and security actions | Approved |
| D-013 | Separate non-production and production Supabase projects; no production customer data in development/test | Approved architecture decision |
| D-014 | Mumbai, India region planning selection, subject to actual plan availability at project creation | Planning choice; verify before project creation |

## Database/backend decisions — Phase 3

The Business Owner's approved database/backend requirements DB-001 through DB-230 are preserved in the [Phase 3 Decision History](docs/database/PHASE_3_DECISION_HISTORY.md). The detailed proposed technical design is indexed in the [Database and Backend Design](docs/database/DATABASE_BACKEND_DESIGN.md).

Important distinction:
- The 230 approved decision records preserve business requirements and selected directions.
- The reconciled schema, RLS matrix and API/workflow specifications are approved logical/technical design specifications; they are not implemented production objects.
- DB-007 (RLS policy matrix) and DB-008 (API/workflow contracts) were explicitly approved by the Business Owner on 18 December 2026. Implementation security, integration and contract tests remain future gates.
- Provider, legal, tax, retention, infrastructure and plan-specific verification items remain open where documented.

## Project-wide traceability

The [Project Requirements Traceability Matrix](docs/REQUIREMENTS_TRACEABILITY_MATRIX.md) maps approved business and system requirements to their canonical functional, technical, security, operational and verification documents. The [Phase 3 Decision Traceability Matrix](docs/database/TRACEABILITY_MATRIX.md) remains the detailed mapping for DB-001 through DB-230.

## Change control

For any proposed change to an approved decision:
1. Identify the decision ID and canonical document.
2. Explain new evidence, rationale, alternatives and business impact.
3. Include recurring/one-time cost, security/privacy, legal, migration and operational implications as relevant.
4. Obtain explicit approval from the authorised human.
5. Update this register and every affected canonical document in the same reviewable change.

A planning assumption or item requiring verification must not be represented as a completed purchase, legal conclusion, provider commitment or tested capability.


## Future conditional verified-business seller capability (not enabled at launch)

The launch operating model remains NollyJolly's own single-vendor retail operation. A future seller facility may be present in the product roadmap/design, but it must remain disabled and inaccessible to applicants, customers and sellers until the Business Owner has obtained qualified Nepal legal advice, completed all required government registration/listing/authorization and tax/compliance steps, approved the seller agreement and operating policies, and explicitly authorised activation. No third-party seller onboarding, seller product publication, seller checkout or seller settlement is permitted before that gate.

If activated after those gates, the intended commercial model is a managed multi-seller/intermediary arrangement inspired by common marketplace settlement practice:

- Only Nepal-registered businesses that pass documented verification may apply. Verify the applicant's legal identity, business registration, PAN, VAT registration where applicable, authorised representative, verified bank account and other documents required by current Nepal law and NollyJolly policy. Record verification status, reviewer, evidence reference, decision and expiry/reverification requirements. An application is not approval.
- The seller proposes the product information and selling price. NollyJolly reviews and approves the product, required disclosures, evidence and proposed price before publication. The owner may reject or suspend a listing for legal, safety, authenticity, customer-trust, quality or commercial reasons. No unapproved seller listing may become purchasable.
- The seller remains responsible for the accuracy and legality of its product, stock, fulfilment commitments, warranties and seller-side obligations under the eventual agreement and applicable law. NollyJolly retains its own statutory platform/intermediary, payment-handling, disclosure, customer-support and other legal responsibilities; contracts cannot waive customer rights.
- Customer checkout and payment collection are handled by NollyJolly through payment methods and merchant arrangements that are expressly authorised for the future model. Funds must be recorded and reconciled separately by order, seller, payment provider and settlement batch. Do not assume that existing single-vendor merchant accounts may lawfully receive or hold seller funds; obtain written provider/bank and Nepal legal/accounting confirmation first.
- NollyJolly deducts the commission and only other clearly disclosed, contractually agreed and legally permissible fees/adjustments. The commission rate, tax treatment, fee basis, discount funding, refunds, chargebacks, reserves and settlement schedule are not yet decided and must be approved before activation. Do not hard-code an assumed percentage.
- Seller payouts are made only to the seller's verified nominated bank account after the applicable delivery, return/refund, dispute and reconciliation rules permit release. Provide an auditable seller statement showing gross customer amount, discounts and who funded them, commission, taxes/fees/adjustments, refunds/chargebacks, reserve/hold, net payable, payout reference and status. Corrections require an immutable audit trail and authorised review.
- The owner controls seller approval, commission terms, listing approval, suspension, payout policy and exceptions. The dashboard is an internal operational control surface; it does not itself grant seller authority. Role-based access, maker/checker or documented compensating review, immutable financial evidence and dispute handling are required.
- Before activation, complete the future seller legal classification and registration analysis, seller agreement, consumer disclosures, payment-provider approval, safeguarding/settlement/accounting design, tax/invoice treatment, privacy/data-sharing terms, returns/refunds/disputes, product compliance, logistics/fulfilment responsibilities, audit controls and end-to-end test plan. The exact regulatory category and legal permissions must be confirmed by qualified Nepal counsel and the relevant authorities.

This future-state description is a planning requirement, not a statement that NollyJolly is currently registered, authorised, licensed or operating a marketplace. It does not authorise implementation or activation. The single-vendor launch scope and all existing approval gates remain unchanged.


## Future conditional verified-business seller capability (disabled at launch)

The launch operating model remains NollyJolly's own single-vendor retail operation. A future seller facility may be present in the product roadmap/design, but it must remain disabled and inaccessible to applicants, customers and sellers until the Business Owner has obtained qualified Nepal legal advice, completed all required government registration/listing/authorisation and tax/compliance steps, approved the seller agreement and operating policies, and explicitly authorised activation. No third-party seller onboarding, seller product publication, seller checkout or seller settlement is permitted before that gate.

If activated after those gates, the intended commercial model is a managed multi-seller/intermediary arrangement inspired by common marketplace settlement practice:
- Only Nepal-registered businesses that pass documented verification may apply. Verify legal identity, business registration, PAN, VAT registration where applicable, authorised representative, verified bank account and other documents required by current Nepal law and NollyJolly policy. Record status, reviewer, evidence, decision and expiry/reverification requirements. Application is not approval.
- The seller proposes product information and selling price. NollyJolly reviews and approves the product, disclosures, evidence and proposed price before publication. The owner may reject or suspend listings for legal, safety, authenticity, customer-trust, quality or commercial reasons.
- The seller remains responsible for product accuracy/legality, stock and fulfilment commitments, warranties and its contractual/statutory duties. NollyJolly retains its own statutory platform/intermediary, payment-handling, disclosure and customer-support responsibilities; contracts cannot waive customer rights.
- Customer checkout and payment collection are handled by NollyJolly through payment methods and merchant arrangements expressly authorised for this future model. Funds must be recorded and reconciled by order, seller, provider and settlement batch. Do not assume existing single-vendor merchant accounts may lawfully receive or hold seller funds; obtain written provider/bank and Nepal legal/accounting confirmation first.
- NollyJolly deducts the commission and only other clearly disclosed, contractually agreed and legally permissible fees/adjustments. Commission rate, tax treatment, fee basis, discount funding, refunds, chargebacks, reserves and settlement schedule are not yet decided; approve them before activation. Do not hard-code an assumed percentage.
- Seller payouts go only to the seller's verified nominated bank account after delivery, return/refund, dispute and reconciliation rules permit release. Provide auditable statements showing gross customer amount, discounts and funding party, commission, taxes/fees/adjustments, refunds/chargebacks, holds, net payable, payout reference and status. Corrections require immutable audit evidence and authorised review.
- The owner controls seller approval, commission terms, listing approval, suspension, payout policy and exceptions. Role-based access, maker/checker or documented compensating review, immutable financial evidence and dispute handling are required.
- Before activation, complete legal classification and registration analysis, seller agreement, consumer disclosures, provider approval, safeguarding/settlement/accounting design, tax/invoice treatment, privacy/data-sharing terms, returns/refunds/disputes, product compliance, logistics/fulfilment responsibilities, audit controls and end-to-end test plan. Qualified Nepal counsel and relevant authorities must confirm the regulatory category and permissions.

This is a future planning requirement, not a statement that NollyJolly is currently registered, authorised, licensed or operating a marketplace. It does not authorise implementation or activation. The single-vendor launch scope and existing approval gates remain unchanged.
