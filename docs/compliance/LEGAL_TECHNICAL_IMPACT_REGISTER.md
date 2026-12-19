# Nepal Legal-to-Technical Impact and Decision Register

**Status:** Technical resolution proposals prepared in [LTI Resolution Design](LTI_RESOLUTION_DESIGN.md). External legal/accounting/provider confirmations and Business Owner-approved Phase 3 amendments remain pending. No LTI is legally closed.  
**Purpose:** Identify where Nepal law or the official Directive affects approved technical/operational specifications.  
**Rule:** Do not silently edit an approved Phase 3 decision. Record the impact, obtain the required legal/technical disposition, then update canonical documents through a reviewed change.

## 1. High-priority items

| ID | Legal source | Existing design / issue | Required disposition | Owner | Gate |
|---|---|---|---|---|---|
| LTI-001 | E-Commerce Act 2081, s.8(1), s.8(3) | The Act says payment made to a delivery service provider on behalf of the business is deemed payment received by the business. Phase 3 COD workflow currently advances order payment status to paid only after independently verified business receipt/remittance. That may confuse customer payment discharge with later courier cash settlement. | Obtain Nepal counsel/accountant interpretation. Recommended model: once courier collection from the customer is verified, record customer payment as received/paid for the order; keep courier remittance, bank receipt and reconciliation as separate settlement/custody states. Amend Phase 3 workflow/schema wording through explicit change control before migrations. | Business Owner, legal/accounting adviser, Developer / Technical Lead | Must resolve before COD implementation or public COD launch |
| LTI-002 | E-Commerce Directive 2082, chapter 4, section 5(1) | Directive text requires password, phone/mobile, address, birth date and other authentication-sensitive personal data to be stored securely in encrypted form. The privacy design proposes salted adaptive one-way password hashing, with recoverable personal data encrypted at rest/in transit. | Obtain written Nepal legal/security advice that one-way password hashing satisfies the password requirement and confirm encryption expectations for other sensitive fields. Do not weaken password security by storing reversible/decryptable passwords. Record the final interpretation and control evidence. | Business Owner, Nepal privacy counsel, Developer / Technical Lead | Must resolve before authentication design is implemented |
| LTI-003 | E-Commerce Act 2081, s.33; Directive 2082, section 12 | Two grievance clocks exist: the business must register/acknowledge and investigate/decide within the Act's 15-day requirement; if unresolved and referred to the Department, the Directive states the Department-level complaint is to be resolved within 15 days from receipt. | Track separate business and Department case dates, status, evidence and written responses. Counsel to confirm precise start/end-date calculation, holidays and escalation process. | Business Owner, Nepal legal adviser, Developer / Technical Lead | Must be reflected in support workflow before launch |
| LTI-004 | E-Commerce Act 2081, s.8(3); Directive 2082, section 6(2) | The Act requires an electronic or physical invoice and payment receipt to be provided immediately upon payment and a record retained. The Directive specifically requires an electronic invoice where payment is in cash. | Accountant to confirm invoice format, tax treatment, timing, authorisation and COD/courier collection workflow. The platform must link invoice/payment evidence to the order and preserve required records. | Business Owner, accountant, Developer / Technical Lead | Must resolve before payment/COD implementation |
| LTI-005 | E-Commerce Act 2081, s.15(h), s.18, s.20 | The Act imposes duties on list-based sellers for non-conforming, late and defective goods; the business remains responsible for contracted delivery; it cannot avoid complaint/grievance responsibility merely because goods were not manufactured, imported or directly made available by it. | Ensure policies, supplier/importer agreements, customer support, returns/refunds and delivery contracts do not purport to transfer statutory customer-facing responsibility away from NollyJolly. The current logistics direction is supplier dispatch from China/India through a Nepal-authorized import freight company; confirm the freight company's legal role, importer-of-record/title chain and exact application of the Act. | Business Owner, Nepal commercial/consumer lawyer | Must resolve before supplier/courier contracts and launch |
| LTI-006 | E-Commerce Act 2081, s.4(3), s.5(4); Directive 2082, section 3(3) | The Act specifies platform detail updates within 48 hours and portal outlet changes within seven days; the Directive also describes a seven-day update for changes to firm details. | Maintain separate update obligations: customer-facing platform update and Department portal update. Counsel/Department to confirm how the different triggers and deadlines interact for each field. | Business Owner, legal adviser | Must be in compliance runbook before registration and launch |
| LTI-007 | Future marketplace-seller/intermediary model; applicable Nepal e-commerce, payment, consumer, tax and privacy laws to be confirmed | The launch model is single-vendor, but the owner has approved documenting a disabled future facility for verified Nepal-registered businesses. If activated, NollyJolly would approve marketplace-seller listings/prices, collect customer funds under provider-approved arrangements, deduct agreed commission/fees and settle net proceeds to marketplace sellers. The legal classification, registration/authorisation, custody/settlement, tax/invoice and platform duties are not yet confirmed. | Obtain written Nepal legal/tax/accounting and relevant authority determinations; obtain payment-provider/bank approval for the exact fund-flow; complete marketplace-seller agreements, disclosures, privacy and consumer controls. No marketplace-seller onboarding or transactions before every gate and explicit owner activation approval. | Business Owner, Nepal counsel, accountant, payment provider/bank | Must resolve before marketplace-seller facility implementation, onboarding or activation |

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
