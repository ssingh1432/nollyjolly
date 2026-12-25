# Data Retention and Deletion Schedule

**Status:** Proposed schedule for Nepal legal/accounting review; not an approved retention policy.  
**Related documents:** [Data Governance and Privacy Design](DATA_GOVERNANCE.md), [Nepal Legal Checklist](../compliance/NEPAL_CHECKLIST.md), [Incident Response](../operations/INCIDENT_RESPONSE.md).  
**Legal source checked:** Electronic Commerce Directive, 2082, which specifies at least five years for transaction records, invoices, consumer grievances/resolutions and Department inspection/supervision records.

## 1. Rules

- Keep each record only for a documented business, security or legal purpose.
- Apply the longest applicable statutory, tax, customs, accounting, employment, warranty, dispute or legal-hold period.
- Do not invent a retention period where law or professional advice has not established one; mark it pending and resolve before launch.
- Separate account/profile data from transaction evidence. Account deactivation must not erase records that must be retained.
- Delete or anonymise data securely when its purpose and retention period end and no legal hold applies.
- Record disposal decisions and evidence.
- Backups may contain records awaiting deletion; restoration procedures must reapply deletion/retention controls and legal holds before production access is restored.

## 2. Proposed retention matrix

| Record category | Examples | Current minimum / proposed rule | Start event and disposal rule | Status |
|---|---|---|---|---|
| E-commerce transaction records | Orders, order items, order changes, fulfilment, delivery evidence | At least 5 years where covered by the Directive; longer if tax/accounting/dispute law requires | Exact statutory start event to be confirmed; retain through legal holds | Legal/accounting confirmation required |
| Invoices and receipts | Sales invoices, cash/COD invoices, payment receipts, credit notes | At least 5 years under the Directive for invoices; tax law may require longer | Confirm start event and invoice-specific retention with accountant | Legal/accounting confirmation required |
| Payment/refund/COD reconciliation | Gateway references, payment events, refunds, courier collections/remittances, bank receipt evidence | Preserve with the underlying transaction for at least the applicable transaction/invoice retention period; longer if financial law requires | Do not delete while order, dispute, audit or legal hold remains open | Legal/accounting confirmation required |
| Consumer grievances and resolutions | Complaint intake, evidence, decision, customer response, Department escalation | At least 5 years under the Directive | Confirm whether all support tickets or only formal grievances fall within the legal category | Legal confirmation required |
| Department inspection/supervision records | Notices, inspection reports, responses, listing records | At least 5 years under the Directive | Retain from the legally relevant event/date; confirm start event | Legal confirmation required |
| Customer account/profile | Name, email, phone, saved preferences, addresses | While account is active and needed; after closure retain only what is needed for open orders, legal duties, fraud prevention or disputes | Deactivate first; delete/anonymise non-required profile data after review | Period and exceptions to be approved |
| Authentication/security records | Password hashes managed by Auth, sessions, recovery events, login/security logs | Credentials only while active; logs retained for a documented security period without secrets | Revoke sessions on closure/compromise; rotate or expire tokens; delete logs after approved period unless incident hold | Security/legal review required |
| Marketing consent and opt-out | Consent version, timestamp, channel, withdrawal | Retain evidence as needed to prove permission and honour opt-out; no promotional use after withdrawal | Keep minimal suppression evidence to prevent re-contact; approve duration | Legal review required |
| Supplier/import/customs records | Purchase invoices, import declarations, HS codes, freight, duty, title-transfer evidence | Apply applicable tax/customs/accounting retention; do not assume five years is sufficient | Retain through all statutory periods and open claims | Accountant/customs adviser required |
| Product safety/warranty/recall | Safety certificates, warranty claims, recall notices, batch/lot traceability | Retain through product life, warranty/recall exposure and applicable legal period | Legal hold for safety, injury, recall or regulator matter | Product/legal review required |
| Staff/employment records | Contracts, payroll, attendance, leave, access history | Apply labour, tax and social-security retention rules | Retain under approved HR schedule; restrict access | HR/legal/accounting review required |
| Reviews and user-generated content | Ratings, text, images, questions, answers, moderation decisions | Published content while valid; retain dispute/moderation evidence only as necessary and subject to applicable rules | Delete public content when removed; retain restricted evidence if complaint/legal hold applies | Policy/legal review required |
| Social sign-in identifiers | Google, Apple and Huawei account references | While the method is linked | Remove on unlink or closure unless a hold applies | Privacy review required |
| Wishlists, alerts and app notification subscriptions | Saved items, alert choices, device subscription | While active; period not yet set | Remove on opt-out, unsubscribe or closure | Privacy review required |
| Gift recipient details | Recipient name, address, phone, gift message | Use only to fulfil the gift; do not reuse for marketing | Remove from operational view after fulfilment/return window unless part of retained transaction record | Legal review required |
| Support attachments | Customer photos, screenshots, documents | Keep only as long as needed for case resolution and applicable grievance/legal retention | Delete or restrict after closure unless evidence must be retained | Legal review required |
| Application/diagnostic logs | Request IDs, errors, performance and security events | Minimise personal data; use a documented operational/security retention period | Delete or aggregate after period; incident hold overrides | Technical/security approval required |
| Analytics | Aggregated sales, conversion, product performance | Prefer genuinely anonymised aggregates; raw identifiable events only for approved limited purpose | Anonymise or delete raw events under approved schedule | Privacy review required |
| Backups | Database exports, object copies, configuration | Initial architecture target: daily backups, 30-day retention; legal archives must be separate where longer retention is required | Expire on schedule; ensure restored backups reapply deletion/hold state | Provider capability verification required |
| Incident evidence | Logs, forensic images, provider tickets, decision timeline | Retain through investigation, legal/regulatory response, claims and approved post-incident period | No deletion until incident owner/legal adviser releases hold | Case-specific legal review |

