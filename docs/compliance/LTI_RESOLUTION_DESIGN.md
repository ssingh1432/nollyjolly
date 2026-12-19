# LTI-001 to LTI-006 — Proposed Resolution and Controlled Design Amendment Pack

**Status:** Technical resolutions proposed; external legal/accounting confirmation and Business Owner approval remain pending where identified.  
**Prepared:** 18 December 2026  
**Applies to:** NollyJolly Nepal single-vendor e-commerce operation.  
**Authority:** This document proposes the safest operational and technical disposition from the official E-Commerce Act 2081 and E-Commerce Directive 2082 texts reviewed. It is not a legal opinion, accountant's ruling, Department confirmation or implementation authorisation.

## 1. Executive disposition

The six issues are not all the same kind of problem. Some can be addressed with conservative workflow controls now; others require a qualified Nepal professional to confirm the legal/tax interpretation before the approved Phase 3 design is changed.

| Issue | Proposed technical/business resolution | What remains open | Implementation gate |
|---|---|---|---|
| LTI-001 COD payment vs remittance | Separate customer payment discharge from courier custody/remittance/bank receipt. Mark the customer payment paid when authorised courier collection is verified; keep courier settlement as a separate finance lifecycle. | Counsel/accountant confirms the courier is receiving payment on NollyJolly's behalf, evidence standard and accounting entries. | Do not automate COD payment projection until written disposition and Phase 3 amendment are approved. |
| LTI-002 password encryption wording | Passwordless-first authentication for v1; do not collect or store customer passwords. If passwords are later approved, use only managed Auth with salted adaptive one-way hashing, never reversible encryption. Encrypt sensitive contact/profile data at rest and in transit. | Counsel confirms passwordless approach and provider-level encryption for authentication identifiers satisfies Directive 2082 section 5(1); provider/security evidence for exact data handling. | Do not implement a password field or custom password storage. Authentication design needs owner/legal/security approval. |
| LTI-003 two grievance clocks | Maintain separate business and Department case clocks, separate receipt timestamps, due dates, status and written evidence. Use conservative internal target dates. | Counsel confirms statutory day-counting, holidays, procedure and escalation details. | Grievance workflow and staff rehearsal required before launch. |
| LTI-004 invoice and payment receipt | Issue NollyJolly's invoice and payment receipt immediately on verified payment; for COD, contractually require the courier to issue a customer receipt at collection and provide immediate machine-readable evidence so NollyJolly can issue its own records. Cash payments require electronic invoice. | Accountant confirms fiscal invoice type, numbering, tax/VAT treatment, e-invoice authority, COD document roles and refund process. | No COD launch with a courier unable to evidence collection and immediate receipt; no payment launch without approved invoicing workflow. |
| LTI-005 supplier/importer/courier responsibility | NollyJolly remains the customer-facing seller/business and complaint owner. NollyJolly will instruct Chinese and Indian suppliers to dispatch goods through a Nepal-authorized import freight company. This is the approved logistics direction only; the company's legal role, importer-of-record/customs-declarant status and title chain remain unresolved. Contracts allocate evidence, performance, indemnity and recovery without reducing customer rights. | Counsel/customs/accountant validates the freight company's authorization and legal role, importer-of-record/title-transfer model, category permits and contract terms. | No purchase/import/listing until the exact chain and SKU evidence are verified. |
| LTI-006 platform vs Department updates | Operate two separate change-control deadlines: public platform details updated within 48 hours; Department portal updates within 7 days for outlet and material firm-detail changes under the Directive. Internal targets are faster. | Counsel/Department confirms scope of portal updates and treatment of unusual changes. | Register/update process and named owner required before registration/launch. |

**No LTI is represented as legally closed by this design pack.** The purpose is to remove avoidable design ambiguity, define safe controls, and make the remaining professional questions precise.

## 2. LTI-001 — COD customer payment is not courier settlement

### Legal reading

E-Commerce Act 2081 section 8(1) says that where a buyer pays the delivery service provider on behalf of the business, that payment is deemed received by the business. Section 8(3) requires an invoice and payment receipt immediately after payment. The business's later receipt of the courier's remittance is a different cash-settlement event.

