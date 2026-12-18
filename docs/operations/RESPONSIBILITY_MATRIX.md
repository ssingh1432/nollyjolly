# NollyJolly Operations Responsibility and Escalation Matrix

**Status:** Proposed operating model for Business Owner review.  
**Scope:** Initial single-vendor Kathmandu Valley operation; role holders have not yet been appointed.  
**Authority:** The Business Owner retains final business, financial, legal-policy and go-live authority.

## 1. Operating principles

- Assign each recurring task to a named person before launch; a role label alone is not an operational assignment.
- A person may hold more than one role in a small business, but sensitive approvals must retain appropriate independent review.
- No staff member, contractor, courier, provider or AI agent may assume authority that has not been explicitly delegated.
- Every material order, payment, refund, stock adjustment, supplier commitment, customer grievance and access change must have an accountable owner and an evidence trail.
- If no authorised person is available, place the affected action on hold rather than bypassing approval.
- The Business Owner must appoint a deputy and define emergency contact arrangements before launch.

## 2. Role definitions

| Role | Core responsibility | Cannot independently do |
|---|---|---|
| Business Owner | Business policy, legal owner decisions, commercial approvals, financial authority, residual risk acceptance and GO/NO-GO | Delegate reserved authority implicitly |
| Technical Lead | System design, security, deployment, access configuration, monitoring, incident technical response and recovery evidence | Approve business refunds, payouts, legal policy or capital commitments |
| Operations Lead | Daily order queue, inventory coordination, dispatch, delivery exceptions and staffing | Change protected prices, approve own stock/finance corrections or waive legal duties |
| Customer Support | Customer communication, grievance intake, case updates, evidence collection and escalation | Promise unapproved compensation, alter order/payment records or close unresolved legal complaints |
| Finance / Reconciliation | Payment matching, COD settlement, invoices, refunds preparation, expenses and financial reports | Approve own high-risk refund/settlement or delete/rewrite posted financial evidence |
| Inventory / Fulfilment | Receiving, quality checks, stock counts, picking, packing, dispatch and returns quarantine | Mark unverified receipt/collection as completed or make unsupported stock adjustments |
| Legal / Tax Adviser | Written legal/tax interpretation and review of policies, registration, tax, import and regulatory matters | Operate the business or approve technical deployment |
| External Providers | Contracted payment, courier, hosting, storage, messaging and AI services | Decide NollyJolly policy or access unrelated customer/business data |

## 3. Responsibility assignment (RACI)

R = performs the work; A = accountable/approves; C = consulted; I = informed.

| Activity | Owner | Technical | Operations | Support | Finance | Adviser / provider |
|---|---|---|---|---|---|---|
| Product approval and listing | A | C | R | I | C | C |
| Supplier onboarding and import chain | A | I | R | I | C | C |
| Price/promotion publication | A | R (system control) | C | I | C | I |
| Order processing and dispatch | A | C | R | C | I | R (courier for delivery) |
| Customer grievance | A | I | C | R | C | C |
| Payment reconciliation | A | C | C | I | R | C |
| Refund approval and execution | A | R (system control) | C | C | R (prepare/reconcile) | C |
| Stock adjustment/write-off | A for material exceptions | C | R | I | C | I |
| Access/role changes | A | R (technical change) | I | I | I | I |
| Security incident | A (business decisions) | R (contain/recover) | C | C | C | C |
| Backup/restore | A (recovery decision) | R | I | I | C | C |
| Legal/tax policy | A | C | C | I | C | R/C |
| Production release | A (GO/NO-GO) | R (technical release) | C | I | I | C |

The matrix is a proposed starting point. A Nepal legal/accounting adviser should review relevant statutory responsibilities and the owner must approve final role assignments.

## 4. Dual-control and separation rules

- Refunds, chargebacks, manual payment-state corrections and COD variance write-offs: one person prepares; an authorised independent person approves; a different controlled execution step records the result.
- Supplier bank/payment destination changes: independently verify through a previously known contact channel; never rely only on an emailed change request.
- New supplier commitments and purchase orders: Operations prepares; Finance checks cost/evidence; Business Owner approves above the documented limit and all initial supplier commitments until limits are approved.
- Stock write-offs and inventory adjustments: record reason, evidence and before/after quantity; material adjustments require independent approval.
- Staff privileged access: Business Owner approves; Technical Lead implements; a second authorised person reviews access after change.
- Emergency access: time-limited, logged, scoped and reviewed after the incident.
- If staffing makes separation impossible, record the compensating review performed by the Business Owner and preserve evidence.

## 5. Escalation and service expectations

These are internal operating targets, not statutory deadlines unless a law is expressly cited.

| Trigger | Initial action | Escalate to | Target |
|---|---|---|---|
| Suspected account/data breach or privileged compromise | Contain affected access and preserve evidence | Business Owner + Technical Lead immediately | Immediate |
| Payment/refund mismatch or suspected duplicate charge | Stop automatic retry/refund; reconcile provider evidence | Finance + Business Owner | Same operating day |
| COD collection/remittance variance | Open exception; retain courier evidence; do not mark reconciled | Finance + Operations | Same operating day after detection |
| Customer grievance | Register, acknowledge and assign case | Support Lead / Business Owner | Acknowledge promptly; statutory response tracked separately |
| Product safety/counterfeit/recall concern | Quarantine affected SKU/batch and stop sales | Business Owner + relevant adviser | Immediate |
| Courier failure or lost parcel | Preserve tracking/handover evidence; inform customer | Operations + Support | Same operating day |
| Backup failure or loss of recovery access | Treat as security/availability incident | Technical Lead + Business Owner | Immediate |
| Provider outage | Switch only to approved safe fallback; do not invent manual payment proof | Technical Lead + Operations | According to incident severity |

The statutory E-Commerce Act grievance deadline is tracked separately: register and promptly acknowledge the grievance, investigate and decide within fifteen days, and provide the required written response. Do not substitute the internal target above for the legal deadline.

## 6. Minimum launch staffing and coverage

Before launch, name:
- Business Owner and emergency deputy.
- Primary and backup order/fulfilment operator.
- Customer grievance handler and backup.
- Finance/COD reconciler and independent approver.
- Technical incident contact and recovery contact.
- Legal/tax adviser contact.
- Payment gateway and courier escalation contacts.

Define business operating hours, customer-service response hours, holiday coverage and after-hours incident escalation. Do not advertise 24/7 support unless it is staffed.

## 7. Approval record

Record the named role holders, delegated limits, backup contacts, training completion, effective date and Business Owner approval before the first public order.
