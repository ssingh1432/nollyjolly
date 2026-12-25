# NollyJolly Security Threat Model

**Status:** Design document for review; not a security certification or evidence of implemented controls.  
**Scope:** Planned NollyJolly web/PWA commerce platform, staff operations, integrations and supporting services.  
**Version:** 0.1 — Stage 5 documentation.  
**Owner:** Business Owner for risk acceptance; Developer / Technical Lead for control design and evidence.

## 1. Security objectives

Protect customer and business information, money, inventory, service availability and the integrity of commerce records. Security controls must make unsafe actions difficult or impossible even if a browser, account, integration or AI agent is compromised.

Primary objectives:
- Confidentiality of customer, staff, supplier, financial and business records.
- Integrity of prices, orders, payments, refunds, inventory and audit history.
- Availability of the storefront and essential order/support operations.
- Verifiable identity, least privilege and accountable human approval.
- Recoverability through independent backups and tested restoration.
- Legal and contractual compliance, subject to qualified Nepal legal review.

## 2. System scope and trust boundaries

In-scope components:
- Customer and staff browsers/devices.
- Cloudflare DNS, CDN, WAF and edge services.
- Linux VPS, reverse proxy, Next.js application and background workers.
- Supabase Auth and PostgreSQL.
- Cloudflare R2 object storage.
- GitHub repository, CI workflows and Codespaces.
- Payment gateways/banks, courier/COD providers, messaging providers, analytics and monitoring.
- AI providers and agents used for customer support, business intelligence or engineering assistance.

Trust boundaries:
1. Public internet to Cloudflare edge.
2. Edge to application VPS.
3. Untrusted browser input to server-side domain services.
4. Application server to database, Auth and object storage.
5. NollyJolly to each external provider.
6. Staff devices/accounts to privileged admin functions.
7. AI context/untrusted external content to tools, business data and approval workflows.
8. Development/CI to staging and production environments.

Every boundary must have explicit authentication, authorization, validation, logging and failure behaviour. A trusted network location alone does not grant authority.

## 3. Assets and impact

| Asset | Main impact if compromised |
|---|---|
| Customer identity, contact and delivery data | Privacy harm, fraud, legal exposure |
| Staff accounts and privileged sessions | Broad business/data compromise |
| Password reset/OTP and session secrets | Account takeover |
| Product prices, discounts and promotion rules | Financial loss and customer disputes |
| Cart, checkout, order and order-item snapshots | Incorrect or fraudulent orders |
| Inventory ledger, balances and reservations | Overselling, stock loss, accounting mismatch |
| Payment events, refunds, COD and settlement evidence | Direct financial loss and disputes |
| Supplier, importer, customs and landed-cost records | Tax/customs exposure and margin errors |
| Customer uploads, reviews and support attachments | Malware, privacy leakage, reputational harm |
| API credentials, database secrets and signing keys | System-wide compromise |
| Audit, invoice and legal records | Loss of evidence and statutory exposure |
| Backups and recovery credentials | Permanent data loss if jointly compromised |
| Domain, DNS, source repository and CI/CD | Service hijack or malicious release |

## 4. Threat actors and assumptions

Consider opportunistic attackers, credential-stuffing operators, malicious customers, compromised customers, dishonest insiders, compromised suppliers/providers, malware operators, malicious browser extensions, automated bots and attackers exploiting AI prompt injection.

Assume:
- Browser requests and client-calculated values are untrusted.
- External websites, emails, product files, supplier documents, reviews and support messages may contain malicious instructions or payloads.
- A valid login does not prove that a user is authorised for a particular record or action.
- Any third-party provider may be unavailable, compromised or return malformed/duplicated/out-of-order events.
- Prompt injection cannot be completely prevented; the design must limit what an agent can do if injection succeeds.
- Backups are not proven until restoration and reconciliation have succeeded.

## 5. Threat scenarios and required controls

