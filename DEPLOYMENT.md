# Deployment Baseline

## Target topology
Browser → Cloudflare DNS/CDN/security → Linux VPS reverse proxy → Next.js application → Supabase PostgreSQL/Auth. Product media in Cloudflare R2.

## VPS planning target
2 vCPU, 4 GB RAM, 40–80 GB SSD. Confirm provider, region, bandwidth, backups, support and actual monthly total before purchase. Planning estimate only.

## Requirements
- Separate local/staging/production configuration and credentials.
- Store secrets outside Git; commit only placeholder environment-variable names.
- Reproducible builds, CI checks, health checks, structured logs and process supervision.
- TLS, firewall, SSH key access and security updates.
- Review and back up before production database migrations.
- Document application rollback and schema recovery strategy.
- Monitor availability, CPU, memory, disk, database, errors and TLS expiry.

## Backups and costs
Phase 2 defines database/media backup scope, encryption, retention, restore permissions and recovery objectives. A backup is not proven until restored successfully. Track VPS, Supabase, R2, Cloudflare paid features, domain, email/SMS, payment fees, monitoring and backups.