# Stage 5 — Security, Legal, Operations, Deployment and Testing Reconciliation Log

**Status:** Stage 5 documentation pack reviewed and approved by the Business Owner; PR #7 merged to `main` on 18 December 2026. External legal, accounting and provider evidence gates remain open and are not represented as approved.  
**Historical working branch:** `docs/stage-5-completion` (merged). **Current follow-up:** `docs/stage-6-final-audit`.  
**Stage 4 baseline:** PR #5 merge commit `29ee64bf80f81e96b67360bd8cfc9e596456feba`. **Stage 5 initial baseline:** PR #6 merge commit `edd322697d7c5e81779b92c48b781b955008f507`. **Stage 5 completion:** PR #7 merge commit `c09c7e5d1505c3926002b960ca4232177f622d15`.  
**Current boundary:** No application code, SQL migrations, database objects, live integrations, provider accounts, infrastructure, DNS or deployments have been created or changed.

## 1. Stage 4 completion baseline

- Phase 3 database/backend design was explicitly approved by the Business Owner on 18 December 2026.
- Replacement PR #5 was merged to `main`; merge commit `29ee64bf80f81e96b67360bd8cfc9e596456feba`.
- Initial Stage 5 PR #6 was merged to `main` on 18 December 2026; 18 files changed, merge commit `edd322697d7c5e81779b92c48b781b955008f507`.
- Follow-up branch `docs/stage-5-completion` was created from the PR #6 merged `main` baseline and completed through PR #7; it contained documentation-only changes.
- PR #7 was reviewed and merged by the Business Owner on 18 December 2026; merge commit `c09c7e5d1505c3926002b960ca4232177f622d15` is the verified `main` head.
- GitHub verification confirmed `main` points to that merge commit.
- The 93-table schema/data dictionary, RLS assignments, API/workflow contracts and traceability DB-001 through DB-230 are approved design specifications.
- Negative security tests, API contract tests, provider onboarding and actual implementation remain future gates.
- Historical PR #4 is closed and was not merged; PR #5 is the approved replacement.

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
| `PROJECT_MASTER_PLAN.md` | Stage 4 and Stage 5 marked complete; Stage 6 final audit marked in progress |
| `PROJECT_MASTER_PROMPT.md` | Current state updated to approved Phases 1–3, approved Stage 5 and Stage 6 documentation-only |
| `README.md` | Current project status and canonical Stage 5/Stage 6 document links |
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
- No exemption from grievance/complaint responsibility merely because goods were not manufactured, imported or directly made available by the business (section 20).
- Payment made to a delivery service provider on behalf of the business is deemed payment received by the business, and invoice/payment receipt must be provided immediately (section 8(1), 8(3)).
- Online grievance handling and the 15-day business response/decision requirement (section 33).
- Directive 2082 section 12(3) adds a separate 15-day period for the Department-level complaint described there; business and Department clocks must not be conflated.

The official Directive was reviewed in its Nepali-language source text, including its listing, data-security, payment, cash-invoice, refund, grievance and retention provisions. The official NRB Payment Systems Department page was also checked; its latest licensed PSO/PSP list located in this pass was dated 16 July 2026. A licence-list entry is not treated as proof that a specific gateway product or merchant account is approved.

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

## 6. External legal, accounting, provider and implementation gates

- Obtain legal/accounting review and final approval of the proposed record-by-record retention schedule and legal-hold matrix.
- Obtain written Nepal legal advice on business registration, e-commerce listing, consumer returns/warranties, privacy, incident suspension/public notice and cross-border processing.
- Obtain accountant advice on PAN/VAT, invoice/e-invoice authorisation, COD, refunds, tax treatment and statutory retention.
- Verify customs/importer-of-record/title transfer and product-specific permits.
- Verify current NRB-approved payment gateway and merchant eligibility; no provider is selected or connected.
- Verify courier contracts, COD evidence and liability allocation. LTI-001 records a material COD semantic conflict between statutory customer-payment discharge and the approved Phase 3 workflow's later bank-receipt state; resolve through counsel and controlled Phase 3 change approval before implementation.
- Verify current Supabase, R2, Cloudflare, Hostinger and GitHub/Codespaces capabilities, prices, regions, backup and recovery terms before any purchase/configuration.
- Reconcile incident-response transaction-stop and public-notice language with counsel.
- Review security controls and acceptance tests against current Supabase/provider documentation before implementation.
- Before affected implementation, obtain written disposition for LTI-001 through LTI-006 and approve any necessary controlled design amendments.
- Before onboarding, verify provider licence/approval, exact merchant eligibility, contract, pricing, data location and recovery terms.
- Before launch, obtain the legal, accounting, customs, product and premises evidence listed in the Nepal compliance checklist.
- Business Owner review and explicit Stage 5 approval were completed; PR #7 was merged. External professional/provider evidence gates remain open.

## 7. Cross-document audit and verification results

