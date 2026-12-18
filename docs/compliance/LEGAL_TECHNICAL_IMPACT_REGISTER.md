# Nepal Legal-to-Technical Impact and Decision Register

**Status:** Open professional-review and design-reconciliation register.  
**Purpose:** Identify where Nepal law or the official Directive affects approved technical/operational specifications.  
**Rule:** Do not silently edit an approved Phase 3 decision. Record the impact, obtain the required legal/technical disposition, then update canonical documents through a reviewed change.

## 1. High-priority items

| ID | Legal source | Existing design / issue | Required disposition | Owner | Gate |
|---|---|---|---|---|---|
| LTI-001 | E-Commerce Act 2081, s.8(1), s.8(3) | The Act says payment made to a delivery service provider on behalf of the business is deemed payment received by the business. Phase 3 COD workflow currently advances order payment status to paid only after independently verified business receipt/remittance. That may confuse customer payment discharge with later courier cash settlement. | Obtain Nepal counsel/accountant interpretation. Recommended model: once courier collection from the customer is verified, record customer payment as received/paid for the order; keep courier remittance, bank receipt and reconciliation as separate settlement/custody states. Amend Phase 3 workflow/schema wording through explicit change control before migrations. | Business Owner, legal/accounting adviser, technical lead | Must resolve before COD implementation or public COD launch |
| LTI-002 | E-Commerce Directive 2082, chapter 4, section 5(1) | Directive text requires password, phone/mobile, address, birth date and other authentication-sensitive personal data to be stored securely in encrypted form. The privacy design proposes salted adaptive one-way password hashing, with recoverable personal data encrypted at rest/in transit. | Obtain written Nepal legal/security advice that one-way password hashing satisfies the password requirement and confirm encryption expectations for other sensitive fields. Do not weaken password security by storing reversible/decryptable passwords. Record the final interpretation and control evidence. | Business Owner, Nepal privacy counsel, security lead | Must resolve before authentication design is implemented |
| LTI-003 | E-Commerce Act 2081, s.33; Directive 2082, section 12 | Two grievance clocks exist: the business must register/acknowledge and investigate/decide within the Act's 15-day requirement; if unresolved and referred to the Department, the Directive states the Department-level complaint is to be resolved within 15 days from receipt. | Track separate business and Department case dates, status, evidence and written responses. Counsel to confirm precise start/end-date calculation, holidays and escalation process. | Business Owner, grievance handler, legal adviser | Must be reflected in support workflow before launch |
| LTI-004 | E-Commerce Act 2081, s.8(3); Directive 2082, section 6(2) | The Act requires an electronic or physical invoice and payment receipt to be provided immediately upon payment and a record retained. The Directive specifically requires an electronic invoice where payment is in cash. | Accountant to confirm invoice format, tax treatment, timing, authorisation and COD/courier collection workflow. The platform must link invoice/payment evidence to the order and preserve required records. | Business Owner, accountant, finance lead | Must resolve before payment/COD implementation |
| LTI-005 | E-Commerce Act 2081, s.15(h), s.18, s.20 | The Act imposes duties on list-based sellers for non-conforming, late and defective goods; the business remains responsible for contracted delivery; it cannot avoid complaint/grievance responsibility merely because goods were not manufactured, imported or directly made available by it. | Ensure policies, supplier/importer agreements, customer support, returns/refunds and delivery contracts do not purport to transfer statutory customer-facing responsibility away from NollyJolly. Confirm exact application to the planned third-party importer arrangement. | Business Owner, Nepal commercial/consumer lawyer | Must resolve before supplier/courier contracts and launch |
| LTI-006 | E-Commerce Act 2081, s.4(3), s.5(4); Directive 2082, section 3(3) | The Act specifies platform detail updates within 48 hours and portal outlet changes within seven days; the Directive also describes a seven-day update for changes to firm details. | Maintain separate update obligations: customer-facing platform update and Department portal update. Counsel/Department to confirm how the different triggers and deadlines interact for each field. | Business Owner, legal adviser | Must be in compliance runbook before registration and launch |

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

## 5. Closure status

All items remain open until written advice and the corresponding technical/operational disposition are recorded. These are known dependencies, not reasons to invent an answer or silently change approved decisions.
