# NollyJolly — Phase 4 Authentication & Accounts Preparation

**Status:** Preparation specification only; Phase 4 implementation has not started.  
**Date:** 24 December 2026  
**Authority:** This document organises existing approved direction and open gates. It does not approve an authentication method, resolve LTI-002, amend Phase 3, or authorise implementation.

## 1. Objective and boundary

Prepare the Phase 4 scope, evidence checklist and acceptance criteria so that the authentication design can be completed efficiently once the required legal/security and provider evidence is available.

Permitted now:
- requirements clarification and documentation;
- mapping existing account, identity, privacy, threat and access-control requirements;
- preparing questions for Nepal privacy/cybersecurity counsel and Supabase;
- identifying design decisions and evidence required before implementation.

Not authorised:
- choosing passwordless, password-based, passkey or social sign-in as the final customer method;
- adding password fields, authentication flows, database objects, API implementations or provider configuration;
- creating or changing Supabase projects, keys, policies, callbacks, templates or production accounts;
- implementing login, recovery, sessions, MFA, staff roles or account linking;
- running authentication tests against a live or production system.

Phase 4 implementation requires a separate explicit written Business Owner approval after its applicable gates are satisfied.

## 2. Existing approved direction and constraints

1. Supabase Auth is the approved provider direction only; it is not evidence that a specific authentication flow, plan, region, configuration or legal interpretation is approved.
2. One Supabase Auth user maps to one application profile. A profile may have a staff membership and/or a customer profile.
3. Guest checkout does not require a registered Auth user. Guest order access must remain narrowly bound to the relevant order and verified capability.
4. A later account-to-guest-order link requires proof of control of the relevant verified contact channel and an audited linking event. A matching unverified email or phone is insufficient.
5. Customer email/phone identity changes use a verified Auth workflow; they are not ordinary profile edits.
6. Application authorization remains separate from authentication. Every protected action requires server-side authorization and current permission checks.
7. Staff permissions are explicit and scoped. Privileged staff and sensitive actions require MFA/step-up authentication where supported; the exact supported method and plan capability must be verified.
8. Session revocation, staff offboarding and credential/token revocation must take effect promptly.
9. Passwordless-first is a proposal only. No customer password field or password-storage method is approved.

Canonical references:
- `docs/database/DOMAIN_MODEL.md`
- `docs/database/ACCESS_CONTROL_RLS.md`
- `docs/security/THREAT_MODEL.md`
- `docs/privacy/DATA_GOVERNANCE.md`
- `docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md` (LTI-002)
- `docs/compliance/LTI_RESOLUTION_DESIGN.md` (LTI-002 proposal and professional question)
- `PROJECT_MASTER_PROMPT.md` (approved provider direction and roadmap)

## 3. Phase 4 design workstreams

### 3.1 Customer identity and sign-in

Document and decide only after LTI-002 disposition:
- supported sign-in identifiers and verification requirements;
- whether the approved method is OTP, magic link, passkey, password, social sign-in or a limited combination;
- whether email and phone are both supported at launch and which is primary for recovery;
- single-use challenge semantics, expiry, attempt limits, resend throttling and replay protection;
- account enumeration resistance and safe error messages;
- abuse controls, bot/rate/cost limits and degraded operation when a messaging provider is unavailable.

No method is selected by this preparation document.

### 3.2 Account lifecycle and recovery

Specify:
- registration and identity verification;
- duplicate identity and account collision handling;
- contact change and re-verification;
- lost-device, inaccessible-email/phone and recovery paths;
- session listing, revocation and suspicious-session handling;
- account suspension, closure, deletion/anonymisation and legal-retention exceptions;
- safe customer support verification without revealing credentials or bypassing identity proof.

Recovery must not be weaker than the primary authentication path. Support staff must not be able to read or set a customer's secret.

### 3.3 Guest checkout and account linking

Retain guest checkout without creating fake Auth users. Define:
- high-entropy, scoped, expiring guest-order access capability;
- rate-limited lookup and non-enumerating responses;
- order-only access (no general account access);
- capability rotation/revocation and safe delivery of the access link/code;
- audited linking to a registered account only after verified control of the relevant contact channel;
- prevention of cross-customer order access and replay.

### 3.4 Staff identity, roles and privileged access

Define:
- individual named staff identities; no shared staff accounts;
- explicit staff membership and role assignment;
- least privilege and action/record/location scope;
- default deny and server-side permission evaluation;
- MFA/step-up for privileged, financial, security and sensitive account actions;
- joiner/mover/leaver, temporary delegation, emergency revocation and periodic access review;
- separation of duties where staffing permits and documented compensating review where it does not;
- immutable audit evidence for grants, changes, approvals, revocation and privileged actions.

No job title alone grants permission. Authentication does not itself grant business authority.

### 3.5 Sessions and application security

