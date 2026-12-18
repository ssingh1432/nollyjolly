# Architecture Summary

**Source of truth:** [Approved Architecture Design Document](docs/architecture/ARCHITECTURE_DESIGN.md). This file is a short navigation summary only; detailed architecture decisions and verification caveats belong in that document.

## Approved direction

- Product: custom Nepal-focused, single-vendor e-commerce platform.
- Architecture: modular monolith; one Next.js application initially. No microservices/Kubernetes without a demonstrated need.
- Frontend and application runtime: Next.js App Router, React, TypeScript, Tailwind CSS and Node.js.
- Backend approach: Next.js Route Handlers and Server Actions initially; keep business rules in server-side domain modules.
- Data and identity: Supabase managed PostgreSQL and Supabase Auth.
- Media: Cloudflare R2.
- DNS/CDN/security: Cloudflare.
- Hosting: Linux VPS. Hostinger KVM 2 is the current planning selection, based on the previously reviewed listing: 2 vCPU, 8 GB RAM, 100 GB NVMe and 8 TB bandwidth. It has **not** been purchased or activated. Recheck live checkout and renewal pricing, region, specifications, bandwidth and backup terms before purchase.
- Reverse proxy: Caddy or Nginx; final selection remains open.
- Engineering workflow: GitHub, GitHub Actions, Vitest, Playwright, strict TypeScript and ESLint.

## Environments and trust boundaries

- Keep development/staging and production isolated with separate credentials and data.
- Never use production customer data in development or test environments.
- Treat browser input as untrusted. Authenticate, authorize and validate privileged actions server-side.
- Recalculate prices, discounts, stock, delivery and totals on the server.
- Enforce critical invariants with database constraints and transactions.
- Verify and idempotently process payment callbacks.
- Scope and validate media uploads; use bounded retries and observable background jobs.

## Capacity and portability

No VPS capacity is load-tested or guaranteed. Confirm actual provider specifications and costs before procurement. Keep business logic and data export/restore procedures documented so provider-specific dependencies remain visible.

For the complete topology, data rules, integrations, platform strategy, security, backup targets, performance targets, risks and open verification items, use the approved architecture document linked above.
