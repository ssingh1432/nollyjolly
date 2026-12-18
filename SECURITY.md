# Security Baseline

This is the project-wide security summary. It is a navigation document; detailed controls are specified in:
- [Security Threat Model](docs/security/THREAT_MODEL.md)
- [Data Governance and Privacy Design](docs/privacy/DATA_GOVERNANCE.md)
- [Access Control and RLS](docs/database/ACCESS_CONTROL_RLS.md)
- [Commerce Workflows](docs/database/COMMERCE_WORKFLOWS.md)
- [Integration, Storage and Testing](docs/database/INTEGRATIONS_STORAGE_TESTING.md)
- [Architecture Design](docs/architecture/ARCHITECTURE_DESIGN.md)

## Security requirements

- Secrets, database passwords, gateway credentials and Supabase service-role keys stay server-side and never enter Git or browser bundles.
- Enforce authentication and current server-side authorization for every privileged action; hiding UI controls is not security.
- Use least privilege for staff, database, storage, infrastructure, background workers, AI agents and integrations.
- Enable RLS on every table in exposed Supabase schemas; also configure explicit grants and test direct Data API access.
- Never use user-editable Auth user_metadata for authorization.
- Use customer ownership and staff permission/scope checks; authenticated status alone is not authorization.
- UPDATE policies require matching SELECT policies and both USING and WITH CHECK ownership/scope protections.
- Review views, functions and SECURITY DEFINER execution carefully; keep privileged helpers in non-exposed schemas with restricted grants.
- Validate inputs; use parameterised database access; cap pagination, uploads and public request sizes.
- Rate-limit login/OTP, checkout, search, uploads, guest order access and public endpoints.
- Use HTTPS, secure session/cookie settings, appropriate security headers and CSRF controls where applicable.
- Never trust client price, stock, discount, delivery, tax, total or payment state.
- Verify gateway callbacks against current provider specifications and make processing idempotent; never store raw card details.
- Log security events without passwords, OTPs, tokens, secrets or unnecessary personal data.
- Preserve order-price snapshots, stock movement ledger, approval history and auditable financial corrections.
- Treat AI output and external content as untrusted; they cannot bypass roles, permissions, approvals or audit controls.
- Apply storage object-level access controls; customer evidence and business documents are private by default.
- Test customer-to-customer, staff-scope, guest-token, API, Data API and storage isolation.

## Backups and incident response

Define encrypted backup scope, retention, independent access, recovery objectives and restore tests in the database/operations specifications. A backup success indicator is not proof of recoverability. Test restoration and reconcile orders, payments, inventory and object references. Document containment, credential revocation, evidence preservation, recovery and customer/legal notification paths.

See also [Threat Model](docs/security/THREAT_MODEL.md), [Data Governance](docs/privacy/DATA_GOVERNANCE.md), [Incident Response](docs/operations/INCIDENT_RESPONSE.md), [Backup/Restore](docs/operations/BACKUP_RESTORE.md) and [Provider Due Diligence](docs/operations/PROVIDER_DUE_DILIGENCE.md).

## Production release gate

No production release until access control, RLS, secrets handling, payment integrity, webhook replay protection, backup/restore, dependency review, incident response, performance and core abuse cases are tested and documented. Nepal legal/privacy obligations and provider contracts require qualified review.

**Current status:** This is a design baseline. It does not certify an implemented system and does not authorise coding, infrastructure changes or production deployment.
