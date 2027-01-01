# NollyJolly

Custom-built, Nepal-focused, single-vendor e-commerce platform.

**Start here:** [ROADMAP.md](ROADMAP.md) (what to build and in what order) and the top section of [PROJECT_STATUS.md](PROJECT_STATUS.md). Documentation is closed (D-038). Building is under way, step by step with the owner's approval; nothing is deployed.

## Business baseline

- Market: Nepal; initial delivery area Kathmandu Valley (Kathmandu, Lalitpur and Bhaktapur).
- Business model: single-vendor retail operation at launch; the future verified-business marketplace-seller facility is an approved owner decision for the roadmap, disabled at launch and subject to separate legal authorisation and explicit activation approval.
- Brand/domain: NollyJolly — `nollyjolly.com`.
- Proposed legal owner: Punam Kumari Chaudhary; proposed sole-proprietorship/private-firm registration is not yet completed. The two-person core team is the Business Owner and the developer; external advisers/providers are not internal team members.
- Import dispatch direction: Chinese and Indian suppliers will be instructed to dispatch goods through a Nepal-authorized import freight company; its legal role and the importer/title/customs chain remain subject to professional verification.
- Initial product direction: clothing/fashion, electronics/mobile accessories, household/daily-use goods.
- Catalogue planning range: approximately 100–300 SKUs; working estimate approximately 200.
- Languages: English, Nepali and Hindi; saved customer preference takes priority over browser detection.
- Initial business capital: NPR 100,000 (D-034; excludes the website build and VPS). Currency: NPR. Payment methods: COD, eSewa, Khalti, IME Pay, ConnectIPS, bank transfer and credit card (D-020); QR support is required for each, subject to provider/bank verification.
- Customer experience: mobile-first, clear and usable on slower connections.
- Operating principle: customer-friendly, legally compliant, fair to the business and simple to operate.

See [approved Phase 1 Business Discovery](docs/business/DISCOVERY.md) for the complete baseline, targets, assumptions and unresolved verification items.

## Approved technology direction

Next.js, React, TypeScript, Tailwind CSS, Node.js runtime, modular monolith, Supabase PostgreSQL/Auth, Cloudflare R2, Cloudflare DNS/CDN/security, Linux VPS, GitHub and GitHub Actions.

Hostinger KVM 2 is a planning selection only; it has not been purchased or activated. The previous VPS subscription has expired. The domain is registered with Hostinger but is not connected to an active VPS. Recheck provider checkout/renewal pricing, region, specifications and backup terms before any purchase.

See [approved Architecture Design](docs/architecture/ARCHITECTURE_DESIGN.md) for the authoritative technical design. The approved database/backend design is documented in the [Phase 3 design pack](docs/database/DATABASE_BACKEND_DESIGN.md).

## Canonical project documents

- [Master project prompt](PROJECT_MASTER_PROMPT.md)
- [Master delivery and documentation plan](PROJECT_MASTER_PLAN.md)
- [Business discovery baseline](docs/business/DISCOVERY.md)
- [Architecture design](docs/architecture/ARCHITECTURE_DESIGN.md)
- [Decision register](DECISIONS.md)
- [Database/backend design](docs/database/DATABASE_BACKEND_DESIGN.md)
- [Project-wide requirements traceability matrix](docs/REQUIREMENTS_TRACEABILITY_MATRIX.md)
- [Requirements completeness audit](docs/REQUIREMENTS_COMPLETENESS_AUDIT.md)
- [Phase 3 decision traceability](docs/database/TRACEABILITY_MATRIX.md)
- [Database standards](docs/database/STANDARDS.md)
- [API conventions](docs/api/CONVENTIONS.md)
- [Security baseline](SECURITY.md)
- [Nepal legal/compliance checklist](docs/compliance/NEPAL_CHECKLIST.md)
- [SKU-level product compliance register](docs/compliance/PRODUCT_COMPLIANCE_REGISTER.md)
- [Legal-to-technical impact register](docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md)
- [Deployment planning](DEPLOYMENT.md)
- [Operations runbook](docs/operations/RUNBOOK.md)
- [Operations responsibility matrix](docs/operations/RESPONSIBILITY_MATRIX.md)
- [External provider due diligence](docs/operations/PROVIDER_DUE_DILIGENCE.md)
- [Security threat model](docs/security/THREAT_MODEL.md)
- [Data governance and privacy design](docs/privacy/DATA_GOVERNANCE.md)
- [Data retention and deletion schedule](docs/privacy/RETENTION_SCHEDULE.md)
- [Incident response plan](docs/operations/INCIDENT_RESPONSE.md)
- [Backup and disaster recovery](docs/operations/BACKUP_RESTORE.md)
- [Test strategy](docs/testing/TEST_STRATEGY.md)
- [Release and launch readiness](docs/operations/RELEASE_READINESS.md)
- [Stage 5 reconciliation log](docs/STAGE_5_RECONCILIATION_LOG.md)
- [Stage 6 final cross-document audit](docs/STAGE_6_FINAL_AUDIT.md)
- [LTI resolution design (original LTI-001 to LTI-006 proposal plus LTI-007)](docs/compliance/LTI_RESOLUTION_DESIGN.md)

