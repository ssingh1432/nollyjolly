# NollyJolly Operations Responsibility and Escalation Matrix

**Status:** Two-person operating model documented; final permission catalogue, role bundles, exact grants, thresholds, delegation, owner/admin workflows and operational sign-off remain open under F-12.  
**Core team:** Punam Kumari Chaudhary (Business Owner) and the developer.  
**Scope:** Initial single-vendor Kathmandu Valley operation. External legal/accounting/customs advisers and contracted service providers are not core-team members.  
**Authority:** The Business Owner retains final business, financial, legal-policy and go-live authority.

## 1. Operating principles

- NollyJolly has a two-person internal team: the Business Owner and the developer. Do not invent additional internal staff roles or assume a family member is part of the operating team.
- The Business Owner owns business decisions, financial authority, customer policy and final acceptance.
- The developer owns approved technical delivery, system administration and technical operations; the developer does not become the legal owner or gain business approval authority.
- External professionals provide independent advice or review within their engagement. Payment, freight, hosting, storage and messaging companies provide contracted services; neither group receives NollyJolly decision authority.
- One person may perform several operational tasks, but no one may approve their own high-risk action without a documented compensating review.
- Every material order exception, payment, refund, stock adjustment, supplier commitment, customer grievance, access change and release must have an accountable owner and an evidence trail.
- If a required approval or compensating review is unavailable, hold the action unless an approved emergency procedure expressly permits a limited, reversible response.
- Do not advertise service coverage or response times that the two-person team cannot reliably staff.

## 2. Role definitions

| Role | Named holder | Core responsibility | Authority boundary |
|---|---|---|---|
| Business Owner | Punam Kumari Chaudhary | Business strategy, supplier and product decisions, commercial policy, pricing, capital, bank/payment accounts, customer policies, financial approval, legal/adviser engagement, business acceptance and GO/NO-GO | Final business authority. Cannot delegate reserved decisions implicitly or treat the developer as a second business owner. |
| Developer / Technical Lead | Developer (name to be recorded in the launch contact register) | Architecture and implementation, repository and release controls, system/security configuration, access provisioning, technical monitoring, integrations after approval, backup/restore execution, technical incident response, evidence and technical documentation | May implement only approved business rules. Cannot approve pricing, refunds, supplier payments, bank/merchant changes, legal policy, ownership or go-live. Cannot approve their own privileged access. |
| External professional advisers | Appointed per engagement | Nepal legal, tax, accounting, customs, product-compliance or security advice and independent review where commissioned | Advisory/review authority only within written engagement; not day-to-day business operators and not substitutes for owner approval. |
| External service providers | Contracted provider contacts | Payment processing, bank services, import freight/clearance, courier, hosting, storage, messaging and other contracted services | Contracted service scope only; no authority to set NollyJolly policy or access unrelated business/customer data. |

**D-023 (25 December 2026):** the developer's login has Business Owner approval authority in the dashboard. Statements below that the developer cannot approve refunds, reconciliations or similar actions are superseded to that extent. Own-request limits follow [Phase 9 section 7](../admin/PHASE_9_ADMIN_DASHBOARD_SPEC.md).

## 3. Responsibility assignment (two-person RACI)

R = performs the work; A = accountable/approves; C = consulted; I = informed. “External” means a qualified adviser or contracted provider only where relevant.

**API authority rule:** route permission keys are capability checks, not independent grants of business authority. For launch, the Business Owner approves refunds, supplier commitments, material stock exceptions, customer remedy/policy decisions, financial reconciliation resolutions and staff/privileged access. The Developer may prepare requests/evidence and provision or execute approved technical workflows only; the Developer cannot approve these business decisions or their own access. Exact role bundles, routine-versus-material thresholds and any delegation remain open under F-12.

| Activity | Business Owner | Developer | External |
|---|---|---|---|
| Business goals, product scope and customer policy | A/R | C | C where legal/regulatory advice is needed |
| Product facts, supplier selection and purchase commitments | A/R | C; maintains approved records/workflows | C; supplier/freight evidence |
| Import route and freight-company selection | A/R | C; records approved documents | C; customs/legal/accounting review |
| Price, discount and promotion approval | A/R | Implements approved system controls | C if accounting/tax advice is needed |
| Catalogue data entry and publication controls | A; approves material claims | R for system operation and approved content workflow | C for regulated product claims |
| Order handling and dispatch coordination | A/R | C; maintains system and exception visibility | R for contracted courier/freight service |
| Customer support and grievance ownership | A/R | C; maintains case tooling and technical escalation | C for statutory/legal advice |
| Payment/COD reconciliation | A; reviews independent bank/provider/courier evidence | R for reports, matching tools and technical corrections after approval | C/R for statements, settlement evidence or accountant review |
| Refund decision and approval | A/R | Executes only the approved technical/provider workflow; records evidence | C or independent review where required |
| Supplier bank/payment destination change | A/R; independently verifies with a known contact | Updates system record only after written owner approval; preserves audit trail | C; bank/supplier confirmation |
| Stock count, adjustment and write-off | A; approves material exceptions | Maintains system controls and records approved adjustments | C where independent count/inspection is commissioned |
| Staff/service account and privileged access | A; approves access and scope | R; provisions, logs and reviews technical configuration | C for independent security review where needed |
| Security/privacy incident | A for business decisions and communications | R for containment, evidence, recovery and technical reporting | C/R for provider response or specialist advice |
| Backup/restore and disaster recovery | A; approves recovery decision and business validation | R; performs and records technical recovery | C/R for managed-provider recovery evidence |
| Legal, tax, customs and product compliance | A; obtains advice and approves business policy | C; maps approved requirements into controls and documents | R for professional opinion/regulated service |
| Production release | A; explicit GO/NO-GO | R; prepares and executes only after approval | C for relevant provider readiness |
| Documentation and phase approval | A; reviews and explicitly approves | R; prepares, reconciles and reports evidence | C where external evidence is required |

