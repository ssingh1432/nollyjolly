# Stage 5 — Security, Legal, Operations, Deployment and Testing Reconciliation Log

**Status:** In progress — documentation-only working draft; Business Owner review and approval have not yet been requested.  
**Working branch:** `docs/stage-5-security-legal-operations`  
**Base:** `main` after Stage 4 PR #5 merge, commit `29ee64bf80f81e96b67360bd8cfc9e596456feba`.  
**Current boundary:** No application code, SQL migrations, database objects, live integrations, provider accounts, infrastructure, DNS or deployments have been created or changed.

## 1. Stage 4 completion baseline

- Phase 3 database/backend design was explicitly approved by the Business Owner on 18 December 2026.
- Replacement PR #5 was merged to `main`; merge commit `29ee64bf80f81e96b67360bd8cfc9e596456feba`.
- GitHub verification confirmed `main` points to that merge commit.
- The 93-table schema/data dictionary, RLS assignments, API/workflow contracts and traceability DB-001 through DB-230 are approved design specifications.
- Negative security tests, API contract tests, provider onboarding and actual implementation remain future gates.
- Historical PR #4 remains open and conflicted; it was not merged.

## 2. Stage 5 scope

Stage 5 consolidates and prepares:
1. Security architecture and threat model.
2. Privacy and data governance.
3. Nepal legal and regulatory validation.
4. Daily operations and exception handling.
5. Incident response and business continuity.
6. Backup, restore and disaster recovery.
7. Deployment and release controls.
8. Test strategy, accessibility and performance.
9. Release readiness and launch approval.

## 3. Documents updated or created on this branch

| Document | Work completed in this pass |
|---|---|
| `SECURITY.md` | Updated navigation to threat model and privacy design |
| `docs/security/THREAT_MODEL.md` | Assets, trust boundaries, threats, controls, AI-agent risks and verification requirements |
| `docs/privacy/DATA_GOVERNANCE.md` | Data inventory, purpose, access, provider sharing, cross-border review, consent, rights, retention and AI restrictions |
| `docs/privacy/RETENTION_SCHEDULE.md` | Record-by-record retention, legal holds, deletion/anonymisation and open legal decisions |
| `docs/compliance/NEPAL_CHECKLIST.md` | Expanded E-Commerce Act/Directive requirements, legal source register, importer chain and launch evidence checklist |
| `docs/operations/RUNBOOK.md` | Daily, weekly and monthly operations, order exceptions, COD, grievances and rehearsal |
| `docs/operations/INCIDENT_RESPONSE.md` | Severity, escalation, containment, incident playbooks and recovery/resumption criteria |
| `docs/operations/BACKUP_RESTORE.md` | Recovery objectives, backup scope, restore procedure and validation |
| `DEPLOYMENT.md` | Deployment security preflight, release and migration controls; no infrastructure selected/provisioned |
| `docs/testing/TEST_STRATEGY.md` | Unit, database, integration, API, E2E, security, accessibility, performance and compatibility test plan |
| `docs/operations/RELEASE_READINESS.md` | Legal/business, security, operations, quality and go/no-go checklist |
| `PROJECT_MASTER_PLAN.md` | Stage 4 marked complete; Stage 5 marked in progress |
| `PROJECT_MASTER_PROMPT.md` | Current state updated to approved Phase 3 and Stage 5 documentation-only |
| `README.md` | Current project status and canonical Stage 5 document links |
| `docs/database/DATABASE_BACKEND_DESIGN.md` | Phase 3 design status updated to approved |
| `docs/database/TRACEABILITY_MATRIX.md` | DB-007/DB-008 approval and Phase 3 sign-off recorded |
| `docs/database/STAGE_4_RECONCILIATION_LOG.md` | Stage 4 approval/merge recorded; obsolete pending approval wording corrected |

## 4. Legal source review

Primary official sources checked on 18 December 2026:
- Nepal Law Commission, Electronic Commerce Act, 2081: https://giwmscdnone.gov.np/media/files/E-Commerce%20Act%2C%202081_yr7k9o5.pdf
- Government of Nepal, Electronic Commerce Directive, 2082: https://giwmscdnone.gov.np/media/pdf_upload/ecommerce-directives_8errkt4.pdf
- Nepal Law Commission, Consumer Protection Act, 2075: https://lawcommission.gov.np/content/12167/
- Nepal Law Commission, Privacy Act, 2075: https://lawcommission.gov.np/content/12261/the-privacy-act-2075/
- Nepal Law Commission, Electronic Transactions Act, 2063: https://lawcommission.gov.np/content/13397/electronic--electronic--traded-international-act--2063/

