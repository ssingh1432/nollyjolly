# Incident Response Plan

**Status:** Design for review; no production incident tooling is configured.  
**Applies to:** Security, privacy, payment, data-integrity, availability and provider incidents.  
**Accountability:** The Business Owner leads business/customer/legal decisions and authorises business suspension/resumption. The Developer / Technical Lead leads technical containment, evidence preservation, system recovery and technical verification. External legal/accounting/provider advisers are engaged when the incident requires their expertise.

## 1. Objectives

Protect customers first, contain harm, preserve evidence, maintain financial and order integrity, restore safe service and learn from the incident. Do not hide, erase or silently rewrite evidence. Do not resume unsafe processing merely to restore sales quickly.

## 2. Incident categories

- Account takeover, credential theft or privileged access abuse.
- Customer/staff personal-data exposure or unauthorised disclosure.
- Payment gateway compromise, forged/replayed webhook or incorrect payment state.
- Refund abuse, COD diversion, settlement mismatch or financial record tampering.
- Inventory/order integrity failure, duplicate fulfilment or overselling.
- Malware, malicious upload, ransomware or destructive database action.
- VPS, DNS, Supabase, R2, GitHub/CI or provider compromise.
- Website outage, serious platform malfunction, denial of service or data corruption.
- Supplier/product safety, counterfeit or recall incident.
- AI agent prompt injection, unauthorised tool use or sensitive data disclosure.

## 3. Severity and escalation

| Severity | Example | Initial response |
|---|---|---|
| SEV-1 Critical | Confirmed customer-data breach; privileged compromise; payment/refund integrity compromised; destructive data loss; active malicious control | Immediate escalation to Business Owner and Developer / Technical Lead; contain affected capability; preserve evidence; assess mandatory transaction suspension and public notice |
| SEV-2 High | Significant outage, repeated failed payments, suspected account compromise, major provider outage, material inventory/order inconsistency | Urgent response; pause affected workflow; owner notified; frequent status updates |
| SEV-3 Medium | Limited service degradation, isolated suspicious activity, recoverable integration failure | Assign the Business Owner or Developer / Technical Lead as incident coordinator according to business versus technical impact; mitigate within the agreed operating window and document |
| SEV-4 Low | Minor defect with no material customer/security/financial impact | Business Owner or Developer / Technical Lead records and coordinates the item within their responsibility; prioritise through the normal change process |

Severity may be raised as new evidence appears. When uncertain, start at the higher plausible level until impact is understood.

## 4. First-response checklist

1. Record incident ID, detection time, reporter, affected system and known symptoms.
2. Notify the Business Owner and Developer / Technical Lead according to severity.
3. Identify affected customers, orders, payments, records, credentials and providers.
4. Stop or isolate the affected unsafe operation. Do not disable unrelated functions without assessing impact.
5. Preserve relevant logs, webhook payload references, timestamps, request IDs, provider tickets and system state.
6. Protect evidence from modification; restrict access to the incident team.
7. Rotate/revoke compromised credentials, sessions, API keys or tokens using a controlled sequence.
8. Determine whether legal, regulatory, contractual, customer or law-enforcement notification may be required; obtain qualified advice promptly.
9. Record every decision, action, actor, reason and time.
10. Do not announce unverified facts or speculate about attribution.

## 5. E-commerce Directive incident requirement

The official Electronic Commerce Directive, 2082 states that where unauthorised access, user-information leakage or a platform malfunction occurs, the business must stop transactions until recovery and publicly inform users. The exact scope of a triggering event, the meaning of transaction suspension, required publication channel/content/timing and the recovery/resumption test must be confirmed in writing by Nepal counsel and, where necessary, the Department before launch.

Until that legal interpretation is recorded:
- Treat credible unauthorised access, personal-data leakage or serious platform malfunction as a potential transaction-stop trigger.
- Escalate immediately to the Business Owner and Developer / Technical Lead.
- Preserve evidence and assess customer risk.
- Do not resume the affected transaction path until the technical recovery checks and required human/legal approvals are recorded.
- Keep a prepared status-page/customer-notice process, but publish only verified information approved by the responsible human.

## 6. Incident playbooks