### Proposed rule

**The customer is paid-up once an authorised courier's collection from the customer is verified.** NollyJolly must not keep the customer's order showing unpaid merely because the courier has not yet remitted the cash to NollyJolly's bank.

Keep four distinct facts:

1. **Customer payment/discharge:** the authorised courier collected the exact amount from the customer on NollyJolly's behalf.
2. **Courier custody:** the amount is held by the courier and is a receivable/settlement due from that courier to NollyJolly.
3. **Courier remittance:** the courier reports that it has sent the amount to NollyJolly.
4. **Business receipt and reconciliation:** NollyJolly independently verifies the amount in its bank/cash records and resolves any difference.

### Proposed order and COD state mapping

- Before collection: order payment projection = `due_on_delivery`; COD settlement = `expected`.
- After verified collection: order payment projection = `paid`; COD settlement = `collected`; record collection time, amount, currency, courier/collector identity or provider reference and evidence.
- After courier remittance evidence: COD settlement = `remitted`; do not change the already-paid customer status.
- After independently verified bank/cash receipt: COD settlement = `received`.
- After amounts match or a variance is formally resolved: COD settlement = `reconciled`.
- Missing/contradictory collection evidence, short collection, non-remittance, or mismatch creates a finance exception and moves the COD settlement record to `disputed`; it must not erase a previously verified customer payment.

A delivery tracking status alone is never proof of cash collection. A courier collection event must be authenticated and tied to the order/shipment, amount, currency, collection time and courier reference. Manual evidence must be independently reviewed and audited.

### Proposed lifecycle boundary

Order completion should depend on delivery outcome and customer payment discharge, not on the courier's later bank remittance. Financial reconciliation remains open as a separately assigned COD settlement exception until the courier amount is received or the variance is resolved. The order may be operationally completed while the linked finance settlement case remains open; it must not be financially closed or hidden from the finance queue.

### Required Phase 3 amendment after external review

Update the approved workflow, data dictionary, API projection mapping, test cases and traceability together. At minimum review:
- Remove any rule that says customer payment becomes `paid` only after business bank/cash receipt.
- Add/confirm immutable collection, remittance, receipt and reconciliation timestamps/evidence.
- Ensure a verified courier collection creates a payment fact for the order and a separate courier receivable/settlement fact.
- Ensure order completion and finance reconciliation are independent.
- Ensure reversal/correction requires a new evidence-backed adjustment event; never rewrite the original collection event.

**Professional question:** Does the selected courier, under the proposed written agreement and receipt process, collect COD as NollyJolly's authorised delivery service provider “on behalf of” NollyJolly for section 8(1), and what accounting entries/evidence should be used for collection, courier receivable, remittance and variance?

## 3. LTI-002 — Password encryption wording and secure authentication

### Legal/security reading

Directive 2082 section 5(1) says passwords, phone/mobile numbers, addresses, dates of birth and other authentication-sensitive personal details must be securely stored in encrypted form. OWASP's current Password Storage guidance says passwords should be stored using salted, adaptive one-way password hashing (for example Argon2id, bcrypt or PBKDF2), not reversible encryption. Supabase's current official Auth documentation says Supabase Auth stores password hashes using bcrypt with a per-password random salt; its `encrypted_password` column name is historical and does not mean the password is reversibly encrypted.

Reversible password encryption is not an acceptable shortcut: a key compromise could expose every original password.

### Proposed v1 decision

Use **passwordless-first customer authentication** for v1, consistent with the existing phone-challenge/verification API design:
- Customers authenticate through short-lived, single-use OTP or a supported magic-link/passkey flow.
- Do not add a customer password field or collect customer passwords in the NollyJolly application.
- Do not store OTP values; store only a short-lived challenge verifier/hash, expiry, attempt count and consumed state.
- Staff accounts use a managed identity/authentication method with mandatory MFA/step-up authentication for privileged and financial actions.
- If password authentication is later requested, it requires a separate design decision and professional review. Use the managed Auth provider's current salted adaptive hash implementation only; never store plaintext or reversibly encrypted passwords.

### Sensitive contact data

