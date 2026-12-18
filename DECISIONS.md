# Project Decision Register

This is a concise index of material approved decisions. Detailed requirements belong in their canonical subject documents; this file should link to those documents rather than duplicate their full content.

## Business decisions — Phase 1

| ID | Decision | Status / source |
|---|---|---|
| B-001 | NollyJolly is a Nepal-focused, single-vendor retail platform, not a marketplace | Approved — [Business Discovery](docs/business/DISCOVERY.md) |
| B-002 | Proposed legal owner is Punam Kumari Chaudhary; proposed sole-proprietorship/private-firm registration in Kathmandu Metropolitan City is not yet completed | Approved planning baseline; registration and legal status must be verified — [Business Discovery](docs/business/DISCOVERY.md) |
| B-003 | Initial delivery area is Kathmandu Valley: Kathmandu, Lalitpur and Bhaktapur | Approved planning baseline; courier coverage/rates remain unverified |
| B-004 | Customer-facing languages are Nepali, English and Hindi; saved preference takes priority over browser detection | Approved — [Business Discovery](docs/business/DISCOVERY.md) |
| B-005 | Initial product categories are clothing/fashion, electronics/mobile accessories, and household/daily-use goods | Approved direction; final assortment/suppliers remain open |
| B-006 | Initial catalogue planning range is approximately 100–300 SKUs, working estimate approximately 200 | Approved planning estimate; not a committed launch count |
| B-007 | Sourcing may include Nepal, India and China; third-party import/clearing arrangement requires legal, title, invoice, customs and accounting verification | Approved sourcing direction; partner arrangement not yet validated |
| B-008 | Hybrid inventory: stock popular goods and offer selected expensive/supplier-dependent products as preorders | Approved direction; product-specific rules to be documented |
| B-009 | Cash on Delivery is important; online gateways require merchant eligibility and official technical/settlement verification | Approved direction; providers unselected |
| B-010 | Proposed free-delivery threshold is conditional on courier rates and product economics | Proposed; amount not yet approved |
| B-011 | Working startup budget NPR 200,000; marketing planning NPR 3,000–5,000/month | Planning assumptions; funds and actual cost allocation not yet verified |
| B-012 | First-six-month sales revenue target NPR 200,000/month; working AOV NPR 500–1,000 (midpoint NPR 750) | Planning targets, not profit or guaranteed forecast |
| B-013 | Business operating principle: customer-friendly, legally compliant, fair to the business and simple to operate | Approved |
| B-014 | Owner approval is required for sensitive pricing, promotions, refunds, financial actions, privileged access and binding customer policies | Approved governance principle |

## Architecture and engineering decisions

| ID | Decision | Status |
|---|---|---|
| D-001 | Custom single-vendor platform; no packaged commerce engine as core | Approved |
| D-002 | Modular monolith at launch | Approved |
| D-003 | Next.js, React, TypeScript and Tailwind CSS | Approved baseline |
| D-004 | PostgreSQL via Supabase | Approved baseline |
| D-005 | Supabase Auth; phone OTP/email with optional Google sign-in | Approved baseline |
| D-006 | Cloudflare R2 for product media | Approved baseline |
| D-007 | Cloudflare DNS/CDN/security | Approved baseline |
| D-008 | Hostinger KVM 2 planning selection: 2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth, based on previously reviewed listing | Planning selection only; not purchased/activated; recheck checkout/renewal price, region, backup terms and specifications |
| D-009 | Caddy or Nginx reverse proxy | Open; final choice belongs to architecture consolidation |
| D-010 | Vitest, Playwright, strict TypeScript and ESLint | Approved baseline |
| D-011 | COD first; evaluate eSewa/Khalti/bank options using official merchant documentation | Approved direction; gateway unselected |
| D-012 | Human approval for sensitive business, financial, access and security actions | Approved |
| D-013 | Local/staging and production Supabase environments separated; production data not copied into development/test | Approved architecture decision; see architecture and database design |
| D-014 | Database region planning selection Mumbai, India, subject to actual plan availability at project creation | Approved planning choice; verify availability before project creation |

## Change control

For any proposed change to an approved decision:
1. Identify the decision ID and canonical document.
2. Explain new evidence, rationale, alternatives and business impact.
3. Include recurring/one-time cost, security/privacy, legal, migration and operational implications as relevant.
4. Obtain explicit approval from the authorized human.
5. Update this register and every affected canonical document in the same reviewable change.

A decision marked as a planning assumption or requiring verification must not be represented as a completed purchase, legal conclusion, provider commitment or tested capability.
