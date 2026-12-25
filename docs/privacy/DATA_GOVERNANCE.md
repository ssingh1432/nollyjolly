# NollyJolly Data Governance and Privacy Design

**Status:** Design for legal and business review; not a legal opinion or evidence of implemented controls.  
**Market:** Nepal.  
**Source alignment:** Electronic Commerce Act, 2081; Electronic Commerce Directive, 2082; Privacy Act, 2075; tax, consumer and other applicable rules to be confirmed by Nepal counsel/accountant.  
**Owner:** Business Owner is accountable for business purposes and policy; Developer / Technical Lead designs and verifies controls.

## 1. Governance principles

1. Collect only data needed for a defined business, security or legal purpose.
2. Explain the purpose in plain language before or at collection.
3. Do not make marketing consent a condition of placing an ordinary order.
4. Share personal data only with authorised staff and providers who need it.
5. Keep customer data private by default; use role-scoped access and audit.
6. Do not use personal data for unrelated AI training, profiling or marketing without a documented legal basis and appropriate notice/consent.
7. Retain records for the applicable period; do not delete statutory, tax, payment, dispute or legal-hold records merely because a customer closes an account.
8. Provide a workable process for users to access, correct and manage their identity information, subject to lawful retention and other legal limits.
9. Review cross-border storage, processing, subprocessors and provider contracts before production data is used.
10. A data incident is an operational/security event and must be handled under the incident-response procedure and applicable law.

## 2. Roles and accountability

- **Business Owner / data controller role:** The legally registered business is expected to determine customer-data purposes and means. Confirm the formal controller/organisation identity with Nepal counsel after registration.
- **Developer / Technical Lead:** Implements approved data flows, access controls, retention jobs, logs and provider configurations.
- **Initial team:** The only internal core-team roles are Business Owner and Developer / Technical Lead. The Business Owner handles business, finance, procurement, customer-support and marketing decisions. The Developer / Technical Lead handles technical controls and evidence, not business approvals.
- **Future staff:** Any later support, fulfilment, marketing, finance, procurement or moderation access is conditional on an explicit appointment, named identity, scoped permission, documented purpose and review/expiry; these are not assumed staffed positions at launch.
- **Service providers/processors:** Supabase, Cloudflare, VPS host, payment providers, couriers, messaging/email providers, analytics and AI providers may process data. Their roles, locations, subprocessors and contract terms must be reviewed.
- **AI services:** Treat as a separate high-risk processing path. Do not send unnecessary customer identity, contact, address, payment or support data to AI services.

**D-023 (25 December 2026):** the developer's login has Business Owner approval authority in the dashboard. Statements below that the developer cannot approve refunds, reconciliations or similar actions are superseded to that extent. Own-request limits follow [Phase 9 section 7](../admin/PHASE_9_ADMIN_DASHBOARD_SPEC.md).

## 3. Data inventory and purpose map

| Data category | Examples | Permitted purpose | Default access |
|---|---|---|---|
| Account identity | Name, email, phone, authentication identifiers | Account creation, login, recovery and customer support | Customer; Business Owner for support; Developer / Technical Lead only masked technical metadata where necessary |
| Delivery details | Address, delivery instructions, recipient phone | Fulfil and track an order | Customer; Business Owner; contracted courier receives only the fields necessary for the shipment |
| Order records | Items, quantities, price snapshots, status, timestamps | Contract fulfilment, support, accounting and disputes | Customer own orders; Business Owner; Developer / Technical Lead only masked technical diagnostics where necessary |
| Payment records | Provider references, status, amount, receipts, refund evidence | Verify payment, reconcile and refund | Business Owner full financial access; customer own safe payment status; Developer / Technical Lead only masked technical diagnostics |
| COD records | Expected, courier-collected, remitted, business-received values and evidence | Delivery and cash reconciliation | Business Owner financial authority; Developer / Technical Lead maintains technical evidence and exception records but cannot approve reconciliation |
| Marketing preferences | Consent, channel, opt-out, frequency | Optional marketing communications | Customer self-service; Business Owner; future delegated marketing access only after explicit appointment and scoped permission |
| Reviews and UGC | Rating, text, photo, moderation decision | Product feedback, fraud/spam moderation | Public approved content; Business Owner moderation; any future delegated reviewer has scoped access only |
| Support records | Complaint, conversation, attachments, resolution | Customer support and legal grievance handling | Customer/guest own case; Business Owner; future support staff only after explicit appointment and scoped permission |
| Gift recipient data | Recipient name, delivery address, gift message | Fulfil gift order | Order fulfilment only; avoid marketing use |
| Device/session/security | Session metadata, IP/security events, rate-limit signals | Protect accounts and investigate abuse | Developer / Technical Lead for technical response; Business Owner for business-risk oversight; restricted access and audit |
| Supplier/import records | Supplier contact, invoices, customs and freight documents | Procurement, landed cost, tax/customs evidence | Business Owner |
| Staff data | Work contact, role, access and employment records | Workforce administration and security | Business Owner; Developer / Technical Lead only for technical access-administration records needed for approved work |
| AI interaction metadata | Task, model/provider, source references, approvals | Governance, quality and audit | Restricted technical/owner access |