- Encrypt phone, address, date of birth (only if a lawful business need exists), delivery instructions and other sensitive personal data at rest and in transit.
- Minimise collection: do not collect date of birth unless a documented legal/business need is approved.
- Keep application-level encryption keys outside the database, with key rotation, access logging and recovery controls where field-level encryption is selected.
- Verify what the Auth provider stores, how it encrypts backups and database storage, where it processes data, who can access it and which subprocessors apply.
- Do not assume a provider's disk encryption automatically proves every Directive requirement; document the exact control and data flow.

### Required confirmation

Ask Nepal privacy/cybersecurity counsel whether a passwordless system that does not collect or store user passwords satisfies the Directive's password requirement, and whether the provider's encryption-at-rest controls for authentication identifiers plus application-side encryption for profile/contact fields satisfy section 5(1). Ask the provider to document its treatment of phone/email identifiers, OTP challenge data, backups and support access.

**Professional question:** Does the proposed passwordless design avoid the Directive's password-storage requirement where no password is collected, and what specific encryption controls must apply to phone, address and authentication identifiers held by the Auth provider and NollyJolly?

## 4. LTI-003 — Separate business and Department grievance clocks

### Legal reading

E-Commerce Act 2081 section 33 requires the business to register a complaint, immediately notify the buyer/consumer, investigate and decide within 15 days, and provide written information/outcome/reasons within the statutory period. Directive 2082 section 12(2) permits a complaint to be lodged with the Department where the business-level process does not resolve it; section 12(3) states the Department-level complaint is to be resolved within 15 days from the Department's receipt.

These are separate clocks owned by different parties. NollyJolly must not treat the Department's clock as an extension of its own.

### Proposed workflow

**Business case**
- Start the clock at the actual date/time NollyJolly first receives the complaint through any accepted channel.
- Immediately create a case reference and send acknowledgement.
- Store `received_at`, `received_timezone`, channel, order/customer reference, issue, assigned handler, evidence, statutory due date, response date and proof of written communication.
- Internal target: substantive decision by day 10; manager escalation by day 7 if not on track; hard operational deadline no later than day 15, subject to counsel's confirmed counting rule.
- Requesting more information is recorded, but the system must not automatically pause or reset the clock.
- Send written outcome or reasons within the statutory period and retain delivery evidence.

**Department case**
- If the customer escalates, or a Department complaint is received, create a separate linked Department case.
- Start its clock from the Department's documented receipt date/time, not the original customer complaint date.
- Record submission/receipt proof, Department reference, due date, correspondence, response and closure.
- Internal target for NollyJolly to prepare/submit its response promptly (target within 2 calendar days of notice); track the Department's separate 15-day period without representing that NollyJolly controls the Department's decision.

### Date/time safety

Store source timestamps in UTC and retain the local Nepal date/time and timezone used for display and deadline calculation. Until counsel confirms whether “days” means calendar or working days and how holidays/incomplete submissions are treated, use a conservative internal calendar-day target and never extend a statutory deadline based on a guessed rule.

**Professional question:** Confirm how the 15-day periods under Act section 33 and Directive section 12(3) are counted, the start event, holidays, information requests, written decision requirements and escalation route.

## 5. LTI-004 — Invoice and payment receipt timing

### Legal reading

E-Commerce Act 2081 section 8(3) requires the invoice (electronic or physical) and payment receipt to be provided immediately after payment, with records retained. Directive 2082 section 6(2) specifically requires an electronic invoice where payment is made in cash. Directive section 6(3) requires refunds under Act section 10(4) within seven days.

### Proposed document model

Keep these records distinct:
- **Sales/tax invoice:** NollyJolly's legally compliant invoice for the sale, with required seller, buyer/transaction, line, tax, amount, serial/numbering and issue-time details as confirmed by the accountant.
- **Payment receipt:** evidence that the customer paid, including payment method, amount, currency, time, order and transaction/collection reference.
- **Courier collection slip:** supporting evidence that the courier collected cash. It is not assumed to replace NollyJolly's invoice or payment receipt unless the accountant confirms this in writing.
- **Courier remittance statement and bank receipt:** settlement evidence between courier and NollyJolly; not a reason to delay the customer's payment receipt after valid collection.

