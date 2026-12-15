# NollyJolly

Custom-built, Nepal-focused, single-vendor e-commerce platform.

**Status:** Foundation and discovery; application code has not started.

## Principles
- Business ownership of source code, data, domain and infrastructure accounts.
- Custom modular monolith; no packaged commerce engine as the core.
- Mobile-first, fast on slower connections, English/Nepali, NPR and COD support.
- Simple owner/admin workflows for a non-technical operator.
- Human approval for sensitive financial, pricing, access and policy actions.

## Documents
- Master prompt: PROJECT_MASTER_PROMPT.md
- 17-phase plan: PROJECT_MASTER_PLAN.md
- Architecture: ARCHITECTURE.md
- Decisions: DECISIONS.md
- Security: SECURITY.md
- Deployment: DEPLOYMENT.md
- Business discovery: docs/business/DISCOVERY.md
- Database standards: docs/database/STANDARDS.md
- API conventions: docs/api/CONVENTIONS.md
- Operations: docs/operations/RUNBOOK.md
- Nepal compliance: docs/compliance/NEPAL_CHECKLIST.md

## Planning assumptions to confirm in Phase 1
About 500 products; fashion, electronics/mobile accessories and household goods; Kathmandu Valley delivery first; Nepal sourcing and imports; NPR; English and Nepali.

## Technology baseline
Next.js, React, TypeScript, Tailwind CSS, Supabase PostgreSQL/Auth, Cloudflare R2, Cloudflare DNS/CDN/security, Linux VPS, GitHub and GitHub Actions. Initial VPS planning target: 2 vCPU, 4 GB RAM, 40–80 GB SSD; validate costs before purchase.

One phase at a time. Inspect before editing. Wait for explicit approval before each phase and before advancing. Make small reviewable changes, run checks and report actual results. No open-source license is granted unless the owner explicitly adds one.