## 3. Deletion and anonymisation workflow

1. Identify record category, owner, purpose and retention rule.
2. Check for open order, payment, refund, complaint, warranty, recall, tax/customs audit, investigation or legal hold.
3. Separate records that must remain from optional profile, marketing, attachment or analytics data.
4. Obtain approval from the authorised data/business owner.
5. Delete or irreversibly anonymise the eligible data across primary systems, search indexes, object storage and approved processors.
6. Record what was deleted, anonymised or retained, the reason, approver and date.
7. Propagate deletion/hold state to backup restoration procedures and provider copies according to contract and technical capability.
8. Communicate the outcome to the requester where applicable.

Never erase an invoice, posted financial record, order snapshot or audit event merely to satisfy a profile-deletion request. Restrict access and retain only the legally required evidence.

## 4. Legal holds

A legal hold suspends routine deletion for relevant records when there is a complaint, dispute, chargeback, product injury, recall, regulator inquiry, tax/customs audit, suspected fraud, security incident or litigation.

A hold record must identify:
- Case/incident reference.
- Record categories and systems in scope.
- Issuing authority/person and legal basis.
- Date applied and review date.
- Permitted access.
- Conditions for release and final disposal.

Only an authorised human with legal/business authority may apply or release a formal legal hold. Technical automation must not silently override it.

## 5. Open retention decisions

- Confirm the five-year Directive period's start event and whether any related tax/customs rules require longer.
- Confirm the scope of “consumer grievances” versus ordinary support contacts.
- Confirm retention of invoices, accounting ledgers, supplier/import documents, employment records and payment evidence.
- Confirm customer account deactivation/deletion rights and lawful exceptions under the Privacy Act and E-Commerce Act.
- Set a justified retention period for authentication/security logs, marketing consent evidence and operational telemetry.
- Confirm backup deletion propagation, R2 object versioning and restore-time deletion replay.
- Approve the final schedule with a Nepal lawyer and accountant before launch.

No automatic deletion job may be implemented until this schedule is legally reviewed and approved.