## 4. Dual-control and compensating-review rules

A two-person team cannot maintain a separate internal approver for every action. Apply separation where possible; otherwise use the following documented compensating controls. These controls do not replace legally required independent review or professional sign-off.

1. **Refunds, payouts, transfers and financial corrections**
   - Business Owner makes and records the business decision.
   - Developer may execute the approved system/provider action but may not approve the business decision.
   - Reconcile the result against an independent bank, gateway or courier statement and preserve the provider reference, approval, amount, timestamp and outcome.
   - If the Business Owner both initiates and executes an external transaction, the developer reviews the immutable audit trail and independent statement promptly; material or unusual cases go to the external accountant. No self-approved silent ledger correction.

2. **COD and payment reconciliation**
   - Business Owner reviews order-level collections and settlement evidence.
   - Developer maintains matching reports and exception logs.
   - Unmatched, duplicated or short-paid amounts remain exceptions until reconciled against courier/bank/provider evidence. Monthly accountant review is a compensating control where independent finance staff do not exist.

3. **Supplier onboarding and bank-detail changes**
   - Business Owner approves the supplier and independently verifies bank/payment changes through a previously known contact channel.
   - Developer updates the system only after a recorded owner instruction and retains before/after evidence.
   - For high-value or suspicious changes, obtain a second confirmation from the bank, supplier's authorised contact or accountant before payment.

4. **Purchases and supplier commitments**
   - Business Owner approves supplier selection, purchase amount and commitment before order placement.
   - Developer may prepare records and check system totals but cannot authorise spend.
   - Retain supplier quotation, purchase order, invoice, freight/customs evidence and payment proof. Use periodic external accountant review for commitments and expenses.

5. **Stock adjustments and write-offs**
   - Record reason, evidence, SKU/batch, location and before/after quantity.
   - Business Owner approves material adjustments. If the owner enters the adjustment, the developer reviews the audit record and a subsequent physical count/evidence; disputed or high-value cases are held for independent inspection.

6. **Privileged access and security configuration**
   - Business Owner approves the person, scope and reason; developer provisions access.
   - Developer must not grant or approve their own privileged access. Business Owner reviews the resulting access export/log after each change.
   - If the owner cannot review promptly, use a qualified external security reviewer for high-risk changes; otherwise defer the change.

7. **Code, database design and production release**
   - Developer prepares a focused change, automated checks and a clear impact summary.
   - Business Owner approves business-impacting changes and release scope; developer cannot self-authorise production deployment.
   - Use CI checks, protected review history and owner acceptance as compensating controls. Material payment, security, privacy or financial-schema changes require an independent specialist review before production; if unavailable, defer release.

8. **Emergency actions**
   - Developer may take the minimum necessary reversible containment action to stop an active security or availability incident, then notify the Business Owner immediately.
   - Record who acted, why, scope, time, evidence and rollback. Business Owner reviews the action as soon as practical; external provider/security support is engaged where needed.
   - Emergency access is time-limited and revoked after recovery.

9. **No independent reviewer available**
   - Do not pretend that a second internal approver exists.
   - Record the conflict, the person who initiated/executed, independent evidence reviewed, compensating control, reviewer and timestamp.
   - Use an external accountant, lawyer, customs adviser or security professional for matters requiring qualified or genuinely independent review.
   - Hold irreversible, high-value or legally sensitive actions when adequate review cannot be obtained.

## 5. Escalation and service expectations

These are internal targets, not statutory deadlines unless a law is expressly cited.

| Trigger | Initial action | Accountable lead | Target |
|---|---|---|---|
| Suspected account/data breach or privileged compromise | Contain access, preserve evidence and contact affected provider | Developer for technical containment; Business Owner for business decisions | Immediate |
| Payment/refund mismatch or suspected duplicate charge | Stop unsafe retry/refund; reconcile authoritative provider evidence | Business Owner | Same operating day |
| COD collection/remittance variance | Open exception; retain courier evidence; do not mark reconciled | Business Owner; developer maintains exception record | Same operating day after detection |
| Customer grievance | Register, acknowledge, assign and track statutory clock | Business Owner | Prompt acknowledgement; statutory response tracked separately |
| Product safety/counterfeit/recall concern | Quarantine affected SKU/batch and stop sales | Business Owner | Immediate |
| Courier failure or lost parcel | Preserve tracking/handover evidence and inform customer | Business Owner; courier contacted by owner/developer as assigned | Same operating day |
| Backup failure or loss of recovery access | Treat as security/availability incident | Developer + Business Owner | Immediate |
| Provider outage | Use only an approved safe fallback; do not invent manual payment proof | Developer for technical response; Business Owner for customer/business decision | According to severity |

