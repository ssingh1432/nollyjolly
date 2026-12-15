# Security Baseline

- Secrets, database passwords, gateway credentials and Supabase service-role keys stay server-side and never enter Git.
- Enforce server-side authentication and authorization for every privileged action; hiding UI controls is not security.
- Least privilege for staff, database, storage and infrastructure accounts.
- Enable and test RLS for tables exposed through Supabase APIs.
- Validate inputs; use parameterized database access; cap pagination and uploads.
- Rate-limit login/OTP, checkout, search, uploads and public endpoints.
- Use HTTPS, secure session/cookie settings, appropriate headers and CSRF controls where applicable.
- Never trust client price, stock, discount, delivery, total or payment state.
- Verify gateway callbacks and make processing idempotent; never store raw card details.
- Log security events without passwords, OTPs, tokens, secrets or unnecessary personal data.
- Review dependencies; test customer/staff/admin authorization boundaries.
- Preserve order-price snapshots, stock movement ledger and auditable financial corrections.
- AI output is untrusted; it cannot bypass role checks, approval workflow or audit logging.

## Backups and incident response
Define encrypted backup scope, retention, access and recovery objectives in Phase 2. Test restore before launch and periodically. Document containment, credential revocation, recovery, notification and evidence preservation.

## Production release gate
No release until access control, RLS, secrets handling, payment integrity, backup/restore, dependency review and core abuse cases are tested and documented.