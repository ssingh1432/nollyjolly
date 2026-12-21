# Nepal Legal-to-Technical Impact and Decision Register

**Status:** Technical resolution proposals prepared in [LTI Resolution Design](LTI_RESOLUTION_DESIGN.md). External legal/accounting/provider confirmations and Business Owner-approved Phase 3 amendments remain pending. No LTI is legally closed.  
**Purpose:** Identify where Nepal law or the official Directive affects approved technical/operational specifications.  
**Rule:** Do not silently edit an approved Phase 3 decision. Record the impact, obtain the required legal/technical disposition, then update canonical documents through a reviewed change.

## 1. High-priority items

| ID | Legal source | Existing design / issue | Required disposition | Owner | Gate |
|---|---|---|---|---|---|
| LTI-001 | E-Commerce Act 2081, s.8(1), s.8(3) | Potential conflict between customer payment discharge when an authorised delivery provider collects COD on the business's behalf and the existing Phase 3 projection that advances to paid only after independently verified business receipt/remittance. No legal conclusion is recorded. | Obtain written Nepal counsel and accountant advice on agency, customer discharge, collection evidence, courier custody/remittance and accounting treatment. Do not draft a COD amendment, payment-state change or API/workflow change before that written advice. Any required coordinated Phase 3 amendment remains subject to explicit owner approval. | Business Owners, Nepal counsel/accountant, Developer / Technical Lead | **Deferred by joint owner decision 20 Dec 2026; remains open.** Under the joint owner decision dated 21 Dec 2026, written advice is required before the earlier of any payment-provider application or any COD implementation. Phase 4 start is not a COD-specific trigger. COD remains launch-intended but blocked. |
| LTI-002 | E-Commerce Directive 2082, chapter 4, section 5(1) | Directive text requires password, phone/mobile, address, birth date and other authentication-sensitive personal data to be stored securely in encrypted form. The privacy design proposes salted adaptive one-way password hashing, with recoverable personal data encrypted at rest/in transit. | Obtain written Nepal legal/security advice that one-way password hashing satisfies the password requirement and confirm encryption expectations for other sensitive fields. Do not weaken password security by storing reversible/decryptable passwords. Record the final interpretation and control evidence. | Business Owner, Nepal privacy counsel, Developer / Technical Lead | Must resolve before authentication design is implemented |
| LTI-003 | E-Commerce Act 2081, s.33; Directive 2082, section 12 | Two grievance clocks exist: the business must register/acknowledge and investigate/decide within the Act's 15-day requirement; if unresolved and referred to the Department, the Directive states the Department-level complaint is to be resolved within 15 days from receipt. | Track separate business and Department case dates, status, evidence and written responses. Counsel to confirm precise start/end-date calculation, holidays and escalation process. | Business Owner, Nepal legal adviser, Developer / Technical Lead | Must be reflected in support workflow before launch |
| LTI-004 | E-Commerce Act 2081, s.8(3); Directive 2082, section 6(2) | Invoice/payment-receipt issue timing, document issuer, cash/COD fiscal treatment, authorisation and refund/credit-note handling require qualified confirmation; no professional conclusion is recorded. | Obtain written Nepal accountant advice on payment-mode document types, issue trigger/deadline, fiscal sequence/authority, tax treatment, COD receipt role, refunds and records. Do not draft a COD-related invoice/state/API/workflow change before written advice. | Business Owners, Nepal accountant, Developer / Technical Lead | **Deferred by joint owner decision 20 Dec 2026; remains open.** Under the joint owner decision dated 21 December 2026, written advice is required before the earlier of any payment-provider application or any COD implementation. Phase 4 start is not a COD-specific trigger. COD remains launch-intended but blocked. |
| LTI-005 | E-Commerce Act 2081, s.15(h), s.18, s.20 | The Act imposes duties on list-based sellers for non-conforming, late and defective goods; the business remains responsible for contracted delivery; it cannot avoid complaint/grievance responsibility merely because goods were not manufactured, imported or directly made available by it. | Ensure policies, supplier/importer agreements, customer support, returns/refunds and delivery contracts do not purport to transfer statutory customer-facing responsibility away from NollyJolly. The current logistics direction is supplier dispatch from China/India through a Nepal-authorized import freight company; confirm the freight company's legal role, importer-of-record/title chain and exact application of the Act. | Business Owner, Nepal commercial/consumer lawyer | Must resolve before supplier/courier contracts and launch |
| LTI-006 | E-Commerce Act 2081, s.4(3), s.5(4); Directive 2082, section 3(3) | The Act specifies platform detail updates within 48 hours and portal outlet changes within seven days; the Directive also describes a seven-day update for changes to firm details. | Maintain separate update obligations: customer-facing platform update and Department portal update. Counsel/Department to confirm how the different triggers and deadlines interact for each field. | Business Owner, legal adviser | Must be in compliance runbook before registration and launch |
| LTI-007 | Future marketplace-seller/intermediary model; applicable Nepal e-commerce, payment, consumer, tax and privacy laws to be confirmed | The launch model is single-vendor, but the owner has approved documenting a disabled future facility for verified Nepal-registered businesses. If activated, NollyJolly would approve marketplace-seller listings/prices, collect customer funds under provider-approved arrangements, deduct agreed commission/fees and settle net proceeds to marketplace sellers. The legal classification, registration/authorisation, custody/settlement, tax/invoice and platform duties are not yet confirmed. | Obtain written Nepal legal/tax/accounting and relevant authority determinations; obtain payment-provider/bank approval for the exact fund-flow; complete marketplace-seller agreements, disclosures, privacy and consumer controls. No marketplace-seller onboarding or transactions before every gate and explicit owner activation approval. | Business Owner, Nepal counsel, accountant, payment provider/bank | Must resolve before marketplace-seller facility implementation, onboarding or activation |

