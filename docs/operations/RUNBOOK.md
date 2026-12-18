# Operations Runbook — Design Baseline

**Status:** Planning document only. No live operations system or production deployment exists.  
**Purpose:** Define repeatable daily operations for a small Nepal-based single-vendor retailer.  
**Business accountability:** Business Owner retains final authority over pricing, refunds, settlements, privileged access, legal policies and go-live.

## 1. Roles and authority

- **Business Owner:** approves commercial policies, prices, discounts, refunds, settlements, supplier commitments, privileged access and launch decisions.
- **Operations operator:** handles routine order, inventory, delivery and support tasks within assigned permissions.
- **Finance operator:** records invoices, payments, COD and reconciliation evidence; cannot approve their own high-risk financial corrections.
- **Technical operator:** monitors platform, access, integrations, backups and incidents; cannot self-authorise business refunds or commercial changes.
- **Support operator:** registers and investigates customer complaints, communicates outcomes and escalates legal, safety, payment or privacy issues.

Roles may be combined in a small team, but sensitive actions require explicit approval and audit. Do not grant blanket administrator access merely because staffing is limited.

## 2. Daily operating checklist

### Store and order queue
- Review new orders, payment state, customer contact and fulfilment deadline.
- Confirm stock/reservation and product condition before dispatch.
- Check failed, pending, duplicate or contradictory payment events.
- Check preorder supplier status and clearly communicate expected delivery.
- Review cancellation, address-change, quantity-change and exception requests.
- Do not change confirmed order prices or silently substitute products.

### Inventory and procurement
- Review low-stock, reserved, expired reservation and negative/overdrawn balance alerts.
- Record every receipt, transfer, damage, return-to-stock and adjustment with actor, reason and evidence.
- Inspect received quantities and separate accepted, damaged and rejected stock.
- Do not make damaged/rejected items available for sale.
- Escalate unexplained stock variance; never erase the original movement.

### Delivery and COD
- Confirm courier handover and tracking reference.
- Review delivery exceptions and failed attempts.
- Reconcile expected COD against courier-collected, courier-remitted and independently business-received amounts.
- Attach courier statements, receipts or other evidence.
- Record variance reason and escalate unresolved differences to finance/owner.
- A tracking event alone is not proof that the business received the money.

### Customer support and grievances
- Register each complaint with reference, receipt time, customer, order, issue, owner and status.
- Acknowledge receipt and preserve the conversation.
- Route safety, counterfeit, privacy, payment, injury or legal threats to the Business Owner immediately.
- Track the statutory 15-day grievance decision/response requirement in E-Commerce Act section 33; do not let an internal SLA override legal deadlines.
- Keep customer communications in approved channels and avoid exposing personal information.
- Separate promotional messages from transactional/service messages and honour opt-outs.

### Finance and approvals
- Review payment settlement, refunds, COD and cash/bank receipts.
- Ensure invoices/receipts are issued as required and linked to the order.
- Require independent approval for refunds and financial corrections according to the approved authority matrix.
- Correct posted accounting entries through auditable reversal/correction, not silent deletion.

## 3. Weekly checks

- Review overdue orders, delivery failures, unresolved complaints and pending returns.
- Reconcile courier COD and payment gateway settlements.
- Review inventory discrepancies, stock ageing, damaged goods and supplier claims.
- Review failed notifications, webhook inbox and background-job failures.
- Review staff access changes, privileged actions and unusual exports.
- Review security alerts, backup status and provider incidents.
- Review customer notification volume, consent and opt-out compliance.
- Review supplier/importer document gaps and upcoming licence/contract expiries.

## 4. Monthly checks

- Review sales, gross margin, landed cost, returns, refunds, payment fees and delivery subsidies.
- Review supplier performance, counterfeit/quality incidents and warranty claims.
- Review user/staff access and remove unnecessary permissions.
- Perform a documented backup restoration exercise according to the recovery plan.
- Review provider spend, renewals, data location and service changes.
- Review vulnerabilities and patch deadlines.
- Review policy/legal changes with qualified advisers.
- Record owner decisions, actions, responsible person and due date.

## 5. Standard order exception handling

1. Preserve the original order and item-price snapshots.
2. Register the exception type and supporting evidence.
3. Determine whether the order is paid, unpaid, COD, partially fulfilled or preorder.
4. Check inventory reservation and shipment state.
5. Apply the approved workflow for cancellation, change, return, exchange or refund.
6. Obtain approval when required; do not let AI or a staff member bypass it.
7. Notify the customer in their saved language where possible.
8. Reconcile stock, payment, courier and accounting effects.
9. Record the final decision and audit trail.

## 6. Incident escalation

Use [Incident Response Plan](INCIDENT_RESPONSE.md) for suspected security incidents, data leakage, payment integrity issues, major platform failure or data loss. If payment or data integrity is uncertain, pause the affected unsafe operation and escalate; apply the transaction-stop and public-information process required by the E-Commerce Directive as confirmed by Nepal counsel.

## 7. Pre-launch operational rehearsal

Before launch, rehearse:
- Order from guest and registered customer through delivery and invoice.
- Digital payment success, failure, duplicate callback and refund.
- COD collection, courier remittance and business receipt reconciliation.
- Partial fulfilment, preorder delay, cancellation, return and exchange.
- Complaint registration and response within the applicable 15-day requirement.
- Damaged/rejected goods and stock adjustment.
- Staff offboarding and access revocation.
- Backup restore and application rollback.
- Provider outage and manual fallback.

Record date, participants, scenario, expected result, actual result, defects, corrective action and Business Owner acceptance.

## 8. Legal and recordkeeping reminders

- The E-Commerce Act, 2081 requires an online grievance mechanism and a business decision/response within 15 days (section 33).
- The E-Commerce Directive, 2082 specifies at least five years for transaction records, invoices, grievances/resolutions and Department inspection/supervision records. Other laws may require longer.
- The Directive's cybersecurity incident and transaction-suspension wording must be translated into the final incident procedure only after Nepal legal review.
- See [Nepal Legal and Compliance Checklist](../compliance/NEPAL_CHECKLIST.md).

This runbook is a proposed operating procedure, not evidence that these processes or controls are active.