The official E-Commerce Act text was reviewed for:
- Registration/authorisation and electronic platform listing (sections 3–5).
- Platform and product disclosures, including business identity, price/tax, delivery, origin, warranty and return details (sections 4 and 6).
- Contract terms, payment/invoice and delivery (sections 7–9).
- Non-conforming goods and return/refund treatment (section 10).
- Personal-information confidentiality (section 12).
- Product-specific licensing (section 13).
- List-based business obligations and authenticity/returns/delivery duties (section 15).
- Business responsibility for delivery despite using a delivery provider (section 18).
- Online grievance handling and the 15-day business response/decision requirement (section 33).

The official Directive was reviewed for:
- Mandatory Department portal listing and supporting documents.
- Domain ownership/hosting evidence, privacy policy and return policy.
- Cybersecurity testing evidence if a relevant government standard has been issued.
- Encryption/security expectations for personal information.
- Transaction suspension and public information in specified security/platform incident situations.
- NRB-approved digital payment gateway requirement.
- Electronic invoice for cash payment and seven-day refund provision for the specified Act section 10(4) case.
- At least five-year retention for transaction, invoice, grievance and inspection/supervision records.

This is issue-spotting, not a legal opinion. A Nepal-based lawyer/accountant must verify current amendments, implementation notices, tax/payment requirements, exact interpretation and applicability to NollyJolly's legal form and operations.

## 5. Key design consequences identified

- Department e-commerce listing is a pre-trading launch gate, not a post-launch task.
- Business identity, listing number, customer-service and grievance contacts must be publicly accessible.
- Product pages need structured fields for origin, producer, tax-inclusive price, delivery charges, warranty, returnability, cancellation and safety information.
- Grievance intake and response tracking must support the Act's 15-day requirement.
- Cash/COD invoice handling and payment receipts require accountant-approved design.
- The importer-of-record, title transfer, invoice and customs chain must be verified before stock is treated as NollyJolly-owned.
- Privacy and security incident handling must account for the Directive's transaction suspension/public-information wording, with exact interpretation confirmed by counsel.
- Five-year minimum record-retention requirements must be reflected in the eventual retention schedule; longer statutory periods and legal holds may apply.
- The planned Supabase Mumbai region, Cloudflare, Hostinger and other providers require cross-border processing and contractual review; no data-residency claim is made.
- Caddy/Nginx, VPS plan purchase, Supabase plan/PITR and R2 backup/versioning remain unselected/unverified operational dependencies.

## 6. Open Stage 5 work

- Obtain legal/accounting review and final approval of the proposed record-by-record retention schedule and legal-hold matrix.
- Obtain written Nepal legal advice on business registration, e-commerce listing, consumer returns/warranties, privacy, incident suspension/public notice and cross-border processing.
- Obtain accountant advice on PAN/VAT, invoice/e-invoice authorisation, COD, refunds, tax treatment and statutory retention.
- Verify customs/importer-of-record/title transfer and product-specific permits.
- Verify current NRB-approved payment gateway and merchant eligibility; no provider is selected or connected.
- Verify courier contracts, COD evidence and liability allocation.
- Verify current Supabase, R2, Cloudflare, Hostinger and GitHub/Codespaces capabilities, prices, regions, backup and recovery terms before any purchase/configuration.
- Reconcile incident-response transaction-stop and public-notice language with counsel.
- Review security controls and acceptance tests against current Supabase/provider documentation before implementation.
- Run a full Stage 5 cross-document consistency and link audit.
- Present the completed Stage 5 pack for Business Owner review and explicit approval.

## 7. Verification and approval boundary

- [x] Stage 4 approval and PR #5 merge verified.
- [x] Project status updated from Phase 3 in progress to Phase 3 approved.
- [x] Stage 5 working branch created from current `main`.
- [x] Stage 5 security, privacy, legal, operations, deployment, testing and release-readiness documents drafted.
- [ ] Retention schedule and remaining legal/provider verification work completed.
- [ ] Full Stage 5 consistency audit passed.
- [ ] Business Owner reviews and explicitly approves Stage 5.

**Stage 5 is not complete or approved.** This branch is a documentation working draft only. Do not merge it or begin implementation until the Stage 5 pack is complete, reviewed and explicitly approved.

## 8. Absolute implementation boundary

No application coding, SQL, migration generation/application, Supabase project creation, database object creation, R2 bucket creation, payment/courier/messaging integration, infrastructure purchase, DNS change or deployment may begin until all documentation stages and the final cross-document audit are complete and explicitly approved by the Business Owner.