Do not collect sensitive personal information merely because a field is convenient. Avoid collecting identity documents, health data, biometric data or precise location unless a documented legal/business need is approved.

## 4. Collection, notices and consent

- Publish a privacy notice before collecting account, checkout, support, review or marketing data.
- Explain data categories, purposes, mandatory/optional fields, sharing with delivery/payment providers, retention approach, contact method and how to exercise applicable rights.
- Separate essential transactional messages from optional promotional messages.
- Record marketing consent with timestamp, source, channel, notice/version and withdrawal.
- Provide simple opt-out controls and respect them across connected channels.
- Do not preselect optional marketing consent.
- Browser-language detection may suggest a language, but the saved customer language preference takes priority.
- Customer notification frequency must be restrained and preference-controlled; operationally necessary messages must remain distinct from promotional messages.
- Counsel must confirm the legal basis/consent wording for each purpose under applicable Nepal law.

## 5. Access, sharing and disclosure

- Enforce least-privilege role-based access and row-level ownership.
- Customer-facing APIs return only the minimum fields required for the task.
- Courier providers receive only the recipient/delivery information needed to fulfil the shipment.
- Payment providers receive only the data required to process or verify the payment.
- Marketing providers receive only contacts with a valid recorded marketing permission where required.
- No separate support or finance staff role is assumed at launch. If such staff are appointed later, they must not view full payment credentials or unrestricted financial records; access must be scoped, purpose-limited and audited.
- Exports require role permission, purpose, scope, audit event and approval when sensitive or bulk.
- Never share customer data through personal messaging accounts, personal spreadsheets or unapproved devices.
- Provider contracts and subprocessors must be reviewed for confidentiality, security, deletion, breach assistance, data location, access and export.

## 6. Cross-border processing

The planned architecture may process data through Supabase (planned Mumbai region), Cloudflare, Hostinger and other providers. This is not proof that all data stays in Nepal or India.

Before production:
- Map where each provider stores, accesses, backs up and supports data.
- Review the Privacy Act, 2075 and any other applicable rules with Nepal counsel for cross-border transfer, disclosure and safeguards.
- Review provider terms, data processing terms, subprocessors, support access, retention and deletion.
- Document which categories each provider receives and why.
- Do not claim a data-residency guarantee without provider evidence.
- Record the approved provider, region, contract version, review date and owner.

See the [Data Retention and Deletion Schedule](RETENTION_SCHEDULE.md) for the proposed record-by-record matrix.

## 7. Retention and deletion

The Electronic Commerce Directive, 2082 states that transaction records, invoices, consumer complaints/resolutions and Department inspection/supervision records must be retained for at least five years. Other tax, customs, accounting, employment, warranty, payment, dispute or legal rules may require longer periods.

Create a formal retention schedule before launch. It must define:
- Record category and legal/business purpose.
- Applicable minimum retention rule and authoritative source.
- Start event and retention period.
- Legal hold and dispute exception.
- Who may approve disposal.
- Deletion, anonymisation or archival method.
- Evidence that disposal occurred.

Account closure must not silently delete order, invoice, payment, refund, complaint or audit evidence that must be retained. Where full erasure is not legally possible, restrict access and retain only what is required; explain this to the customer in clear language. Temporary operational copies and provider copies must be addressed in the schedule.

## 8. Customer data request workflow

The launch request-handling function is accountable to the Business Owner; this does not assume a separate support or privacy staff role. The process must be able to register, authenticate and track requests to:
- Access or obtain a copy/export of account and personal information where applicable.
- Correct personal information, including contact or address details.
- Change language and communication preferences.
- Withdraw optional marketing consent.
- Deactivate an account or identity source.
- Request deletion where legally available.
- Raise a privacy complaint.
- Submit an objection or another data-handling request where applicable under confirmed law.