### Event timing

- Digital gateway: after provider-verified payment success, issue the invoice and payment receipt immediately and send them to the customer through the approved channel.
- Direct cash: issue the required electronic invoice immediately; provide the payment receipt at the same time.
- COD: the courier must provide a customer-facing collection receipt at the moment of collection and transmit a verifiable collection event to NollyJolly without avoidable delay. NollyJolly must issue its own required invoice and payment receipt immediately upon the legally recognised payment event. The exact division between courier receipt and NollyJolly e-invoice must be confirmed by the accountant before choosing the courier.
- If a courier cannot support timely receipt/evidence and the required NollyJolly invoice process, COD must remain disabled for that courier.
- Refunds governed by Directive section 6(3) must be paid within seven days; the refund workflow must track approval, initiation and successful customer receipt and alert before the deadline.

### Records and controls

- Use immutable, unique invoice numbers under the accountant-approved fiscal sequence.
- Never silently edit or delete an issued invoice; use a lawful credit note/cancellation/correction process.
- Link invoice, payment receipt, refund/credit note and payment evidence to the order and accounting period.
- Retain e-commerce transaction records, invoices, complaints and grievance records for at least five years under Directive section 14, or longer where tax/accounting law requires.
- Do not claim NollyJolly has permission to issue a specific type of e-invoice until that authority/registration is evidenced.

**Professional question:** Confirm required invoice type and sequence for PAN/VAT status, timing for gateway and COD, whether a courier's receipt can satisfy any part of the seller's obligation, how to issue credit notes/refunds, and the seven-day refund requirement's operational start/end point.

## 6. LTI-005 — NollyJolly's customer responsibility and third-party supply chain

### Legal reading

For the planned list-based single-vendor model, Act section 15(h) requires the business to address returns/refunds for goods not matching the display/agreement, delivered late or defective. Section 18 places the contracted delivery obligation on the business entity even where it uses a separate delivery provider. Section 20 prevents the business from avoiding complaint/grievance responsibility solely because it did not manufacture, import or directly make the goods available.

A supplier, importer or courier agreement can allocate commercial recourse between those parties and NollyJolly. It cannot be used to tell customers that NollyJolly has no responsibility.

### Proposed customer-facing rule

- NollyJolly is the seller/business presented to the customer for every NollyJolly order.
- NollyJolly owns the customer contract, product description, price, delivery promise, support, complaint handling, returns/refunds and warranty obligations stated to customers and required by law.
- Do not direct customers to resolve statutory claims only with a supplier, importer or courier.
- Supplier/importer/courier recourse is handled internally under separate contracts and evidence.

### Approved dispatch direction and unresolved legal import chain

**Business Owner's current operating direction:** NollyJolly will instruct suppliers in China and India to dispatch goods through a Nepal-authorized import freight company selected/approved by the business. This specifies the intended route for shipping goods into Nepal; it does not establish who is legally the importer of record, who makes the customs declaration, whether the freight company acts as agent or principal, when title transfers, or which entity issues the sale/invoice documents. The freight company's authorization and product/category scope must be checked directly with the relevant Nepal authority/adviser.

**The following legal structures remain alternatives for professional review, not decisions already made:**

**Model A: Third party is importer-of-record and sells to NollyJolly**
- The importer is named in the legally required customs/import documents.
- It completes import formalities in its own capacity and then sells/transfers the goods to NollyJolly under a written supply contract.
- NollyJolly receives a valid purchase/tax invoice and evidence of title transfer, customs clearance, duties/taxes and any product permits.
- The purchase cost and tax treatment are recorded by the accountant.

**Model B: NollyJolly is importer-of-record; third party is its agent**
- NollyJolly is named as importer wherever required.
- The third party acts under a written freight-forwarding/customs agency mandate.
- Customs declaration, duties/taxes and import evidence identify the correct principal and are supplied to NollyJolly.
- Fees and disbursements are invoiced separately and reconciled.

Do not assume that routing supplier shipments through the selected freight company means it may clear goods under its own name and invoice NollyJolly. Counsel/customs/accountant must determine whether the actual documents establish a lawful agency, freight-forwarding, importer-of-record or resale/title-transfer arrangement for each sourcing route and product category.