## 1A. Owner-deferred COD external gate — 20 December 2026

By joint owner decision, Markush and Punam have deferred engaging Nepal counsel and an accountant for LTI-001/LTI-004 at this time. This is a parked external dependency, not a resolution or waiver.

- LTI-001 and LTI-004 remain open. COD remains launch-intended but blocked.
- The approved Phase 3 COD mapping, payment projection and order-completion semantics remain unchanged.
- No COD amendment, state change, or API/workflow change is to be drafted until written advice from a Nepal-qualified lawyer and accountant is received and reviewed.
- Under the joint owner decision dated 21 December 2026, written advice is required before the earlier of any payment-provider application or any COD implementation. Phase 4 start is not a COD-specific trigger.
- When the owners are ready, send only question-pack Sections 2–3 to one lawyer and one accountant. Hold customs Section 5 until the supplier chain is chosen; hold grievance Section 4 until the COD and invoice/receipt questions have been answered.
- AI-generated content is not professional advice and must not be recorded as such. Any later general research must be labelled **“unverified research, not advice”** and kept outside the external evidence register.
- “Launch without COD (online payments only)” is a possible fallback only, not a decision. It does not narrow B-009. Online payment methods require their own provider/bank approvals.

The technical proposals elsewhere in this register and in the LTI Resolution Design remain proposals/questions only. They are not professional advice, an adopted answer, or authority to change the approved Phase 3 baseline.

## 2. Why LTI-001 is a material design issue

The legal meaning of customer payment and the physical movement of courier cash are not the same event.

Keep these concepts distinct:
1. **Customer payment discharge:** the customer has paid the courier on behalf of the business, supported by verified collection evidence.
2. **Courier custody/remittance:** the courier is holding or transferring the cash/card proceeds.
3. **Business bank/cash receipt:** the business independently verifies the remitted funds.
4. **Settlement reconciliation:** expected amount, collected amount, remitted amount, actual receipt and any variance are matched.

A delayed courier remittance must create a finance exception and possible provider claim; it must not automatically make the customer appear unpaid after the courier's valid collection is confirmed. Conversely, a “delivered” tracking status alone is not sufficient evidence that cash was collected.

Do not change the approved schema/workflow on assumption. Obtain legal/accounting disposition, propose exact state/field changes, update the data dictionary, workflow, API contracts, tests and traceability together, and obtain Business Owner approval of the amendment.