The statutory E-Commerce Act grievance deadline is tracked separately. The Business Owner owns acknowledgement, investigation, decision and written response; obtain counsel confirmation of the applicable 15-day calculation and any separate Department process. Internal targets do not replace statutory deadlines.

## 6. Minimum launch contacts and coverage

Before launch, record:
- Business Owner's verified business and emergency contact details.
- Developer's name, primary contact and agreed availability.
- Nepal legal, accounting/tax and customs adviser contacts, as applicable.
- Business bank, payment-provider and import freight/courier escalation contacts.
- Hosting, database, storage and messaging provider support/recovery contacts.
- A documented emergency access/recovery method that does not depend solely on one person's device, with exact access scope and approval/review rules approved under F-12. An alternate contact route is not a delegated authority grant.

The two-person team must agree operating hours, order-processing coverage, grievance response coverage, holidays and after-hours incident escalation. Record alternate contact routes for both internal people and external provider/adviser escalation contacts separately; no third internal operator or automatic substitute Business Owner is assumed. If the Business Owner is unavailable, hold reserved business approvals and irreversible actions; the Developer may perform only minimum reversible technical containment within the documented emergency procedure. Do not advertise 24/7 support unless a contracted and tested service actually provides it.

## 7. Incident and recovery coordination

- The Business Owner is accountable for business/customer/legal incident decisions, transaction suspension/resumption and risk acceptance.
- The Developer / Technical Lead coordinates technical containment, evidence preservation, credential revocation/rotation, recovery execution and technical verification.
- For a mixed incident, both coordinate within their authority; neither role transfers the other's reserved authority. If one person is unreachable, record the incident and perform only safe, reversible actions already authorised by the relevant procedure. Hold irreversible business actions and resumption until the required approver is available.
- External provider support and professional advisers may supply technical service response or qualified advice under their contracts/engagements; they are not assumed to be internal incident commanders or business approvers.
- Exact privileged/recovery grants, emergency access scope, expiry, review and compensating controls remain open under F-12.

## 8. Approval record

Before the first public order, record the effective date, Business Owner approval, developer identity/contact, external adviser/provider contacts, delegated limits, compensating-review procedure, emergency contacts and training/rehearsal evidence.


## Future conditional marketplace-seller, payment collection and settlement requirements (disabled at launch)

No marketplace-seller-facing registration, marketplace-seller product management, marketplace-seller checkout or marketplace-seller payout endpoint/workflow/table is part of the launch implementation. NollyJolly launches as a single-vendor store. This section records future requirements only; it does not approve schema/API changes or implementation.

If the marketplace-seller facility is legally authorised and explicitly activated later:
- Applicants must be Nepal-registered businesses. Verify identity, registration, PAN, VAT where applicable, authorised representative, verified bank account and all other legally required evidence. Maintain review status, evidence references, reviewer, decision and re-verification/expiry controls.
- Marketplace sellers propose products and selling prices; the Business Owner approves listings and proposed prices before publication. Marketplace-seller-submitted content is untrusted data and never grants access or approval.
- NollyJolly collects customer payments through merchant arrangements expressly approved for the marketplace-seller model. Existing single-vendor provider accounts must not be presumed sufficient. Keep order payment, marketplace-seller payable, platform commission, refund/chargeback, reserve/hold and payout ledgers distinct and auditable.
- Apply only an agreed, clearly disclosed and legally permissible commission and other contractually agreed adjustments. The six open decisions remain: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification/required government authorisation. Do not invent any answer.
- Release net marketplace-seller payout only to the verified marketplace-seller bank account after applicable fulfilment, delivery, return/refund, dispute and reconciliation conditions. Generate marketplace-seller statements with gross amount, discounts/funding, commission, statutory/other deductions, adjustments, net payable and payout evidence.
- Owner controls marketplace-seller admission, listing/price approval, commission terms, suspension, settlement policy and exceptions. Use least privilege, immutable event/evidence history, maker-checker or compensating independent review, reconciliation and dispute workflows.
- Before implementation, obtain Nepal legal/tax/accounting advice and written payment-provider/bank approval; complete government registration/listing/authorisation, marketplace-seller contracts, customer disclosures, privacy terms, product/logistics/consumer obligations, financial controls and end-to-end test specifications. Contracts must not remove NollyJolly's statutory duties or customers' rights.

The future operating model may be legally classified as a marketplace or intermediary. Do not represent the future model as legally exempt based on branding. No activation or implementation is authorised by this design note.