### 6.1 Suspected customer-data exposure
- Restrict affected accounts, endpoints, exports, storage objects or credentials.
- Determine data categories, affected people, access window and whether data was viewed, copied or altered.
- Preserve access logs and provider evidence.
- Revoke sessions/tokens and rotate relevant keys.
- Assess the Directive's transaction-stop/public-information requirement and applicable Privacy Act obligations with counsel.
- Prepare factual customer/authority notices through the approved channel.
- Review access scope, RLS, column grants, storage policy and logs before resuming.

### 6.2 Payment/webhook integrity incident
- Pause affected payment confirmation, refund or settlement processing.
- Do not mark orders paid from browser redirects or unverified callbacks.
- Preserve webhook inbox records and provider references.
- Reconcile provider-side transaction status independently.
- Prevent duplicate processing with idempotency controls.
- Require Business Owner approval before manual corrections.
- Resume only after signature verification, event ordering, reconciliation and negative tests pass.

### 6.3 COD or financial discrepancy
- Secure cash/evidence and restrict unauthorised financial adjustments.
- Compare expected, courier-collected, courier-remitted and independently business-received amounts.
- Obtain courier statement, receipt, bank/cash evidence and responsible actor.
- Record variance reason; do not overwrite original amounts.
- Escalate unresolved/high-value variance to the Business Owner; obtain independent accountant review when engaged or where materiality/risk requires it.
- Correct accounting through approved reversal/adjustment with audit.

### 6.4 Malware, ransomware or destructive access
- Isolate affected host, account, device or integration; do not destroy forensic evidence.
- Revoke credentials from a clean administrative device.
- Determine whether backups and recovery credentials are exposed.
- Restore only into an isolated environment from a verified clean recovery point.
- Patch the entry point, rotate secrets and validate data integrity before reconnecting.
- Review access logs and confirm that restored backups are not contaminated.

### 6.5 Provider outage or platform malfunction
- Confirm provider status and affected dependency.
- Disable only the affected unsafe workflow; preserve manual order/support process where safe and lawful.
- Do not accept payment that cannot be reliably reconciled.
- Communicate realistic service status without promising unverified recovery times.
- Reconcile queued events and external effects after service returns.

### 6.6 AI agent incident
- Revoke the affected agent's tool/session credentials and stop its job.
- Preserve prompt, retrieved content, tool calls, outputs, approvals and audit evidence.
- Check for data disclosure, unauthorised changes, exports or external side effects.
- Reverse only through approved business workflows; never erase the original event.
- Red-team the failure path and narrow permissions before re-enabling.

## 7. Recovery and resumption criteria

The incident lead must record:
- Root cause or best-supported current explanation.
- Affected services and records.
- Customer/business/legal impact assessment.
- Credentials revoked/rotated and access reviewed.
- Vulnerability or failure mode corrected or mitigated.
- Database, payment, inventory and object references reconciled.
- Security tests and recovery tests passed.
- Required provider, owner and legal approvals received.
- Customer communications completed or scheduled.
- Monitoring and heightened review in place.

The Business Owner authorises business resumption after the Developer / Technical Lead confirms system safety and any legal/provider prerequisites are met. The Developer / Technical Lead cannot independently override a legal transaction suspension or financial control.

## 8. Evidence and post-incident review

Maintain a restricted incident record with:
- Incident ID, severity, timeline, decisions and responders.
- Systems, accounts, data categories and customers affected.
- Logs, provider case numbers and evidence hashes/references.
- Containment, credential rotation, recovery and verification results.
- Customer/authority notices and approvals.
- Financial/order/inventory reconciliation.
- Root cause, contributing factors and corrective actions with owners/dates.

Complete a blameless but accountable review. Update the threat model, runbook, tests, access matrix and training. Track corrective actions to closure.

## 9. Preparedness requirements

Before launch:
- Record the Business Owner and Developer / Technical Lead as the two internal incident contacts, their agreed availability and an alternate contact route for each.
- Record external provider support and appointed adviser escalation contacts separately; these contacts do not become internal operators or inherit Business Owner approval authority.
- Define who coordinates each incident type and what happens if either internal contact is unreachable. Do not assume a third internal responder; hold business approvals and irreversible actions until the authorised person is available, except for the minimum reversible technical containment permitted by the Responsibility Matrix.
- Confirm secure emergency access and recovery contacts.
- Configure alerting for privileged changes, data exports, payment anomalies and provider failures.
- Prepare customer/status notices in Nepali, English and Hindi.
- Establish provider escalation contacts.
- Validate legal notification and transaction-stop procedures with Nepal counsel.
- Rehearse at least one data incident, payment incident and restore scenario.
