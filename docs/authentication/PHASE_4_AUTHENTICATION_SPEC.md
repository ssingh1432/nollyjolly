# NollyJolly: Phase 4 Authentication and Accounts Specification

**Status:** Phase 4 design specification with owner choices recorded. LTI-002 and provider checks remain open. Documentation only; no implementation is authorised.
**Date:** 24 December 2026; merge requested by the Business Owner on 25 December 2026
**Builds on:** D-005, DB-027, DB-028, `PHASE_4_AUTHENTICATION_PREPARATION.md`, API Contracts section 4, Access Control and RLS.

## 1. Owner choices recorded 24 December 2026

| Topic | Choice | Effect |
|---|---|---|
| Launch sign-in | Phone OTP, email, Google, Apple and Huawei ID | Apple and Huawei are owner additions beyond D-005; record them in the decision register |
| Delivery | Website and installable mobile app | Stages agreed (section 2A) |
| Customer passwords | None (preference) | Differs from DB-028, which lists email/password. DB-028 is unchanged until LTI-002 is resolved and the owners formally amend it |
| Customer session | Stays signed in until sign-out | See section 5 for safeguards |
| Admin second step | Authenticator app | Required for owners and any staff |
| Admin sessions | End after 12 hours, or 30 minutes idle | See section 5 |
| Customer second step | Optional | Supports DB-027 |

## 2. Scope

**In:** customer sign-up, sign-in, sign-out, recovery, session list and revocation, profile basics, guest order access, account linking, owner and staff sign-in.
**Out:** checkout and payment rules (Phases 6 and 7), marketplace sellers, providers not listed in section 1, passkeys.

## 2A. Device support

The store is delivered as a website and an installable app. Support must cover Android, iPhone/iPad, HarmonyOS/Huawei devices, Windows, macOS and Linux.

- Phone OTP and email sign-in must work on every supported device without Google, Apple or Huawei services.
- Google sign-in is optional and never the only way in.
- Shared links often open inside Facebook, TikTok, Messenger and similar apps. Google blocks its sign-in inside such embedded browsers. Detect this, offer phone or email first, and explain how to open the page in the device browser.
- Guest checkout must work inside these in-app browsers.
- Test sign-in on real Android, iPhone and HarmonyOS devices and inside the main social apps before launch.
- Sign in with Apple: requested. Needs a paid Apple Developer membership; the web secret must be renewed at least every six months.
- Huawei ID: requested. Not a built-in Supabase provider; test it as a custom OpenID Connect provider before committing.

**Installable app, stages agreed by the Business Owners on 24 December 2026** (follows the approved architecture: website and PWA first):
1. Launch: installable web app (PWA) for Android, iPhone, computers and Android-based HarmonyOS.
2. Later: store apps for Apple App Store, Google Play and Huawei AppGallery.
3. HarmonyOS NEXT does not run Android apps and reportedly cannot install PWAs. It needs its own native app; until then those users use the browser.

## 3. Screens

1. Sign in or create account: phone, email, Google, Apple or Huawei ID.
2. Enter code (phone) or open link / enter code (email).
3. My profile: name, language (English, Nepali, Hindi), contacts.
4. Security: active sessions, sign out one or all others, linked sign-in methods.
5. Guest order lookup.
6. Admin sign-in, then authenticator code; first-time authenticator enrolment.

## 4. User flows

**Sign in or register.** Customer enters a phone or email. A code is sent. The response is identical whether or not an account exists. A correct code signs in, creating one profile if none exists. Only information needed to sign in is collected (DB-029).

**Google, Apple, Huawei.** Sign-in returns to an allow-listed address only. An email match alone never merges accounts unless the provider confirms it as verified; otherwise the customer must prove control of the existing account.

**Link a method.** Signed-in customer reauthenticates, then verifies the new phone, email or provider identity. An identity already on another account is refused.

**Change phone or email.** Reauthenticate, verify the new contact, notify the old one.

**Recovery.** Use another verified method. If none is available, a documented owner-handled process applies. Staff can never read or set a secret, or bypass verification.

**Guest access.** Checkout needs no account. A single-order, expiring, hashed token is sent to the verified contact. Linking the order to an account requires proof of control of that contact and is audited.

**Admin.** Named individual accounts only. Sign-in, then authenticator code. Signing in grants no permission by itself.

## 5. Rules

