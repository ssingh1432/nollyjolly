# Release and Launch Readiness Gate

**Status:** Planning checklist; no release candidate or production environment exists.  
**Final authority:** Business Owner alone gives the business go/no-go decision.  
**Restriction:** This document does not authorise coding, infrastructure provisioning, production deployment or public launch.

## 1. Release principles

- Release only a reviewed, tested and traceable candidate.
- Separate staging approval from production authorisation.
- Use a limited pilot before broader public launch.
- Do not release with unresolved critical security, payment, order, inventory, privacy or customer-rights defects.
- Preserve rollback and reconciliation capability.
- A successful deployment is not proof that the business is legally ready to trade.

## 2. Legal and business readiness

- [ ] Business registration and permitted trade activities confirmed.
- [ ] PAN/VAT and accounting/invoicing treatment approved by Nepal accountant.
- [ ] Department e-commerce listing completed and listing number recorded.
- [ ] Business identity, contact, customer service and grievance details published.
- [ ] Privacy and return/refund policies reviewed by Nepal counsel and published.
- [ ] Consumer contract, delivery, cancellation, warranty and refund terms approved.
- [ ] Online grievance mechanism works and 15-day handling is operationally assigned.
- [ ] Importer-of-record, ownership/title, customs, tax and landed-cost chain evidenced.
- [ ] Product-specific permits, labels, safety and authenticity evidence complete.
- [ ] Stock storage location has written permission and applicable local approvals.
- [ ] Payment gateway approval, merchant onboarding and settlement account verified.
- [ ] Courier agreement, delivery coverage, COD remittance and liability terms approved.
- [ ] Business Owner confirms budget, staffing, customer support and operating hours.

## 3. Product and customer readiness

- [ ] Product data, images, variants, origin, producer, safety, warranty and price are accurate.
- [ ] Inventory counts and reservations are reconciled.
- [ ] Preorder availability and expected delivery are clearly disclosed.
- [ ] Delivery zones, charges, estimated times and exceptions are configured.
- [ ] Nepali, English and Hindi content and saved-language behaviour are reviewed.
- [ ] Guest and registered checkout work.
- [ ] Customer support channels are covered by the named two-person team during explicitly approved operating hours; escalation and unavailable-contact procedures are tested. Any external/contracted coverage is documented separately. Do not imply 24/7 staffing or support unless actually contracted and tested.
- [ ] Transactional and promotional notification rules are separated; opt-outs work.
- [ ] Customer complaints, returns, exchanges and refund procedures are rehearsed.

## 4. Security, privacy and legal readiness

- [ ] Threat model reviewed; critical/high risks mitigated or formally accepted.
- [ ] Authentication, MFA, session recovery and staff offboarding tested.
- [ ] RLS, grants, column allow-lists and server-side authorization pass negative tests.
- [ ] Payment signatures, replay protection, idempotency and refund approvals tested.
- [ ] Upload and object-storage access controls tested.
- [ ] Secrets, CI permissions, dependencies and security headers reviewed.
- [ ] AI tool permissions, prompt-injection containment and kill switch tested.
- [ ] Data inventory, privacy notice, consent, retention and customer request workflows approved.
- [ ] Incident response and transaction-suspension/public-notice interpretation reviewed by Nepal counsel.
- [ ] Required security test report or authority evidence obtained if applicable.

## 5. Technical and operational readiness

- [ ] Staging environment isolated from production and uses synthetic data.
- [ ] Production hosting/provider specifications, renewal costs, region and backups verified.
- [ ] Reverse proxy choice and TLS/firewall/SSH configuration approved.
- [ ] Monitoring, alerting, log redaction and escalation contacts configured.
- [ ] Database backup and object recovery configured; isolated restore test passed.
- [ ] Actual RPO/RTO measured and published; no unsupported guarantee.
- [ ] Database migration and rollback plan reviewed.
- [ ] Application rollback tested with payment/inventory side-effect controls.
- [ ] Payment, courier, messaging and background-job failures have safe fallback procedures.
- [ ] Domain/DNS and provider account recovery access confirmed.
- [ ] Support, order processing, COD and finance reconciliation runbooks rehearsed with the actual two-person team and agreed coverage; any external adviser/provider role is limited to its documented engagement.

## 6. Quality evidence

- [ ] Unit, integration, database, API contract and end-to-end tests pass.
- [ ] Security and privacy negative tests pass.
- [ ] Accessibility review against WCAG 2.2 AA target completed.
- [ ] Performance targets measured under documented conditions.
- [ ] Android, iOS, desktop and relevant HarmonyOS/browser compatibility checked.
- [ ] Low-bandwidth and intermittent-network scenarios tested.
- [ ] No open critical/high defects; accepted lower-severity defects have owner and due date.
- [ ] Test evidence is attached to the release record and contains no sensitive data.

## 7. Go/no-go and controlled rollout

1. Developer / Technical Lead presents the release candidate, test evidence, known limitations, rollback plan and technical/operational readiness.
2. Required legal/accounting adviser sign-offs and provider approvals are recorded.
3. Business Owner confirms staffing, stock, delivery, customer support and business readiness; external advisers/providers provide evidence within their engagements but are not internal operators.
4. Business Owner reviews customer experience and commercial policy.
5. Business Owner records explicit GO or NO-GO with date, release identifier and any conditions.
6. If GO, release to a controlled pilot cohort or limited traffic first.
7. Monitor orders, payment/COD reconciliation, complaints, errors, latency, stock and support load.
8. Expand only after the pilot exit criteria are met and the Business Owner approves.

## 8. Rollback triggers