Latest GitHub comparison against `main`:
- Follow-up branch: `docs/stage-5-completion` (merged through PR #7).
- PR #7 changed 24 files; all were Markdown documentation files.
- PR #7 merge commit `c09c7e5d1505c3926002b960ca4232177f622d15` is the verified `main` head.
- No application source, SQL migration, workflow code, configuration secret, database object or infrastructure file is included.

Targeted consistency checks completed:
- [x] PR #6 merge commit and branch ancestry verified.
- [x] Master prompt, README and master plan were aligned before merge; post-merge status refresh is tracked in Stage 6.
- [x] Phase 3 subdocument status labels no longer incorrectly say Business Owner approval is pending.
- [x] Six legal-to-technical impacts are recorded; the COD payment-versus-remittance conflict is explicitly held for formal disposition.
- [x] E-Commerce Act courier-payment, seller-liability, invoice and grievance requirements are represented in legal, operational and test documentation.
- [x] Business-level and Department-level grievance timelines are distinguished.
- [x] Product SKU compliance, provider due diligence, responsibility assignment and retention schedule are linked from project navigation.
- [x] 28 unique internal link targets across project navigation, Stage 5 and Phase 3 design documents were fetched successfully.
- [x] No live provider, infrastructure, database or deployment action was performed.

The targeted Stage 5 consistency, traceability and link checks passed and the Business Owner approved the pack. PR #7 is merged. Stage 6 now refreshes repository status and performs the final cross-document audit. External legal/provider evidence remains a separate pre-implementation/pre-launch gate.

## 8. Verification and approval boundary

- [x] Stage 4 approval and PR #5 merge verified.
- [x] Project status updated from Phase 3 in progress to Phase 3 approved.
- [x] Stage 5 working branch created from current `main`.
- [x] Initial Stage 5 security, privacy, legal, operations, deployment, testing and release-readiness baseline drafted and merged through PR #6.
- [x] Follow-up responsibility, product compliance, provider due diligence and legal-to-technical impact registers drafted on `docs/stage-5-completion`.
- [x] Phase 3 subdocument status labels reconciled to the approved design baseline; implementation and provider verification remain separate gates.
- [x] COD statutory payment-vs-remittance issue identified and registered; no approved schema/workflow silently changed.
- [x] Proposed record-by-record retention schedule and legal-hold workflow documented; legal/accounting approval remains external.
- [x] Stage 5 cross-document consistency and targeted legal-impact audit passed.
- [x] 28 unique internal link targets across the main project, Stage 5 and Phase 3 documents fetched successfully.
- [x] 93 data-dictionary table names are present in the schema catalogue and all 93 have RLS/access assignments; no missing table names found.
- [x] All changes on the follow-up branch are Markdown documentation; no application code, SQL or configuration implementation files changed.
- [x] Business Owner reviewed and explicitly approved the Stage 5 documentation pack; PR #7 merged.
- [ ] LTI-001 through LTI-006 receive written disposition before affected implementation.
- [ ] External legal/accounting/provider/product evidence is obtained before the corresponding activity or launch.

**Stage 5 documentation was reviewed and approved by the Business Owner and merged through PR #7.** The merged pack is a documentation milestone only. It does not close external legal, accounting, customs, product-compliance or provider-verification gates. Do not begin implementation until Stage 6 cross-document audit is complete and the Business Owner explicitly approves the entire documentation programme; affected modules remain blocked by unresolved legal/technical items.

## 9. Absolute implementation boundary

No application coding, SQL, migration generation/application, Supabase project creation, database object creation, R2 bucket creation, payment/courier/messaging integration, infrastructure purchase, DNS change or deployment may begin until all documentation stages and the final cross-document audit are complete and explicitly approved by the Business Owner.


## 10. Important cross-stage issue requiring formal disposition

The Act's section 8(1) deems payment to the delivery service provider on behalf of the business to be payment received by the business. The approved Phase 3 workflow currently describes COD order payment as becoming `paid` only after independently verified business receipt. This could misstate the customer's payment status while the courier is holding funds. The issue is documented as LTI-001 in `docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md`. Do not implement the affected COD transition until counsel/accountant advise and the Business Owner approves any necessary coordinated amendment to the Phase 3 data dictionary, workflow, API and tests.

## 11. Documentation completion versus external launch gates

Stage 5 approval does not close external evidence gates. Legal opinions, business registration, Department listing, accountant decisions, provider contracts, product certificates and live provider verification must remain explicitly open until actually obtained. Their existence does not justify claiming legal/provider approval, and Stage 5 approval does not waive them.


## 11. Stage 5 merge confirmation

- [x] PR #7 reviewed and merged by the Business Owner on 18 December 2026.
- [x] Merge commit: `c09c7e5d1505c3926002b960ca4232177f622d15`.
- [x] GitHub confirms PR #7 is closed and merged; `main` points to the merge commit.
- [x] 24 Markdown documentation files changed; no application code or production system changes were included.
- [x] Stage 5 is complete as a documentation milestone; external legal, accounting, customs, product and provider evidence remains open.
