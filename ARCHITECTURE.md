# Architecture Baseline

## Style and components
Modular monolith; one Next.js application initially, no microservices until measured need. UI: Next.js App Router, React, TypeScript, Tailwind. Application/domain modules: catalogue, inventory, purchasing, customers, cart, orders, payments, delivery, returns, promotions, notifications and reporting. Data/identity: Supabase PostgreSQL/Auth. Media: Cloudflare R2. Edge: Cloudflare DNS/CDN/security. Runtime: Linux VPS behind Caddy or Nginx. Delivery: GitHub Actions, Vitest, Playwright, strict TypeScript and ESLint.

## Capacity and environments
Initial VPS planning size: 2 vCPU, 4 GB RAM, 40–80 GB SSD. Not a load-tested guarantee or current quote. Confirm provider, region, bandwidth, backup options, database plan and monthly cost in Phase 2. Maintain local, staging and production with separate credentials/data. Never use production customer data in development.

## Trust boundaries
Browser input is untrusted. Server authenticates, authorizes and validates price, stock, promotions, delivery and totals. Database constraints enforce invariants. Payment callbacks are verified and idempotent. Media upload uses scoped authorization and size/type limits. Background jobs use bounded retries and observability.

## Portability and open decisions
Keep business logic in app/PostgreSQL where practical; document provider dependencies and export/restore procedures. Open for Phase 2: VPS provider/region, Supabase plan, sizing, backup retention, gateway, SMS/email, delivery integrations, monitoring and domain routing.