Consider immediate rollback or suspension of affected transactions for:
- Unauthorised access or personal-data leakage.
- Incorrect payment confirmation, duplicate charge/refund or settlement corruption.
- Order/stock integrity failure or uncontrolled overselling.
- Severe checkout failure or widespread inability to fulfil orders.
- Data corruption or failed recovery.
- Critical vulnerability or compromised deployment credentials.
- Legal/provider direction requiring suspension.

Rollback must not erase valid orders, payments, invoices or audit evidence. Database rollback must follow a reviewed migration strategy; where reversal is unsafe, restore forward with a corrective migration and reconcile all external effects.

## 9. Approval record

| Field | Required value |
|---|---|
| Release/version/commit | To be recorded |
| Environment | Staging / production |
| Test evidence location | To be recorded |
| Legal/accounting sign-off | Reviewer, date, scope |
| Security sign-off | Reviewer, date, scope |
| Operations acceptance | Operator, date |
| Known issues and mitigations | List |
| Rollback owner and method | Named owner and tested method |
| Business Owner decision | GO / NO-GO |
| Decision date | To be recorded |

No boxes may be marked complete without evidence. No production launch may be inferred from this template.


## 10. Stage 5 legal and provider evidence gates

- [ ] Every launch SKU has a completed, reviewed record in the [Product Compliance Register](../compliance/PRODUCT_COMPLIANCE_REGISTER.md).
- [ ] All applicable issues in the [Legal-to-Technical Impact Register](../compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md) have written legal/accounting disposition and approved technical changes.
- [ ] COD customer payment discharge is distinct from courier remittance and actual bank receipt; the approved workflow reflects the counsel-reviewed interpretation.
- [ ] Business-level and Department-level grievance clocks are separately implemented and tested where applicable.
- [ ] Password hashing/encryption interpretation is confirmed by qualified Nepal legal/security advisers.
- [ ] Every connected provider has an approved record under the [Provider Due Diligence Checklist](PROVIDER_DUE_DILIGENCE.md), including exact product, merchant eligibility, data location, contract, cost and exit evidence.
- [ ] Current NRB status and the exact payment gateway/merchant approval are verified immediately before payment onboarding.
- [ ] External legal, tax, import, product and provider evidence is retained in the controlled business records.

These items are release gates. Stage 5 documentation approval does not waive them.


## 11. LTI-001 to LTI-006 release evidence

- [ ] Written legal/accounting disposition and approved Phase 3 amendment for COD payment discharge versus courier remittance.
- [ ] Written legal/security confirmation of passwordless design and Directive encryption controls; no custom/reversible password storage.
- [ ] Separate business and Department grievance clocks rehearsed; statutory counting and escalation confirmed by counsel.
- [ ] Accountant-approved invoice/receipt model for gateway, direct cash and COD; e-invoice authority and seven-day refund control verified.
- [ ] Importer-of-record/title/customs/product evidence chain and supplier/courier contract terms reviewed by qualified advisers.
- [ ] Public platform 48-hour and Department portal seven-day change procedures assigned, tested and evidenced.

See [LTI Resolution Design](../compliance/LTI_RESOLUTION_DESIGN.md). None of these items may be marked complete without written evidence and the required Business Owner approval.


## 12. Future marketplace-seller activation gate — LTI-007 (disabled at launch)

- [ ] Written Nepal legal advice identifies the activity's legal classification and every required government registration, e-commerce listing, licence, permit or authorisation; retain authority evidence.
- [ ] Written tax/accounting advice confirms marketplace-seller invoicing, tax treatment, fund custody, reconciliation and financial reporting.
- [ ] Payment provider and bank have approved in writing the exact customer collection, custody, refunds/chargebacks, reserves/holds and net marketplace-seller payout flow; single-vendor merchant approval is not sufficient evidence.
- [ ] Marketplace-seller eligibility, identity/business/PAN/VAT verification, authorised representative, verified bank account, seller agreement, customer disclosures, privacy/data sharing, product compliance and fulfilment obligations are approved.
- [ ] Business Owner has explicitly decided and documented all six open commercial/legal items: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification/required government authorisation.
- [ ] A separate marketplace-seller workflow, data/schema, API, permission/RLS, privacy/retention, accounting, operations and acceptance-test design has been completed and approved; no Phase 3 single-vendor table is extended by assumption.
- [ ] End-to-end sandbox and operational tests cover seller verification, listing/price approval, customer payment, commission/discount accounting, refunds/chargebacks/reserves, reconciliation, verified-bank payout, disputes, access isolation and immutable audit evidence.
- [ ] Business Owner has separately authorised activation after every external evidence and design gate is closed.

The future facility remains disabled at launch. These are future activation conditions, not evidence that legal authorisation, provider permission, implementation or testing exists. No marketplace-seller implementation or activation is authorised by this checklist.


## 12. Stage 6 release-evidence index discipline

This checklist is a template, not a completed approval. For each future release candidate, maintain a controlled evidence index containing:
- Release identifier, commit/build digest, environment and deployment window.
- Requirement-to-test IDs with actual result, timestamp, environment, evidence reference and accountable reviewer.
- Defect register with severity, disposition, owner, mitigation, expiry/review date and permitted acceptance authority.
- Provider sandbox/production approvals and external legal/accounting/product evidence applicable to the candidate.
- Security review, vulnerability disposition, backup/restore and rollback exercise evidence.
- Operational acceptance, support coverage and escalation confirmation.
- Business Owner's explicit GO/NO-GO decision and conditions.

Do not mark an item complete based on a planned test, a blank approval template, a successful CI run or an undocumented verbal assurance. Do not use risk acceptance to bypass legal prohibition, missing provider authorisation, unresolved critical/high defects or required permission controls. Keep staging, production, pilot and broader launch decisions separate.

F-12 and F-20 remain open; this section does not close either finding or authorise implementation or deployment.
