# Deployment Planning Baseline

**Status:** Planning only. No VPS is currently active for NollyJolly, no production deployment has occurred, and no DNS change is authorized.

**Source of truth:** [Approved Architecture Design Document](docs/architecture/ARCHITECTURE_DESIGN.md). This file summarizes deployment direction; detailed security, backup, recovery and cost requirements are maintained in the architecture and operations documents.

## Target topology

Browser/PWA → Cloudflare DNS/CDN/security → Linux VPS reverse proxy → Next.js Node.js application → Supabase PostgreSQL/Auth. Product media is stored in Cloudflare R2.

## Hosting selection

- Provider preference: Hostinger.
- Current planning selection: **Hostinger KVM 2**, previously reviewed as 2 vCPU, 8 GB RAM, 100 GB NVMe and 8 TB bandwidth.
- This plan has **not** been purchased or activated and is not a performance guarantee.
- Before purchase, verify live checkout total, 24-month term, renewal price, data-centre region, bandwidth, backup features, support and exact specifications.
- The previously used VPS subscription has expired. The domain is registered with Hostinger but is not connected to an active VPS.
- Do not purchase, activate or configure infrastructure without explicit owner authorization.

## Application and environments

- Linux VPS with Node.js runtime, Next.js application and Caddy or Nginx reverse proxy (decision remains open).
- Separate development/staging and production configuration, credentials and data.
- Planned development workflow: GitHub Codespaces, with usage monitored against the available budget.
- GitHub Actions for repeatable CI checks; production deployment workflow requires a separate approved release design.
- Keep secrets outside GitHub and browser bundles. Use placeholder names only in environment templates.
- Define health checks, structured logs, process supervision, TLS, firewall, SSH-key access, security updates and resource monitoring before production.

## Database, media and recovery

- Supabase PostgreSQL/Auth is the approved managed data platform; project region is planned as Mumbai, subject to actual availability and plan constraints at project creation.
- Cloudflare R2 is the approved media store.
- Define backup scope, encryption, independent storage, access controls, retention and restore procedures before production.
- Architecture targets include daily backups, an initial 30-day retention target and monthly restore tests. These remain design targets until configured and tested.
- A one-hour RPO is conditional on PITR or equivalent recovery actually being available and enabled. Eight-hour RTO is an engineering target, not a guarantee.
- Document application rollback, database recovery/migration strategy, media recovery, DNS/domain access and credential rotation.

## Cost controls

Verify current provider pricing and separately account for VPS renewal, Supabase plan/PITR/egress, R2, domain, email/SMS/WhatsApp, monitoring, backup, payment fees and GitHub/Codespaces usage. No paid service is activated without cost review and owner approval.

No production deployment, DNS update, VPS purchase or database provisioning is authorized by this planning document.


## Security and deployment preflight

Before any VPS provisioning or production deployment is separately authorised, document and verify:

- Domain registrar, Cloudflare and hosting account ownership, MFA, recovery contacts and least-privilege access.
- Selected reverse proxy (Caddy or Nginx), with the decision recorded after comparing certificate automation, configuration, security, observability and operator capability.
- Supported Linux version, Node.js version, patch policy, non-root application process, SSH key-only access, firewall rules and restricted administrative ports.
- TLS certificate lifecycle, HTTPS redirect, secure headers, cookie settings, CSRF protections where applicable and request/body size limits.
- Process supervision, health/readiness checks, restart policy, structured logs, log rotation, monitoring and alert escalation.
- Application secrets supplied only through a protected server-side mechanism; no secrets in GitHub, client bundles, logs or AI prompts.
- Supabase project separation, exposed-schema configuration, RLS/grants, restricted server role and no RLS bypass.
- R2 bucket access policy, private-by-default customer evidence and safe upload limits.
- Rate limits and resource budgets for login/OTP, checkout, search, uploads, webhooks and public APIs.
- Dependency/security scanning, minimal CI permissions, protected main branch and reviewed release artifact.

## Release and migration controls

- Development and staging must be isolated from production; staging uses synthetic data and provider sandbox credentials.
- CI checks must run on reviewed changes. A green CI run does not automatically authorise a production release.
- Deploy an immutable, identifiable release artifact tied to a reviewed Git commit.
- Use a staged rollout and verify health checks, logs, order creation, payment callback handling and customer-facing pages.
- Database changes require versioned migrations, preflight checks, backup confirmation and a documented forward-fix/rollback strategy. Prefer backward-compatible expand/contract changes where practical.
- Never roll back a database migration blindly if external payments, orders, inventory or financial records have already been created. Reconcile external side effects and use a corrective migration where reversal would destroy valid history.
- Keep feature flags and emergency disable controls for payment, checkout, promotions and other risky workflows where appropriate.
- Production deployment requires a separate explicit Business Owner authorisation after the full documentation programme and release-readiness gate are approved.

See:
- [Security Threat Model](docs/security/THREAT_MODEL.md)
- [Incident Response Plan](docs/operations/INCIDENT_RESPONSE.md)
- [Backup, Restore and Disaster Recovery](docs/operations/BACKUP_RESTORE.md)
- [Provider Due Diligence](docs/operations/PROVIDER_DUE_DILIGENCE.md)\n- [Legal-to-Technical Impact Register](docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md)\n- [Test Strategy](docs/testing/TEST_STRATEGY.md)
- [Release and Launch Readiness Gate](docs/operations/RELEASE_READINESS.md)
- [Operations Runbook](docs/operations/RUNBOOK.md)

## Operational status

All procedures above are design requirements. No VPS is active, no reverse proxy is selected, no production secrets or provider credentials are configured, no backups are running and no deployment has occurred.