### Contract minimums

Supplier/importer agreements should cover product identity/origin, authenticity, safety/standards, licences, labels, warranty, recall/cooperation, defect notification, records, inspection, indemnity/compensation, return/credit, customs/tax documents, title/risk transfer, delivery deadlines and audit rights.

Courier agreements should cover custody, proof of delivery, COD collection authority, customer receipt, remittance timetable, statements, lost/damaged goods, failed delivery, complaints, evidence access, insurance, liability, data confidentiality, incident notification and termination/transition.

**Professional question:** For supplier-directed shipments from China and India through a Nepal-authorized import freight company, what exact authorization, importer-of-record/customs-declarant structure, title-transfer point, supplier/freight-company invoice chain, tax/customs documents and contracts are lawful for each product category, and how are NollyJolly's customer-facing seller obligations preserved?

## 7. LTI-006 — Separate website and Department portal update deadlines

### Legal reading

- E-Commerce Act section 4(3): details disclosed on the public platform under section 4(2) must be updated within 48 hours after a change.
- E-Commerce Act section 5(4): additions/reductions of branches or outlets must be updated in the Department portal within seven days.
- Directive 2082 section 3(3): when a new outlet is operated or firm details change, the changed details must be updated in the listing within seven days.

The public platform and Department portal are separate systems with different stated deadlines. Do not merge them into one task or assume that updating one updates the other.

### Proposed operational rule

For any change to business identity, registered address, ownership, business nature, contact details, outlet/warehouse details or other information disclosed under Act section 4(2):

1. Create a controlled business-change record with the effective date/time, old/new value, evidence, owner and affected systems.
2. Update the public website within 24 hours as the internal target and never later than the statutory 48-hour limit where section 4(3) applies.
3. Update the Department listing portal within 3 calendar days as the internal target and never later than seven days for changes covered by Directive section 3(3) or Act section 5(4).
4. For new/closed outlets, include the address and outlet details in both update tasks; do not assume a warehouse is outside the definition of outlet without counsel confirmation.
5. Preserve the public-page screenshot/version, portal submission receipt, portal confirmation/listing number and completion timestamp.
6. If the portal is unavailable, preserve dated evidence of the failed attempt, notify the responsible adviser/Department through an accepted channel and retry promptly. Do not treat portal downtime as automatic legal exemption.

Assign one named compliance owner and one backup. The Business Owner approves changes to ownership, legal name, registration, address, activity or outlet status.

**Professional question:** Confirm the scope of “firm details” under Directive section 3(3), whether all Act section 4(2) changes must be updated in the portal within seven days, how warehouse/fulfilment locations are classified, and what evidence is accepted if the portal is unavailable.

## 8. Required owner actions and evidence pack

Before any affected module is implemented, obtain and file:

1. **Nepal lawyer:** written answers for LTI-001, LTI-002, LTI-003, LTI-005 and LTI-006, identifying assumptions, statutes/directive versions, limits and recommended contract/policy language.
2. **Nepal accountant/tax adviser:** written answers for LTI-001 and LTI-004, including COD accounting entries, invoice types, tax/VAT treatment, e-invoice authority, credit-note/refund mechanics and record retention.
3. **Customs adviser/importer:** written confirmation of the lawful role of the Nepal-authorized import freight company for each planned sourcing route and product category, plus sample supplier, freight, customs, tax and title documents.
4. **Courier candidate:** written COD authority, collection receipt example, API/statement sample, remittance SLA, variance process, liability and data handling.
5. **Auth/cloud provider:** current written technical evidence for passwordless/OTP handling, authentication identifiers, encryption at rest, backups, region, subprocessors and support access.
6. **Business Owner:** approve the selected options and any controlled amendments to Phase 3 documents.

For every professional response, record the adviser's name/capacity, date, question, factual assumptions, source provisions, written answer, conditions, related files and Business Owner decision.

## 9. Change-control sequence