## 3. Legal review evidence required

For each item, record:
- Adviser name and professional capacity.
- Exact question and factual assumptions supplied.
- Statutory/Directive provisions considered.
- Written conclusion and limitations.
- Required policy, schema, workflow, API, test or operational changes.
- Date, reviewer and Business Owner acceptance.

A verbal assurance or generic web article is not sufficient for a material interpretation.

## 4. Sources

- [Electronic Commerce Act, 2081 — official Nepal Law Commission PDF](https://giwmscdnone.gov.np/media/files/E-Commerce%20Act%2C%202081_yr7k9o5.pdf)
- [Electronic Commerce Directive, 2082 — official Ministry/Department PDF](https://giwmscdnone.gov.np/media/pdf_upload/ecommerce-directives_8errkt4.pdf)
- [Nepal Rastra Bank Payment Systems Department — licensed institutions and directives](https://www.nrb.org.np/departments/psd/)
- [Nepal Rastra Bank licensed institution archive](https://www.nrb.org.np/category/licensed-institutions/?department=psd)

## 5. Technical proposal status

A detailed proposal is now recorded in [LTI Resolution Design](LTI_RESOLUTION_DESIGN.md). The proposals define the recommended state models, deadlines, evidence, workflow and professional questions for each issue. They do not amend the approved Phase 3 data dictionary, workflow or API contracts.

| ID | Technical proposal status | External confirmation still required |
|---|---|---|
| LTI-001 | Customer payment discharge separated from courier settlement; paid projection on verified authorised courier collection proposed | Counsel/accountant confirms agency, collection evidence and accounting treatment; owner-approved Phase 3 amendment |
| LTI-002 | Passwordless-first v1 proposed; no custom or reversible password storage | Counsel/security confirms Directive interpretation and provider encryption evidence; owner approves auth approach |
| LTI-003 | Separate business and Department case clocks with conservative internal targets proposed | Counsel confirms day-counting, holidays, start events and escalation procedure |
| LTI-004 | Immediate invoice/receipt event model and courier collection receipt proposed; 7-day refund control noted | Accountant confirms invoice/fiscal format, COD receipt role, VAT/PAN, e-invoice authority and refund calculation |
| LTI-005 | NollyJolly remains customer-facing seller; supplier dispatch through a Nepal-authorized import freight company is intended, but importer-of-record/title chain must use a documented lawful model | Counsel/customs/accountant confirms freight-company authorization and legal role, importer-of-record/title chain, product permits and contracts |
| LTI-006 | Separate 48-hour public platform and 7-day portal change controls proposed; faster internal targets | Counsel/Department confirms portal scope and warehouse/outlet classification |

## 6. Closure status

No item is closed. A proposal is not a professional opinion or external approval. Close each item only after the written evidence, technical amendment (where required), verification and Business Owner acceptance are attached to the controlled records.


## Future marketplace-seller facility legal gate (disabled at launch)

The Business Owner has approved documenting a conditional future marketplace-seller facility for verified Nepal-registered businesses. At launch, NollyJolly remains single-vendor and the facility is disabled. If later activated, marketplace sellers would propose products and prices subject to NollyJolly approval; NollyJolly would collect customer payments under expressly provider-approved marketplace arrangements, deduct only agreed and legally permissible amounts, and settle net proceeds to verified marketplace-seller bank accounts after delivery, refund, dispute and reconciliation controls. This future arrangement may be legally classified as a marketplace/intermediary. Nepal counsel, tax/accounting professionals and relevant authorities must determine legal classification, registration/listing/authorisation, consumer/platform duties, marketplace-seller agreements, tax/invoice treatment, handling of marketplace-seller funds, payment-provider permissions and payout obligations. Existing single-vendor merchant approval must not be assumed to cover marketplace-seller funds. The commission percentage, before/after-discount calculation, promotional discount funding, payout schedule, refund/chargeback/reserve rules and legal classification/required government authorisation remain open. No marketplace-seller onboarding, listing, payment collection or payout may occur before written evidence and explicit owner activation approval.
