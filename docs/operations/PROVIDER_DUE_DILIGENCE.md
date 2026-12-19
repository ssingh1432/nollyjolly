# External Provider Due Diligence and Exit Checklist

**Status:** Procurement and security design; no provider is selected, contracted or connected by this document.  
**Applies to:** VPS/hosting, Supabase, Cloudflare/R2, payment gateways, banks, couriers, messaging/email, analytics and AI services.

## 1. Approval rule

A provider is not approved merely because it is popular, licensed, appears in a directory or offers a free plan. Evaluate the exact legal entity, service, product, contract and data-processing path.

Before purchase or connection:
1. Identify the legal contracting entity and service.
2. Verify current licence/approval where regulated.
3. Confirm NollyJolly's eligibility and supported country/merchant category.
4. Review contract, service terms, data processing, subprocessors and exit provisions.
5. Review security, availability, support, incident and recovery evidence.
6. Calculate setup, usage, overage, renewal, tax, foreign exchange and exit costs.
7. Obtain Business Owner approval for cost, data sharing and material risk.
8. Record the reviewer, evidence date and next review date.

## 2. Common due diligence

| Area | Questions and evidence |
|---|---|
| Legal identity | Full legal entity, registration, address, governing law, contracting entity |
| Regulatory status | Current licence/approval, scope, status and official regulator evidence where relevant |
| Service scope | Exact product, region, features, limits, exclusions and availability |
| Customer eligibility | Nepal merchant/account eligibility, onboarding requirements, permitted business category |
| Data protection | Data categories, processing purpose, location, cross-border transfer, subprocessors, retention, deletion, support access and DPA |
| Security | MFA, RBAC, encryption, vulnerability disclosure, audit logs, incident response, certifications/reports and access controls |
| Reliability | SLA, maintenance, service status, support hours, escalation, incident communications and service credits |
| Recovery | Backup frequency, retention, restore process, RPO/RTO evidence, export, portability and recovery access |
| Integration | API docs/versioning, webhook signing, idempotency, rate limits, sandbox, error handling and deprecation notice |
| Financial | Setup, monthly/annual, renewal, per-transaction, egress, storage, support, overage, tax and currency |
| Ownership | Business-owned account, billing contact, domain/repository/data ownership and recovery contacts |
| Exit | Data export, format, timeline, fees, deletion certificate, key rotation, migration support and contract termination |

## 3. Provider-specific checks

### Payment gateway / wallet / bank
- Verify the exact provider/legal entity against the current Nepal Rastra Bank licensed PSO/PSP register and confirm the Directive's approved-gateway requirement with NRB/provider.
- A provider's licence as a PSO/PSP is not by itself proof that a specific gateway product, merchant integration, business category or NollyJolly account is approved.
- Obtain written merchant eligibility, settlement account requirements, fees, taxes, chargeback/refund rules, settlement timing, limits, dispute process and support escalation.
- Verify sandbox/production separation, signed callbacks, replay protection, idempotency, reconciliation exports and merchant account ownership.
- Never store raw card credentials. Never mark an order paid based only on a browser redirect.

### Courier and COD
- Obtain legal entity and service coverage, parcel custody/handover evidence, delivery proof, COD collection/remittance schedule, fees, cash limits, variance/dispute process, lost/damaged parcel liability and customer data-sharing terms.
- Verify whether courier collection evidence identifies amount, currency, order/shipment, collector, time and status.
- Define independent reconciliation to bank/cash receipt; tracking “delivered” is not proof of COD remittance.
- Ensure contract and operating procedures reflect that payment to a delivery provider may be deemed payment to the business under E-Commerce Act section 8(1), subject to legal review of exact workflow.

### Hosting, database and object storage
- Confirm region, data location, backups, PITR, restore, object versioning, access logs, DPA, subprocessors, support access, incident notification and export.
- Confirm resource limits, egress, overage, renewal and service termination/export windows.
- Verify that production and non-production are isolated and that customer/private evidence is not public by default.
- Do not assume that a backup advertised by a provider is independent or recoverable until a restore test succeeds.

### Messaging, email and AI
- Confirm sender identity, local delivery, consent/opt-out support, templates, rate limits, data retention, subprocessors, regional processing and costs.
- AI provider review must include retention, training use, data location, model logging, tools/function access, human approval, deletion, incident reporting and no-use controls for sensitive data.
- Do not send unnecessary customer personal, financial, identity or support data to these providers.

## 4. Provider comparison record

| Field | Required entry |
|---|---|
| Provider legal entity / product | Exact name |
| Service category | Payment / courier / hosting / database / storage / messaging / AI |
| Regulator/licence evidence | Official source and checked date |
| Merchant eligibility | Written confirmation |
| Data location / subprocessors | Contract and region |
| Security / recovery evidence | Documents and test results |
| Pricing | Setup, recurring, transaction, overage, renewal and exit |
| Contract owner | Business Owner |
| Technical owner | Developer / Developer / Technical Lead |
| Decision | Approved / conditional / rejected |
| Conditions and risk owner | Explicit list |
| Review date | Scheduled date |

## 5. Exit and provider-failure controls

- Keep accounts, domains, source repositories, data exports and recovery channels under business-controlled identities.
- Maintain a current data export and provider dependency inventory where lawful and technically practical.
- Keep application logic portable and document provider-specific interfaces.
- Before termination, export required business records, verify integrity, rotate/revoke credentials, update DNS/integrations, obtain deletion confirmation where applicable and reconcile outstanding transactions.
- Do not terminate a payment, courier, storage or hosting service while open orders, refunds, chargebacks, COD or legal holds depend on it.
- A provider outage must invoke the relevant degraded-operation and incident runbook; never invent a substitute payment or delivery confirmation.

## 6. Approval and review cadence

- Initial due diligence before any provider account or production data connection.
- Review at renewal, material contract/API/region/subprocessor change, security incident or regulator notice.
- Recheck regulated provider licence/approval immediately before onboarding and periodically while active.
- Record Business Owner approval for material spend, cross-border processing, customer-data sharing and provider substitution.


## 7. Nepal regulatory source checked

The Nepal Rastra Bank Payment Systems Department publishes the current licensed PSO/PSP register and payment-system directives at [nrb.org.np/departments/psd](https://www.nrb.org.np/departments/psd/). The latest list located during this documentation review was dated 16 July 2026. Recheck the live register and obtain written confirmation of the exact approved gateway product and merchant eligibility immediately before onboarding. A licence listing alone does not prove the specific NollyJolly integration is authorised.