1. Review this proposal with the Business Owner.
2. Obtain written legal/accounting/provider evidence for the affected items.
3. Mark each issue as one of: `technically resolved / external confirmation pending`, `externally confirmed`, `design amended and owner-approved`, or `closed with evidence`.
4. Prepare one controlled Phase 3 amendment covering the approved COD payment projection, passwordless/auth controls, grievance clocks, invoice/payment evidence, supply-chain responsibility and business-change deadlines.
5. Update the relevant data dictionary, workflow, API, security/privacy, compliance, runbook, tests and traceability together.
6. Run cross-document consistency checks and present the amendment PR to the Business Owner.
7. Only after written external dispositions and explicit owner approval may the affected implementation gates be reconsidered.

## 10. Sources reviewed

- [Electronic Commerce Act, 2081 — official Nepal Law Commission PDF](https://giwmscdnone.gov.np/media/files/E-Commerce%20Act%2C%202081_yr7k9o5.pdf)
- [Electronic Commerce Directive, 2082 — official Ministry/Department PDF](https://giwmscdnone.gov.np/media/pdf_upload/ecommerce-directives_8errkt4.pdf)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Supabase Auth password security — current official documentation](https://supabase.com/docs/guides/auth/password-security)
- [Supabase Auth password-based authentication — current official documentation](https://supabase.com/docs/guides/auth/passwords)

**Final status:** The technical ambiguity is narrowed into concrete proposals and controls. LTI-001, LTI-002, LTI-004 and LTI-005 still require written legal/accounting/customs/provider confirmation before affected implementation. LTI-003 and LTI-006 have conservative proposed operational controls, but their statutory counting/scope still require Nepal counsel or Department confirmation. No legal or external issue is claimed closed.


## Future conditional seller-facility legal and settlement gate

The current approved launch scope remains a single-vendor store. The Business Owner has approved documenting a future marketplace-seller facility for Nepal-registered retail businesses and local suppliers, subject to verification of identity, business registration, PAN, VAT where applicable and other required documents. This facility remains disabled at launch. If legally authorised and explicitly activated, marketplace sellers propose products and prices for NollyJolly approval; customers pay through NollyJolly's authorised checkout; NollyJolly deducts a disclosed, agreed commission and legally permissible adjustments; and net amounts are paid to verified marketplace-seller bank accounts after fulfilment, delivery, returns/refunds, disputes and reconciliation controls. This may constitute a regulated marketplace/intermediary model. Before activation, obtain written Nepal legal/tax/accounting advice and provider/bank approval covering legal classification, government registration/listing/permissions, seller contracts, customer disclosures, custody/settlement of seller funds, tax/invoices, refunds/chargebacks, privacy, consumer protection, product responsibility and logistics. No commission percentage, before/after-discount calculation basis, promotional discount funding rule, payout schedule, refund/chargeback/reserve rule or legal classification/required government authorisation has been decided. Existing single-vendor merchant accounts are not presumed sufficient. This future plan does not alter current LTI-005 importer/title questions or close any existing LTI item.


## LTI-007 — Future marketplace-seller facility (open; disabled at launch)

The Business Owner has approved documenting a future marketplace-seller facility for eligible Nepal-registered businesses. This is a conditional future capability only; it remains disabled at launch and does not amend the approved single-vendor Phase 3 schema. The legal classification of NollyJolly's activity and the exact government registration, listing, licence or authorisation required are not established. Written Nepal legal, tax and accounting advice and written payment-provider/bank approval for the exact customer-payment collection, custody, reconciliation and marketplace-seller settlement flow are mandatory before design approval, implementation, onboarding or activation.

The intended commercial flow is that marketplace sellers propose products and prices, NollyJolly approves listings and prices, customers pay NollyJolly through an expressly authorised checkout, and NollyJolly deducts only agreed and legally permissible amounts before paying the verified marketplace-seller bank account. The following remain open owner decisions and must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification/required government authorisation. Seller agreements, tax/invoice treatment, customer disclosures, privacy, consumer remedies, product compliance, logistics, financial reconciliation and audit controls also require approved specifications.

**Gate:** No marketplace-seller tables, APIs, workflows, onboarding, transactions or settlements are authorised by this entry. A separate detailed design, evidence pack, controlled documentation amendment and explicit Business Owner approval are required. LTI-007 remains open until every legal, provider, accounting and owner gate is evidenced.