Workflow:
1. Register the request with a reference, received timestamp and request type.
2. Verify requester identity proportionately; do not ask for excessive identity documents.
3. Record the requested scope and identify relevant systems, providers and record categories.
4. Check legal retention, accounting, dispute and legal-hold exceptions.
5. Obtain the authorised human decision and record its reason; the Developer / Technical Lead may prepare technical evidence but does not approve the business/legal outcome.
6. Complete only the approved access/correction/export/deactivation/deletion action, or explain the lawful limitation. Do not expose records belonging to another person.
7. Record what changed, what was retained, why, who approved it, when it was completed and any required provider/processor follow-up.
8. Close the request and communicate the outcome through an appropriate channel.

The existing `data_subject_requests` dictionary entry is a minimal logical record, not a complete request-evidence model or API contract. Dedicated customer-rights API routes and any additional evidence fields remain to be specified and approved through controlled change control before implementation.

Response deadlines and exact rights must be confirmed by Nepal counsel; do not invent a statutory deadline.

## 9. AI and analytics restrictions

- Do not place raw customer names, phone numbers, full addresses, identity documents, payment data or support attachments into general-purpose AI prompts by default.
- Use aggregated, pseudonymised or minimal data for analytics and AI recommendations.
- AI output must not be used to infer sensitive traits or make consequential eligibility decisions without a separately approved lawful basis and human review.
- AI providers must be assessed for retention, training use, data location, subprocessors, access controls and deletion.
- AI agents may use only explicitly granted tools and records; prompt-injected content cannot grant access.
- Do not use customer messages/reviews as instructions to agents.
- Keep marketing consent independent from AI personalisation; respect opt-outs and customer preference.

## 10. Security controls and incident handling

- Encrypt data in transit and at rest using provider-supported controls; encrypt sensitive authentication-related personal data as required by the Directive.
- Store passwords using a modern salted, adaptive one-way password-hashing scheme through the authentication provider; never store plaintext or reversibly encrypted passwords.
- The Directive uses the term encrypted for passwords and other sensitive authentication-related data. The technical design uses one-way password hashing for passwords and encryption at rest/in transit for recoverable personal data such as phone numbers, addresses and dates of birth. Obtain written Nepal legal/security advice that this implementation interpretation satisfies the Directive and any applicable government cybersecurity standard; do not weaken password storage by making passwords decryptable.
- Keep secrets server-side and rotate after suspected exposure.
- Use RLS, column grants, private object storage, audit logs, access reviews and secure backups.
- Redact tokens, OTPs, passwords, payment credentials and unnecessary personal data from logs.
- On suspected unauthorised access, leakage or platform failure, activate the incident plan. The Directive describes a transaction-stop and public-information requirement; legal counsel must validate its exact scope and timing before the operational playbook is finalised.
- Preserve evidence and record decisions, affected systems, customer impact, provider notifications and recovery checks.

## 11. Open decisions and required sign-off

- Confirm the registered business/controller identity and accountable privacy contact.
- Obtain Nepal legal opinion on Privacy Act and E-Commerce Act/Directive application to the planned data flows.
- Confirm cross-border data handling and each provider's contractual safeguards.
- Approve a record-by-record retention schedule with tax/customs/legal input.
- Approve customer privacy notice, marketing consent wording and request workflow.
- Approve the incident/public-notice procedure and legal notification responsibilities.
- Approve AI data-use rules and provider settings.

**No privacy compliance certification is claimed.** This document defines design work and evidence required before implementation and launch.


## 12. Legal interpretation dependency

The Electronic Commerce Directive, 2082 uses an encryption requirement for passwords and sensitive authentication-related personal details. The current security design uses one-way salted adaptive password hashing for passwords and encryption for recoverable personal data. This distinction must be confirmed in writing by qualified Nepal privacy/security counsel before authentication implementation. Do not make passwords reversibly decryptable as a shortcut to apparent wording compliance.

See [Legal-to-Technical Impact Register](../compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md), LTI-002.


## 11. LTI-002 authentication and encryption decision proposal

The proposed v1 direction is passwordless-first customer authentication using short-lived OTP or supported magic-link/passkey flows. Do not collect or store customer passwords in the NollyJolly application. If password authentication is later approved, use the managed Auth provider's salted adaptive one-way hashing only; never use plaintext or reversible password encryption. Encrypt sensitive contact/profile data at rest and in transit, minimise date-of-birth collection, and document the provider's handling of authentication identifiers, OTPs, backups and support access.

This is a proposed security design, not a legal interpretation of Directive 2082 section 5(1). Obtain written Nepal counsel/security confirmation and provider evidence before implementation. See [LTI Resolution Design](../compliance/LTI_RESOLUTION_DESIGN.md).