Specify and verify:
- secure, HttpOnly, SameSite cookie/session strategy appropriate to the chosen architecture;
- CSRF protection and origin checks where applicable;
- token lifetime, refresh rotation, revocation and concurrent-session policy;
- session fixation and replay protections;
- secure redirect/callback allow-lists;
- secrets handling, key rotation and redaction from logs;
- server-side authentication and authorization on every protected operation;
- safe failure behaviour during Auth/provider outage.

Exact settings must be supported by current provider documentation and the selected hosting/runtime design; do not invent values before threat and usability review.

### 3.6 Privacy and provider processing

Map each authentication data category and processing purpose:
- email and phone identifiers;
- OTP/challenge metadata (never log raw OTPs);
- session/device/security metadata and IP/security events;
- recovery and account-linking evidence;
- staff identity and access audit events.

Apply minimisation, purpose limitation, access control, retention, deletion/legal hold and incident controls. Confirm data location, cross-border transfers, subprocessors, backups, support access and export/deletion paths.

## 4. LTI-002 — mandatory legal/security gate

LTI-002 remains open. The current design proposal is passwordless-first, but it is not an approved decision.

Before final authentication design approval or authentication implementation, obtain and record:

### Nepal privacy/cybersecurity counsel
1. Does a system that does not collect or store customer passwords satisfy Directive 2082, chapter 4, section 5(1)'s password requirement?
2. If passwords are ever used, does salted adaptive one-way hashing satisfy the wording and applicable security standard? Do not propose reversible password encryption as a compliance shortcut.
3. What encryption controls are required for phone/mobile, email identifiers, addresses, date of birth (if any), OTP/challenge data, session/recovery data and other authentication-sensitive personal information?
4. What requirements apply to cross-border processing, data location, retention, breach handling, data-subject rights and provider/subprocessor access?
5. Are any additional Nepal government cybersecurity standards, registrations, notices or contractual clauses applicable?

The written response must identify the adviser's name/capacity, date, factual assumptions, provisions considered, conclusion, limitations and required controls. AI-generated research or an informal verbal assurance is not legal advice.

### Supabase / selected Auth provider
Obtain current written or official provider evidence for:
- supported sign-in methods and country/merchant availability;
- OTP/magic-link/passkey/password handling, challenge storage and expiry;
- password hashing method if password authentication remains an option;
- encryption at rest and in transit for identifiers, profile data, challenge metadata, backups and logs;
- project region, data residency, cross-border processing and subprocessors;
- provider/support staff access, audit logs and incident notification;
- backup, retention, export, deletion and recovery;
- MFA/step-up support, session controls, revocation and plan limitations;
- rate limits, quotas, messaging dependencies, abuse controls and actual costs;
- applicable terms, DPA, security documentation and contractual commitments.

A product page or generic claim is not sufficient evidence for a specific project region, plan, data path or contractual commitment.

### Business Owner disposition
After legal and provider evidence is reviewed, record an explicit decision selecting the customer authentication method and accepting any residual risk. Update the LTI register, privacy design, domain model, API contracts, access-control design, threat model and test traceability together where required. No silent change to the approved Phase 3 baseline.

## 5. Deliverables before Phase 4 implementation

- approved customer authentication method and identity lifecycle;
- approved account/profile/guest-order linking behaviour;
- staff identity, role, permission and offboarding design;
- recovery and session-security design;
- verified provider capability, plan, region, data-processing and security evidence;
- written LTI-002 legal/security disposition and recorded owner decision;
- updated privacy/data-flow and threat-model records;
- API and data contracts, including errors, rate limits and audit events;
- traceable security/privacy acceptance cases and test environment plan;
- cost and operational support plan;
- explicit Phase 4 implementation approval with scope, exclusions and acceptance criteria.

## 6. Acceptance criteria for the preparation phase

Preparation is complete when:
1. all existing identity, guest, staff, session, privacy and threat requirements have been cross-mapped to canonical documents;
2. every unresolved decision has an owner, required evidence and next action;
3. LTI-002 counsel questions and provider evidence requests are ready;
4. no proposal is mislabelled as approved;
5. no unrelated LTI-001/LTI-004 COD/tax or LTI-005 import gate is treated as a Phase 4 login prerequisite;
6. the Business Owner has reviewed the completed Phase 4 design proposal and separately approved implementation.

## 7. Dependencies that do not block Phase 4 login preparation

LTI-001/LTI-004 COD and invoice/tax advice remain open for their affected payment and fiscal workflows. LTI-005 supplier/import/title/customs evidence remains open for procurement and launch. These items must stay tracked, but they are not prerequisites for preparing customer/staff authentication requirements or resolving LTI-002.

F-12 and F-20 remain open under their existing evidence and approval rules. Their open status must not be hidden or closed by this Phase 4 preparation document.

## 8. Current disposition

- Phase 4 preparation: documented in this file; implementation not started.
- Supabase Auth: provider direction approved; exact product configuration and terms unverified.
- Passwordless-first: proposal only; not selected.
- LTI-002: open; written legal/security advice and provider evidence required.
- Authentication implementation: not authorised.
- Phase 4 start/implementation approval: not granted by this document.