The detailed subject document is the source of truth. Short summaries elsewhere should link to it rather than repeat and drift.

## Working rules

- Documentation first; consolidate and approve all required documentation before coding.
- One phase at a time, with explicit approval gates.
- Preserve approved decisions; reopen them only when new evidence or a genuine gap requires it.
- Do not invent legal requirements, provider features, costs, test results or implementation status.
- No production database, live integration, infrastructure purchase, DNS change or deployment without explicit authorization.
- No open-source license is granted unless the owner explicitly adds one.


## Future marketplace-seller capability (disabled at launch)

NollyJolly launches as a single-vendor store. A future marketplace-seller facility for verified Nepal-registered businesses is planned conditionally and remains disabled until required government registration/authorisation, legal and tax review, payment-provider approval, seller agreements and explicit Business Owner activation approval. If activated, marketplace sellers will propose products and prices for NollyJolly approval; customers will pay through NollyJolly's authorised checkout; NollyJolly will deduct an agreed, disclosed commission and permitted adjustments and settle the net amount to the marketplace seller's verified bank account under documented delivery, refund, dispute and reconciliation rules. The six open decisions must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification plus the exact required government registration, listing, licence or authorisation. See the canonical future-state requirements in [Business Discovery](docs/business/DISCOVERY.md), [Architecture Design](docs/architecture/ARCHITECTURE_DESIGN.md) and [LTI Resolution Design](docs/compliance/LTI_RESOLUTION_DESIGN.md).

## Run it locally (build steps 1 to 3)

Needs Node 22 and PostgreSQL 16.

```bash
npm ci
cp .env.example .env      # if you already have .env, add its three *_DATABASE_URL lines and empty CLIENT_IP_HEADER
npm run db:reset          # rebuilds the LOCAL database with invented sample data
npm run dev               # http://localhost:3000
npm test && npm run typecheck && npm run build
```

Owner screens: http://localhost:3000/owner. The test login needs `OWNER_TEST_LOGIN=true` and has no password. It works only when the database and site are on your own computer. Never enable it on a shared or live server. Run `npm run db:reset` again after `npm test`, which leaves test records behind.

Customer sign-in at /sign-in also uses `SHOP_TEST_MODE`. Staff add the setup key shown at first sign-in to an authenticator app; `npm run db:reset` clears it.

Test checkout needs `SHOP_TEST_MODE=true`: one-time codes show on screen and payment is a button. Like the owner login it works only on your own computer; without it nobody can order.

## Try it from a phone (GitHub Codespaces)

1. In the phone browser open the repository on github.com, tap **Code**, then **Codespaces**, then **Create codespace on main**.
2. Wait for the terminal to say the store is starting (the first time takes several minutes).
3. Open the **Ports** tab and tap the link for port 3000. Keep it **Private**.
4. Stop the codespace when done (github.com/codespaces) so it does not use up free hours.

Sample data only. The data is reset after a code update.