**Because customers stay signed in:**
- Reauthenticate before changing contacts, linked methods or other sensitive details.
- Show all sessions and allow remote sign-out.
- Alert the customer about new sign-ins and contact changes.
- Revocation must be enforced on the server.
- Nepal phone numbers may be reassigned by carriers. Treat this as a takeover risk; the check is an open item (section 9).

**Admin sessions** are not covered by the customer choice. End after 12 hours, or 30 minutes idle. Customers may turn on an optional second step.

**Codes and abuse.** Single use, short expiry, limited attempts, resend delay, limits per account and per IP. Proposed values: 10 minute expiry, 5 attempts, 60 second resend delay. Confirm against provider settings.

**Security.** Secure, HttpOnly, SameSite cookies; CSRF and origin checks; no codes or tokens in logs; no service keys in the browser.

**Provider outage.** If SMS fails, offer another verified method. Do not weaken verification.

## 6. Data and API

- One Supabase Auth user maps to one profile; a profile may have a customer record and a staff membership.
- Guest tokens are stored only as hashes in the private schema.
- Existing routes: phone challenge and verify, account link, profile read and update, session list and revoke.
- Routes to define: email, Google, Apple and Huawei callbacks, sign-out, contact change, guest access challenge and verify, admin authenticator enrol and verify.
- Audit: linking, contact changes, recovery, revocation, staff grants and removals.

## 7. Edge cases

- Same person signs up by phone and later by Google: offer verified linking, never silent merging.
- Lost authenticator: recovery for the second owner or developer account must be set up before launch.
- Staff removal: revoke sessions and permissions immediately.
- Account closure: sign out everywhere; keep records that law requires.

## 8. Acceptance tests (planned, not run)

Existing: NJ-BIZ-006-01 (verification, replay and abuse) and NJ-BIZ-006-02 (customer and guest isolation).

Additional, proposed:
1. Unknown and known contacts receive the same response.
2. A used or expired code is rejected.
3. A revoked session cannot call any protected route.
4. An unverified email match does not merge accounts.
5. Admin routes reject a session without the second step.

## 9. Open items

| Item | Who | Blocks |
|---|---|---|
| LTI-002 written legal advice (passwords, data protection) | Nepal counsel | Final approval of sign-in method |
| SMS provider, Nepal delivery and cost | Developer | Phone OTP at launch |
| Supabase plan, region, session and MFA capability | Developer | Implementation |
| Email sending provider | Developer | Email sign-in |
| Phone number reassignment check | Developer | Recovery design |
| Huawei ID works with Supabase | Developer | Huawei sign-in |
| Apple private relay email addresses in account linking | Developer | Apple sign-in |
| Budget for store developer accounts | Owners | Document approval |
| Customer second-step method and recovery | Developer | Implementation |
| Data retention periods | Owners, counsel | Account closure |

## 10. Approval

The choices in section 1 are recorded. Sign-in method approval still depends on LTI-002. Merging this document does not authorise coding.

## Appendix A. Nepal counsel and Supabase checklists

Sections 4 to 6 below are copied word for word from `PHASE_4_AUTHENTICATION_PREPARATION.md` (24 December 2026). Their section numbers are the original ones. Where they say no method is selected, read them with section 1 above: the owner choices are recorded, and LTI-002 is still open.

### 4. LTI-002 — mandatory legal/security gate

LTI-002 remains open. The current design proposal is passwordless-first, but it is not an approved decision.

Before final authentication design approval or authentication implementation, obtain and record:

#### Nepal privacy/cybersecurity counsel
1. Does a system that does not collect or store customer passwords satisfy Directive 2082, chapter 4, section 5(1)'s password requirement?
2. If passwords are ever used, does salted adaptive one-way hashing satisfy the wording and applicable security standard? Do not propose reversible password encryption as a compliance shortcut.
3. What encryption controls are required for phone/mobile, email identifiers, addresses, date of birth (if any), OTP/challenge data, session/recovery data and other authentication-sensitive personal information?
4. What requirements apply to cross-border processing, data location, retention, breach handling, data-subject rights and provider/subprocessor access?
5. Are any additional Nepal government cybersecurity standards, registrations, notices or contractual clauses applicable?

The written response must identify the adviser's name/capacity, date, factual assumptions, provisions considered, conclusion, limitations and required controls. AI-generated research or an informal verbal assurance is not legal advice.

#### Supabase / selected Auth provider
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

#### Business Owner disposition
After legal and provider evidence is reviewed, record an explicit decision selecting the customer authentication method and accepting any residual risk. Update the LTI register, privacy design, domain model, API contracts, access-control design, threat model and test traceability together where required. No silent change to the approved Phase 3 baseline.