| ID | Threat scenario | Required controls | Release evidence |
|---|---|---|---|
| TH-01 | Customer accesses another customer's order/address | Server-side ownership checks, RLS, unguessable identifiers, scoped guest access, no IDOR | Cross-account negative tests for every customer route |
| TH-02 | Staff account takeover | MFA for privileged staff, secure sessions, rate limits, recovery controls, alerting, offboarding | MFA/recovery/session test evidence |
| TH-03 | RLS or column grant exposes private fields | RLS on exposed tables, explicit grants/column allow-lists, restricted server role, no BYPASSRLS, safe views | Direct Data API and column-leak negative tests |
| TH-04 | Client manipulates price, coupon, stock or delivery fee | Server-authoritative calculations, transactional stock reservation, signed/validated state, audit | Tampered-request and concurrency tests |
| TH-05 | Payment webhook forged, replayed or reordered | Provider signature verification, timestamp/replay window, durable inbox, idempotency, state reconciliation | Invalid signature, duplicate and contradictory-event tests |
| TH-06 | Refund or financial correction abused | Human approval, role separation, limits, reason/evidence, immutable ledger/reversal, alerts | Approval matrix and dual-control tests |
| TH-07 | COD cash diverted or falsely marked remitted | Separate expected/collected/remitted/business-received values, evidence, independent reconciliation | Variance and missing-evidence scenarios |
| TH-08 | Malicious file upload or public object exposure | Allow-listed types, size limits, content validation/scanning, random object keys, private-by-default storage | Upload abuse and cross-user object-access tests |
| TH-09 | Credential or secret leaked in GitHub/logs/browser | Secret manager/environment injection, scanning, redaction, rotation, least privilege | Repository scan, bundle inspection and rotation drill |
| TH-10 | Prompt injection in product/review/email/document content | Treat content as data, separate reader from action agent, tool allow-lists, least privilege, no secrets in context, human approval for high impact | Red-team cases showing injection cannot cause privileged actions or data exfiltration |
| TH-11 | AI agent makes unauthorised business change | Read-only curated data by default; action-specific APIs; fresh human approval for sensitive actions; kill switch and audit | Tool permission matrix and denied-action tests |
| TH-12 | Dependency, CI or repository compromise | Protected main, reviewed PRs, pinned/verified dependencies where practical, secret scanning, minimal CI tokens, SBOM and vulnerability response | CI permission review, dependency report and recovery exercise |
| TH-13 | Insider exports customer or financial data | Role-scoped access, export approval/limits, audit, alerts, periodic access review | Export permission and audit tests |
| TH-14 | DoS, bot abuse or OTP/cost exhaustion | Edge protections, rate limits, quotas, bounded pagination/uploads, spend alerts, graceful degradation | Load/abuse tests and cost-limit review |
| TH-15 | Ransomware or destructive admin action | Independent encrypted backups, separate credentials, immutable/versioned backup where supported, restore drills | Successful isolated restore and reconciliation |
| TH-16 | DNS/domain or provider account takeover | MFA, registrar lock where available, separate recovery contacts, least privilege, documented emergency access | Account security checklist and recovery exercise |
| TH-17 | Either full-owner account is compromised (D-023) | Authenticator, admin session limits, code re-entry for money, price and access actions, alert to the other owner, fast disable | Takeover, alert and disable tests for both accounts |
| TH-18 | Long-lived customer session on a lost phone, or a reassigned phone number (D-015) | Session list and remote sign-out, reauthentication for sensitive changes, new sign-in alerts | Revocation and reassigned-number tests |
| TH-19 | Account takeover by linking a Google, Apple or Huawei identity (D-015) | No merge on unverified email, proof of control before linking, allow-listed return addresses | Linking and redirect negative tests |
| TH-20 | Fake card or wallet success page, or forged transfer proof (D-020) | Server-verified status, hosted card page, owner checks the bank account; screenshots are never proof | Forged return and forged proof tests |
| TH-21 | Malicious or spam review or question, or a leaked wishlist link (D-017, D-018) | Output escaping, rate limits, approval before display, unguessable and revocable share links with no personal data | Script injection, spam and link revocation tests |
| TH-22 | Installed web app keeps private data on a shared device, or a notification reveals it (D-016, Phase 9) | No caching of private responses, clear on sign-out, no personal details in notifications | Offline cache and lock-screen inspection |

## 6. Security architecture rules

### Identity and access
- Use Supabase Auth for identity, but implement application-level authorization for every protected action.
- Do not use user-editable Auth `user_metadata` as an authority source.
- Use explicit staff roles, scoped permissions and approval limits. Access must be denied by default.
- Require MFA for privileged staff and sensitive account changes where supported.
- Revoke sessions, tokens, provider keys and device access promptly on compromise or offboarding.

### Database and API
- Enable RLS on every table in exposed schemas and apply explicit table/column grants.
- Keep finance, security, worker, audit and private records server-only unless a specific safe projection is approved.
- Never expose Supabase service-role credentials or database secrets to browsers, client code, public logs or AI prompts.
- The restricted server DB role must not have `BYPASSRLS`; its identity-context mechanism must be validated against current Supabase documentation and negative tests before implementation.
- Validate all inputs at the API boundary and again enforce critical invariants through database constraints/transactions.
- Use idempotency and durable event records for checkout, payments, refunds, inventory and external effects.

### Infrastructure and software supply chain
- Use HTTPS/TLS, secure cookies, security headers, CSRF protections where applicable, firewall restrictions, SSH keys and supported security updates.
- Separate development, staging and production credentials/data.
- Protect the main branch and require review/checks for production-bound changes.
- Keep logs useful but redact credentials, OTPs, tokens, payment secrets and unnecessary personal data.
- Set documented dependency patch deadlines and verify backup/recovery independently from production credentials.

### AI and automation
- External content is untrusted data, never authority.
- AI agents receive only the minimum data and tools required for their task.
- Read-only, curated data access is the default. Writes must pass through validated business workflows.
- AI cannot autonomously transfer money, execute refunds, change privileged access, alter protected prices, delete financial records, make legal/tax decisions or deploy to production.
- Require explicit human approval for sensitive actions, log evidence and provide a kill switch.
- Separate content-reading from action-taking capabilities; do not let retrieved content grant new permissions.

## 7. Risk acceptance and ownership

- Business Owner accepts residual business risk and approves any exception affecting customers, money, legal duties or privileged access.
- Developer / Technical Lead records threat, likelihood, impact, controls, evidence, owner and review date.
- Critical/high risks affecting confidentiality, payment integrity, privileged access or data recovery block launch until fixed or explicitly accepted with qualified advice where relevant.
- Risk acceptance must be written, scoped, time-limited and auditable. Silence is not approval.

## 8. Verification requirements

Before any public release, demonstrate:
- Authentication, recovery, MFA and session protections.
- Customer/staff isolation, RLS, column grants and direct API denial.
- Server-side pricing, inventory concurrency and idempotent checkout.
- Payment signature/replay handling and refund/COD controls.
- Upload/storage isolation and malicious input handling.
- Secret scanning, dependency review and CI permissions.
- AI prompt-injection containment and tool permission boundaries.
- Incident response, credential rotation, backup restoration and financial/order reconciliation.
- Rate limits, abuse protection, logging redaction and operational alerting.

All tests in this document are future acceptance requirements until implementation is separately authorised and test evidence exists.
