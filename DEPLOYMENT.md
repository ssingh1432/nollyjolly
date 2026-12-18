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