#### Public Supabase documentation review — 24 December 2026

The following current public documentation was reviewed as preparation evidence. These statements describe published product behaviour and general controls only; they are not a project-specific contract, plan confirmation, legal opinion or approval.

- **Available Auth methods:** Supabase documents password, magic-link, OTP, social sign-in and SSO. This does not establish Nepal-specific delivery availability, merchant eligibility, plan entitlement or suitability for NollyJolly.
- **Authentication versus authorization:** Supabase Auth uses JWTs and integrates with RLS. NollyJolly must still enforce server-side authorization, RLS and least privilege; provider authentication alone does not grant business permissions.
- **Session defaults:** Supabase's published session documentation says sessions are indefinite by default and users may have unlimited active sessions. Access tokens are short-lived (documented as usually 5 minutes to 1 hour), while refresh tokens do not expire but can be used only once. The final design must explicitly choose and test session lifetime, refresh, revocation, device limits and offboarding behaviour rather than inherit defaults without review.
- **OTP and email/SMS limits:** the published rate-limit documentation lists 2 emails per hour with the built-in email provider and a default 30 SMS messages per hour; OTP/magic-link/recovery endpoints also have per-IP and per-user limits. These are published defaults, not approved NollyJolly settings. Confirm the actual project configuration, custom SMTP/SMS provider, Nepal delivery, quotas, costs and abuse controls before selecting OTP as the launch method.
- **OTP/link expiry:** Supabase's production checklist recommends confirmation codes and links expire within one hour or less. This is a recommendation to assess, not an approved NollyJolly expiry value.
- **MFA distinction:** Supabase documents application-user MFA factors including authenticator-app TOTP and phone messaging. Its platform-account MFA and organisation enforcement are separate from MFA for NollyJolly staff using the application. Verify exact plan support and decide the required staff/customer factors separately.
- **Region and data transfers:** Supabase says the selected primary region hosts the project's primary database, Auth service and Storage. Backups, logs, exports, Edge Functions and subprocessors can affect the complete data-location picture. Do not treat region selection alone as proof of compliance.
- **Support access:** Supabase's data-residency FAQ says support staff are globally distributed and may access project data when the customer requests help or during security incident response; access is logged and governed by the DPA. Obtain the exact DPA, support-access terms, incident notification terms and applicable subprocessors for the selected plan.
- **Security assurance and contract:** Supabase publicly states SOC 2 Type 2 and ISO 27001 compliance/certification and publishes a DPA. Obtain the actual available report/certificate, current DPA, service terms, security documentation and plan-specific access rights. Public marketing/security pages alone are not sufficient contractual evidence.

**Official sources reviewed (24 December 2026):**
- [Supabase Security](https://supabase.com/security)
- [Supabase Auth documentation](https://supabase.com/docs/guides/auth)
- [User sessions](https://supabase.com/docs/guides/auth/sessions)
- [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- [Production security checklist](https://supabase.com/docs/guides/security/production-checklist)
- [Auth MFA](https://supabase.com/docs/guides/auth/auth-mfa)
- [Data residency and transfers FAQ](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq)
- [Data Processing Addendum](https://supabase.com/legal/customer-resources/data-processing-addendum)

**Disposition:** This public-document review identifies evidence to request and configuration risks to resolve. It does not verify a NollyJolly Supabase project, chosen region, plan, custom SMTP/SMS provider, contract, DPA execution, support-access configuration or actual security settings. LTI-002 remains open; no authentication method is selected.

### 5. Deliverables before Phase 4 implementation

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

### 6. Acceptance criteria for the preparation phase

Preparation is complete when:
1. all existing identity, guest, staff, session, privacy and threat requirements have been cross-mapped to canonical documents;
2. every unresolved decision has an owner, required evidence and next action;
3. LTI-002 counsel questions and provider evidence requests are ready;
4. no proposal is mislabelled as approved;
5. no unrelated LTI-001/LTI-004 COD/tax or LTI-005 import gate is treated as a Phase 4 login prerequisite;
6. the Business Owner has reviewed the completed Phase 4 design proposal and separately approved implementation.

## Appendix B. Added evidence to request

**Nepal counsel:** Do Google, Apple and Huawei sign-in add consent, disclosure or cross-border transfer obligations?

**Supabase and providers:**
- Can Huawei ID work as a custom OpenID Connect provider on the selected plan, and what data does it return?
- Apple sign-in setup, private relay email handling and secret renewal.
- Passwordless phone and email setup, and how password sign-up is disabled.
