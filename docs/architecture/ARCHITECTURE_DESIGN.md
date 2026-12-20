# NollyJolly — Architecture Design Document

**Document status:** Approved by Business Owner on 16 December 2026  
**Phase:** 2 — Architecture and Technical Design  
**Version:** 1.0  
**Date:** 16 December 2026  
**Repository:** `ssingh1432/nollyjolly`  
**Product domain:** `nollyjolly.com`

> This document consolidates the approved discovery and architecture decisions. The Business Owner approved this architecture document on 16 December 2026. Approval confirms the documented design direction only; it is not evidence that the system has been built, legally approved, load-tested, or deployed. A decision marked “planned”, “target” or “subject to verification” must not be treated as an implemented capability or guaranteed provider feature.

---

## 1. Executive summary

NollyJolly is a Nepal-focused, single-vendor online retail business and custom commerce platform. The first operating market is Kathmandu Valley (Kathmandu, Lalitpur and Bhaktapur). Initial product families are clothing/fashion, electronics and mobile accessories, and household/daily-use goods. Products may be sourced in Nepal, India and China.

The platform will be custom-built. WordPress/WooCommerce, Shopify, Magento and packaged commerce engines are not to be used as the core commerce system. The initial application is a modular monolith built with Next.js, React, TypeScript and Tailwind CSS. Supabase provides managed PostgreSQL and authentication; Cloudflare provides DNS/CDN/security; Cloudflare R2 stores product media and selected document objects; a Linux VPS hosts the application behind a reverse proxy.

The design is deliberately staged. The complete product vision includes advanced warehouse, logistics, accounting, CRM, helpdesk, AI, HR, document, compliance, training, strategic intelligence and multi-platform capabilities. These are not all launch requirements. The launch must prioritise a safe, usable commerce operation; later capabilities are introduced only when legal, operational, data, staffing and budget conditions justify them.

## 2. Business and operating baseline

### 2.1 Confirmed planning direction

- Launch model: sole-owner, single-vendor online retail. A future verified-business marketplace-seller facility is conditional and disabled until legal authorisation and explicit owner activation approval.
- Brand and domain: NollyJolly; `nollyjolly.com`.
- Market and customer-facing currency: Nepal; NPR.
- Initial delivery coverage: Kathmandu Valley; additional districts may be configured later.
- Initial categories: clothing/fashion, electronics/mobile accessories, household and daily-use goods.
- Sourcing: Nepal, India and China.
- Initial catalogue planning range: approximately 100–300 SKUs, working target around 200.
- Inventory model: stock popular products and use clearly disclosed pre-orders for selected expensive or less predictable products.
- Initial storage: a rented family-home location, only after written landlord permission and any applicable legal/municipal requirements are confirmed.
- Import dispatch direction: NollyJolly will instruct suppliers in China and India to send goods through a Nepal-authorized import freight company selected/approved by the business. This establishes the intended logistics route only; the company's legal role, importer-of-record/customs-declarant status, title transfer, invoice chain, tax treatment, product permissions and resale authority must be confirmed by qualified Nepal advisers before use.
- Customer channels: website first; social channels and additional sales channels are phased.
- Checkout: guest and registered customers.
- Languages: Nepali, English and Hindi. A customer's explicit saved language preference takes priority. On a first visit with no saved preference, browser-language detection may suggest a default; use English if no supported language can be determined. Customers can change and retain their selection.
- Customer support channels planned: WhatsApp, phone, web form/live chat, email, Facebook Messenger and Instagram, subject to channel/API availability.
- Initial business capital: NPR 200,000. Cash availability, paid-in/registered-capital versus startup-budget classification, and allocation remain to be confirmed before commitments.
- Revenue target: NPR 200,000 per month during the first six months; this is a sales target, not a profit forecast.
- Average order value planning range: NPR 500–1,000, working assumption NPR 750. Actual economics must be measured.
- Marketing budget planning range: NPR 3,000–5,000 per month.
- Target launch horizon: 90 days, conditional on registration, supplier readiness, payment/courier onboarding, product data and testing.

### 2.2 Business authority and responsibility

The two-person core team consists of Punam Kumari Chaudhary (Business Owner) and the developer. The Business Owner retains final authority over commercial decisions, pricing, promotions, refunds, settlements, legal policies, privileged access, payment accounts and go-live approval. The developer is responsible for approved technical work and operational support, but cannot assume business authority. External legal/accounting/customs advisers and service providers are consulted or contracted as needed; they are not core-team members. Permissions must be explicit, limited and auditable.

The business must retain control of its domain, source repository, infrastructure accounts, merchant accounts, database, exports, recovery methods and credentials.

## 3. Architecture principles

1. **Modular monolith first.** Keep the first system deployable as one application with well-separated domain modules. Do not introduce microservices or Kubernetes without measured need.
2. **Server-authoritative commerce.** Prices, discounts, stock, delivery charges, order totals, eligibility and payment status are validated server-side.
3. **Mobile-first and low-bandwidth aware.** Prioritise fast, clear customer journeys on phones and slower networks.
4. **Security and privacy by design.** Least privilege, server-side authorization, data minimisation, RLS, auditability and secure defaults.
5. **Financial correctness.** Use exact decimal or integer minor-unit representations; never binary floating-point for money. Preserve transaction currency, exchange rate and historical order snapshots.
6. **Human approval for high-impact actions.** AI and automation cannot independently transfer money, approve refunds, alter privileged access, make legal/tax decisions, or publish major commercial changes.
7. **Progressive delivery.** Build core commerce first; advanced capabilities must be gated by value, cost, operational readiness and explicit approval.
8. **Portability.** Keep business rules in application/domain code and PostgreSQL where practical. Document provider-specific dependencies and export/restore procedures.
9. **Observable and recoverable.** Logs, metrics, alerts, backups and tested restoration are part of the system, not optional cleanup.
10. **Evidence over assumptions.** Do not claim provider, legal, platform or integration support without current official evidence and a test.

## 4. Logical system architecture

```text
Customers / Staff / Administrators
        |
        | Web browser, installable PWA, later platform applications
        v
Cloudflare DNS / CDN / WAF and edge protections
        |
        v
Linux VPS
  - Caddy or Nginx reverse proxy (decision to validate)
  - Next.js App Router application
  - React + TypeScript + Tailwind UI
  - Server Components / Route Handlers / Server Actions as appropriate
  - Domain services and background-job processing
        |
        +---------------------> Supabase Auth
        |
        +---------------------> Supabase PostgreSQL
        |                         - commerce records
        |                         - inventory ledger
        |                         - financial records
        |                         - audit and workflow records
        |
        +---------------------> Cloudflare R2
        |                         - product images/videos
        |                         - approved business documents/backups as designed
        |
        +---------------------> External providers
                                  - COD / eSewa / Khalti / IME Pay / ConnectIPS / bank transfer
                                  - QR payment flows required for each method; provider capability unverified
                                  - courier and COD partners
                                  - SMS / email / WhatsApp
                                  - analytics / monitoring
```

The browser is an untrusted client. All privileged operations pass through server-side authentication, authorization, validation and audit controls. The database must enforce critical invariants with constraints and transaction boundaries, not only UI logic.

### 4.1 Application style and runtime

- Next.js App Router, React, TypeScript and Tailwind CSS.
- Node.js runtime on a Linux VPS.
- Next.js Route Handlers and Server Actions initially; no separate standalone backend at launch.
- Modular monolith with domain boundaries and explicit service interfaces.
- Caddy or Nginx reverse proxy to be selected after deployment requirements and operational trade-offs are checked.
- Background work must be handled through a durable job/queue pattern when reliability requires it; do not rely on an in-process timer for critical payments, notifications or reconciliation.
- Docker may be used where it improves reproducibility and operations, but is not mandatory for every task.

### 4.2 Domain modules

The codebase should be organised around bounded business domains, not a flat collection of unrelated screens:

- Identity, customers and staff access.
- Catalogue and product information management (PIM).
- Search, discovery and recommendations.
- Pricing, promotions and coupons.
- Cart, checkout and orders.
- Payments, deposits, receipts and reconciliation.
- Inventory, warehouses, barcode/QR and stock ledger.
- Purchasing, suppliers, import records and landed costs.
- Quality inspection and defect management.
- Delivery, courier integrations and reverse logistics.
- Returns, refunds, warranties and after-sales service.
- Customer support, CRM and communications.
- Content management, SEO and marketing.
- Loyalty, referrals and customer engagement.
- Accounting, expenses, tax records and financial reporting.
- Staff, HR, training, tasks and internal communication.
- Compliance, documents, approvals and audit.
- Analytics, AI assistance and business intelligence.
- Workflow automation, integrations and developer APIs.
- Monitoring, security and disaster recovery.

Each module must expose deliberate interfaces. A module must not bypass another module's rules by directly editing its tables or records without an approved domain operation.

## 5. Data architecture and integrity

### 5.1 Data platform

- PostgreSQL managed through Supabase.
- Supabase Auth for identity.
- Supabase Row Level Security (RLS) for exposed data paths.
- Database migrations stored in version control and applied in a controlled sequence.
- Separate local, staging and production projects/databases or isolated environments, credentials and storage. Never use production customer data in development or tests.
- Cloudflare R2 for product media and selected file objects; relational metadata and access rules remain in PostgreSQL/application services.

### 5.2 Core entity groups

The detailed schema is a later deliverable, but it must account for:

- Users, customer profiles, addresses, consent and sessions.
- Staff profiles, roles, permissions and audit events.
- Products, categories, attributes, variants, SKUs, barcodes and media.
- Suppliers, quotations, purchase orders, purchase lines and supplier documents.
- Shipments/import lots, freight/customs/clearance costs and landed-cost allocations.
- Warehouses, locations/bins, stock balances, reservations and immutable stock movements.
- Quality inspections, defects, supplier claims and disposition decisions.
- Carts, checkout sessions, orders, order lines and immutable order-item price/specification snapshots.
- Payments, payment attempts, deposits, refunds, COD collections and settlement reconciliations.
- Shipments, courier events, delivery attempts and proof-of-delivery references.
- Returns, exchanges, warranty registrations and service claims.
- Coupons, promotions, loyalty accounts, points ledger and referrals.
- Support tickets, conversations, messages and attachments.
- Expenses, accounts, journals, ledger entries, invoices and tax records.
- Documents, versions, approvals, signatures and expiry reminders.
- Workflows, scheduled tasks, job executions, webhook events and integration credentials metadata.
- Analytics aggregates, AI recommendations, model/source provenance and human decisions.

### 5.3 Data rules

- Money: exact numeric/decimal or integer minor units with explicit currency code. NPR is the customer-facing currency. INR and USD are supported for supplier/import records. Store original transaction amount and the exchange rate used; never silently rewrite historical records using current FX.
- Orders: preserve item name, SKU, variant, unit price, discount, tax treatment, delivery charge and other commercial terms as an order snapshot.
- Inventory: use an append-only stock movement ledger for receipts, sales, reservations, returns, damage, transfers and authorised adjustments. Prevent negative sellable stock unless an explicit, audited exception is approved.
- Pre-orders: distinguish available stock, reserved stock and pre-order commitments. Never present an unconfirmed expected date as guaranteed.
- Payments: callback processing must be verified, idempotent and auditable. Payment status must not be set from a browser redirect alone.
- Accounting: use double-entry bookkeeping when the accounting module is introduced. Posted entries are corrected through traceable reversals/adjustments, not silent edits/deletion.
- Deletion: apply retention and legal requirements. Financial/order history must not be deleted to hide or erase a transaction; support privacy requests through a reviewed, legally compliant process.
- Time: store timestamps consistently (UTC) and display local Nepal time in business operations where appropriate.

## 6. API and integration architecture

Internal APIs are required for the web application and later platform applications. Build stable, versioned interfaces with authentication, authorization, validation, rate limits, request tracing and documented error contracts.

### 6.1 Integration requirements

- Payment methods: COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer. QR support is required for each method. Verify each provider/bank's official merchant eligibility, supported QR flow, API/version, fees, settlement, refunds, callback/signature requirements and reconciliation before implementation. Bank transfer may begin with a controlled manual verification process. Do not assume any provider is approved or integrated.
- Delivery: support multiple courier partners where they provide viable coverage and integration access. Begin with manual fallback, shipment tracking and COD reconciliation. Do not invent live tracking or route data where a partner does not supply it.
- Messaging: email, SMS and WhatsApp. WhatsApp order updates and support depend on approved business access/templates/provider rules. SMS OTP and urgent updates must have rate and cost controls. Email supports receipts and account messages.
- Social channels: Facebook, Instagram and TikTok integrations depend on current API permissions, business account eligibility and regional availability.
- Cloudflare: DNS/CDN/security and R2 object storage.
- Initial customer catalogue search uses PostgreSQL full-text search plus `pg_trgm` within the existing database; no external search provider is selected or required for the small initial catalogue. Any future external analytics/search service requires separate privacy, cost, data-location and technical-fit review.

### 6.2 Reliability patterns

- Idempotency keys for payment callbacks, order creation and critical external events.
- Signed webhook verification where supported.
- Durable event/job records, bounded retries, exponential backoff and dead-letter/manual review handling.
- Record provider request IDs and status transitions without storing secrets or unnecessary personal data.
- External integrations must have timeouts, error handling, monitoring and manual fallback.
- Never assume a third-party integration is available until verified against current official documentation and a test/sandbox account.

### 6.3 Developer platform

Future developer portal, API keys, sandbox, SDKs and public API access are planned, not launch requirements. Start with documented internal APIs and webhooks. Third-party access requires explicit approval, scopes, revocable credentials, rate limits and audit trails.

## 7. Customer experience and cross-platform strategy

### 7.1 Customer storefront

- Responsive, mobile-first storefront and installable PWA.
- Nepali, English and Hindi localisation.
- A saved customer language preference always takes priority. On a first visit with no saved preference, browser-language detection may suggest a supported language; English is the fallback when no supported language can be determined.
- Guest and registered checkout.
- Advanced conventional catalogue search across published products, brands, categories and approved attributes, with autocomplete, bounded typo tolerance, combined filters, relevance/price/newest sorting and safe matched-term highlighting.
- Search supports English, Nepali and Hindi, including curated Romanised Nepali/Hindi aliases. Devanagari fuzzy matching remains conservative until representative testing demonstrates acceptable quality.
- Semantic/AI, image and voice search, personalised ranking and recommendations remain later capabilities.
- Product comparison (up to three), guest/registered wishlist, product reviews and verified-purchase indicators.
- Product media galleries with responsive images, lazy loading and user-initiated video playback; no autoplay product videos.
- Clothing size charts first; saved measurements and recommendations later, with explicit privacy controls and deletion.
- Clear delivery, preorder, cancellation, returns, refunds and warranty terms.
- Accessibility and low-bandwidth behaviour must be included in design and testing.

### 7.2 Platform commitment

Required target ecosystem: Android, Apple iOS, Windows, macOS and HarmonyOS. The implementation strategy is:

1. Responsive website and PWA first.
2. Validate browser/PWA capabilities on representative devices and OS versions.
3. Build native applications progressively where PWA capability, platform policy, distribution or user demand requires them.
4. Keep a shared backend and versioned APIs; do not create separate business databases or independent business logic for each platform.

Platform support must be tested for authentication, payment flows, camera/barcode scanning, notifications, offline storage, file upload, deep links, browser security and accessibility. PWA/native capabilities differ by browser and OS. HarmonyOS devices and versions must be assessed individually, including environments without Google Mobile Services. Do not promise native feature parity before proof-of-concept testing. Windows/macOS may initially use browser/PWA access; dedicated native desktop applications require a separate business case.

The eventual staff/administrator application is separate from the customer shopping experience. It will provide role-based operational dashboards, scanning, task approvals, notifications and selected offline workflows. Start with a mobile-friendly staff web dashboard; native staff applications follow only when justified.

## 8. Commerce workflows

### 8.1 Product and catalogue lifecycle

Supplier data is imported or entered; product fields are validated; category attributes and variants are completed; costs and supplier evidence are attached; quality checks are completed where applicable; an authorised person reviews and publishes the product. Supplier feeds and AI-assisted cleaning must never silently overwrite approved prices or verified specifications.

### 8.2 Order lifecycle

A customer builds a cart; the server recalculates price, discount, delivery, stock and totals; customer confirms the order and selected payment/preorder terms; the system creates an order and reserves stock according to policy; payment/COD state is verified; staff receive picking/packing tasks; dispatch and courier events update the order; customer receives notifications; delivery and COD settlement are reconciled; returns/refunds/warranty claims follow their own authorised workflows.

Every transition must have explicit allowed states, actor permissions, timestamps, reasons and audit history. Duplicate submissions and webhook retries must not create duplicate orders, charges or stock movements.

### 8.3 Inventory, quality and warehouse

The system is designed for multiple warehouses, but launch starts with one verified storage location. Advanced features include bin locations, batch/lot tracking, serial numbers for applicable electronics, barcode/QR labels, picking routes, packing verification, dispatch, returns inspection, defect disposition and warehouse analytics. Offline warehouse actions may be queued and synchronised with conflict detection; the server remains authoritative. Offline financial settlement, refunds and privileged account changes are not allowed.

Product identification supports unique internal SKU per variant, barcode/QR, supplier codes and GTIN/EAN where available. Serial and batch tracking are configured by category, not forced on every item.

### 8.4 Pricing, discounts and deposits

Support variant-level pricing, scheduled prices, coupons, category/product eligibility, minimum order thresholds, usage limits, caps, campaign dates and margin guardrails. Pricing changes and major promotions require authorised approval. Preorders may require configurable fixed/percentage deposits or full payment; due dates, balance collection and refund terms must be clear and legally reviewed. No automatic non-refundable deposit assumption.

### 8.5 Returns, refunds and warranty

Customer requests are captured with evidence and order/item linkage. Eligibility is checked against published category-specific policies and applicable law. Staff review and approve outcomes. Partial returns are supported. Refund execution and financial adjustments require authorised human approval. Warranty claims retain product, supplier/manufacturer terms, proof of purchase, service history and outcome. AI may assist classification but cannot independently reject a claim.

## 9. Finance, accounting and tax

- Customer-facing transactions are primarily NPR.
- Supplier/import transactions may be NPR, INR or USD.
- Record FX rates and original currency per transaction.
- Build a finance dashboard first: sales, expenses, estimated/actual margin, inventory value, COD, gateway reconciliation, supplier costs and cash flow.
- Introduce double-entry accounting, accounts payable/receivable, bank reconciliation, financial statements and tax reporting in a controlled phase.
- Configure tax treatment based on verified registration status and Nepal requirements; do not assume VAT registration or a rate.
- Keep actual figures separate from estimates and AI forecasts.
- Accounting reports and records must reconcile with underlying orders, payment settlements, supplier invoices and expense evidence.
- A Nepal-qualified accountant must validate chart of accounts, invoice formats, tax treatment, retention and filing requirements before production accounting is relied upon.

## 10. Security, privacy and compliance

### 10.1 Security baseline

- Supabase Auth; secure session handling and account recovery.
- Staff RBAC with least privilege: owner, manager, inventory, order, support, accountant, marketing and other roles as approved.
- MFA/2FA for staff and sensitive actions; exact provider support to be tested.
- Server-side authorization for every privileged operation; hiding UI controls is not authorization.
- RLS enabled and tested for exposed Supabase tables.
- HTTPS, secure cookies/headers, CSRF protection where applicable, input validation and parameterised database access.
- Rate limits for login/OTP, checkout, search, uploads and public endpoints.
- Secrets stored outside Git and browser bundles. Supabase service-role keys and payment secrets are server-only.
- Audit sensitive access, changes, approvals, refunds, pricing, permissions, exports and security events.
- Logs must not contain passwords, OTPs, access tokens, payment secrets or unnecessary personal data.
- Dependency review, vulnerability handling, incident response and credential revocation.
- AI output is untrusted input and cannot bypass authorization, approval or audit controls.

### 10.2 Privacy

Collect only data needed for a stated purpose. Define retention periods, access permissions, marketing consent, opt-out, customer data requests and deletion/anonymisation handling after legal review. Saved body measurements are sensitive personal information in practice and require explicit purpose, restricted access, secure storage and user-controlled deletion. Do not use personal data for AI training or unrelated profiling without a lawful, transparent basis and appropriate consent.

### 10.3 Compliance management

The platform will track registration, tax, consumer, privacy, import, supplier, employment and other applicable obligations with checklists, source references, deadlines, documents, owners, review dates and audit history. AI may summarise official updates and flag potential impacts, but a qualified Nepal-based adviser or responsible human must verify applicability and decisions. This document is not legal or tax advice.

Priority validation before launch:
- Business registration, local/municipal requirements, PAN/VAT and invoicing.
- E-commerce registration/disclosure and consumer protection obligations.
- Privacy, messaging consent, retention and breach response.
- Product-specific standards, permits, labelling and restricted-goods rules.
- Importer-of-record arrangement, customs classification, duties, taxes and legal resale/document chain.
- Payment merchant onboarding and settlement.
- Labour, payroll and social-security obligations when staff are engaged.
- Landlord permission and lawful use of the proposed storage location.

## 11. AI and automation governance

AI is an assistant to authorised people, not an independent business owner.

### 11.1 Appropriate AI use cases

- Product description drafts, translations and attribute extraction.
- Search and product recommendations using real catalogue/availability data.
- Customer support suggestions and ticket classification.
- Demand, stock and delivery forecasting.
- Supplier/quality trend analysis.
- Report summaries and natural-language business questions.
- Document extraction, summarisation and missing-field detection.
- Compliance update triage against official sources.
- Workflow recommendations and operational anomaly alerts.
- Staff learning assistance using approved company knowledge.

### 11.2 Actions requiring human approval

- Product price, discount, promotion and margin-rule changes.
- Refunds, compensation, payouts, bank transfers and supplier payments.
- Financial journal corrections and settlements.
- Legal, tax, compliance and warranty decisions with material customer impact.
- Staff role, privileged access, ownership or security-setting changes.
- Deleting or altering order/financial records.
- Publishing sensitive or major customer-facing communications.
- Committing capital, placing supplier orders or expanding locations/franchises.

### 11.3 AI controls

Use permission-scoped tools, retrieval from approved sources, source/provenance display, output validation, budget limits, rate limits, audit logs and human review. Distinguish actual, estimated and predicted values. AI must not invent stock, product specifications, legal requirements, courier ETAs or payment status.

## 12. Infrastructure, environments and deployment

### 12.1 Hosting direction

- Provider preference: Hostinger only.
- Previous VPS subscription has expired; no active VPS is assumed.
- User's selected planning direction: Hostinger KVM 2, provisionally understood as 2 vCPU, 8 GB RAM and 100 GB NVMe. Confirm exact current plan specifications, region, renewal price, tax, backup features, bandwidth and checkout total before purchase.
- Planned VPS payment horizon: 24 months, with an approximate upfront affordability ceiling of USD 216. This is a budget constraint, not a verified current offer or quote.
- Operating system: Ubuntu 24.04 LTS.
- VPS is for the Next.js application and supporting runtime services; Supabase remains managed PostgreSQL/Auth; R2 remains object storage.
- Cloudflare Free is the initial DNS/CDN/security plan. DNS changes happen only when deployment is ready.
- Domain is at Hostinger and is not yet connected to an active VPS.
- No recovery of old VPS files is required; project source of truth is GitHub.

### 12.2 Development workflow

The developer currently works from an Android phone and does not plan to buy a laptop for this project now. GitHub Codespaces is the planned cloud development environment. GitHub Free is in use; Codespaces usage may incur charges beyond included allowance and must be monitored. Keep work small and mobile-friendly.

Environments:
- Development: Codespaces/local-compatible configuration and isolated test services.
- Staging: separate credentials, database and storage; automatic deployment after tests where configured.
- Production: manual approval before release, migration and deployment.
- No production customer data in development or staging.

### 12.3 CI/CD

- GitHub is the source-of-truth repository.
- Pull-request-based changes and reviewable commits.
- Strict TypeScript, ESLint, Vitest and Playwright.
- Dependency/security checks.
- Build and migration validation.
- Staging deployment and smoke tests.
- Manual production approval.
- Backups and migration review before production schema changes.
- Rollback plan for application and database compatibility.
- Do not assume GitHub Free branch protection/ruleset features; verify current repository plan capabilities and use available controls.

### 12.4 Reverse proxy and server operations

Choose Caddy or Nginx after comparing certificate automation, configuration simplicity, observability and operational familiarity. Harden SSH access, use keys, disable password/root SSH login after confirming recovery access, configure firewall, automatic security updates with controlled reboot policy, process supervision, disk monitoring and restricted admin access. The VPS must not store secrets in the repository.

## 13. Backups, observability and disaster recovery

### 13.1 Backup policy target

- Daily database backups with independent encrypted copies.
- Point-in-time recovery if the selected Supabase plan supports it and the cost is acceptable.
- Independent backup destination in Cloudflare R2 or another separately controlled storage location.
- Product media and business documents included in a documented backup policy.
- Initial retention target: 30 days.
- Backup access restricted and tested.
- Monthly restoration test with recorded results.
- Never treat a backup job's “success” status as proof of recoverability.

### 13.2 Recovery objectives

- Target RPO: up to one hour only if PITR or equivalent frequent recovery is actually enabled and verified. Otherwise document the real backup interval and expected data loss.
- Target RTO: eight hours as an engineering goal, not a guarantee.
- Recovery plan covers VPS replacement, application redeploy, database restore, media restore, DNS/domain access, secrets rotation and customer/business communications.
- Failover and multi-region recovery are future options, not launch promises.

### 13.3 Monitoring

Start with cost-conscious uptime, server, application, database, disk, TLS, backup and security monitoring. Add structured logs, metrics and traces as operational complexity grows. Alerts must be actionable, deduplicated and routed to responsible people. Avoid collecting sensitive payloads in logs.

## 14. Performance, accessibility and SEO

Performance is a product requirement. Targets under representative field/test conditions:
- Largest Contentful Paint (LCP): at or below 2.5 seconds.
- Interaction to Next Paint (INP): at or below 200 ms.
- Cumulative Layout Shift (CLS): at or below 0.1.
- Typical internal API response target: at or below 300 ms for ordinary requests under expected load, excluding external-provider latency.

These are targets, not guarantees on every device/network. Measure real-user performance and test low-end Android devices and slower connections.

Media strategy:
- Accept original product images up to a configured 10 MB limit after security validation.
- Preserve originals; generate responsive WebP/AVIF derivatives where supported.
- Use appropriately sized listing/detail/thumbnail images, lazy loading and CDN caching.
- Product videos are optional, limited initially to one per product and never autoplay.
- Initial category image limits: clothing up to 8; electronics/mobile accessories up to 6; household up to 6; overall configurable minimum 1 and maximum 10.
- Use upload type/size validation, malware scanning where available, signed/scoped upload access and safe metadata handling.

SEO:
- Technical SEO, sitemap, robots, canonical URLs, structured data and redirects.
- Multilingual URLs and correct hreflang for Nepali, English and Hindi.
- Search Console and analytics integration after privacy review.
- CMS for pages, blogs, buying guides and campaign landing pages.
- AI SEO/content suggestions require review; no mass-generated low-quality pages or unverified product claims.

## 15. Business capability roadmap

The approved vision is broad. Delivery is staged so that the first release remains achievable.

### Stage A — Launch-critical commerce foundation

- Responsive storefront and PWA baseline.
- Customer accounts and guest checkout.
- Product catalogue, categories, variants, SKU and product media.
- NPR pricing; supplier cost capture in NPR/INR/USD.
- Cart, checkout, orders and server-side validation.
- COD plus only those digital payment methods with approved merchant accounts and verified integrations.
- One warehouse/storage location, stock ledger, reservations and low-stock alerts.
- Supplier records, purchase records and basic landed-cost capture.
- Manual courier workflow, delivery zones, tracking references and COD reconciliation.
- Basic returns/cancellation request handling with human review.
- Admin dashboard with role-based access.
- Nepali/English/Hindi content framework (launch translations prioritised by business readiness).
- Transactional notifications through verified providers.
- SEO foundations, security, monitoring, backups and restore test.
- Basic reports and operational runbooks.

### Stage B — Operational maturity

- Advanced PIM, bulk CSV import/export and supplier catalogue feeds.
- Quality inspection, defects and supplier scorecards.
- Advanced warehouse picking/packing, barcode/QR and returns processing.
- Multiple courier partners, automated tracking and COD settlement reconciliation.
- Customer reviews, wishlists, comparisons, loyalty points and coupons.
- Helpdesk, centralised support, CRM and customer communication history.
- Returns, warranty and after-sales service workflows.
- Double-entry accounting, expenses, supplier payable/receivable and tax reporting after accountant validation.
- Advanced dashboards, scheduled reports, CMS, multilingual SEO and marketing workflows.
- Staff roles, approvals, document management and compliance reminders.

### Stage C — Intelligence and automation

- AI search, recommendations and customer assistance.
- AI product content and document extraction.
- Forecasting for demand, inventory, delivery and cash flow.
- AI support triage and staff knowledge assistant.
- Workflow engine and approved automation.
- Quality/fraud anomaly detection and operational insights.
- Strategic planning, scenario modelling and executive reporting.
- AI-assisted compliance monitoring using official sources.

### Stage D — Expansion and platform ecosystem

- Additional warehouses and branches.
- Supplier portal and customer self-service portal enhancements.
- Staff mobile application.
- Native Android and iOS applications, then Windows/macOS/HarmonyOS solutions as feasibility and demand are proven.
- Public developer portal, sandbox, SDKs and partner integrations.
- Franchise/partner management if the business model changes and owner approves.
- Advanced multi-region disaster recovery if scale and budget justify it.

Stages are indicative capability groupings, not promises that every listed item ships in one release. Each stage requires scoped backlog, estimates, acceptance criteria, cost review and explicit approval.

## 16. Key risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope too large for initial budget/team | Keep launch-critical scope small; defer advanced modules behind gates. |
| Importer-of-record arrangement is legally unclear | Obtain Nepal legal/accounting/customs advice and validate invoice/title/tax chain before importing. |
| Payment gateway merchant access unavailable | Verify eligibility and official onboarding early; retain COD/manual bank reconciliation fallback. |
| Courier API or coverage unavailable | Begin with manual dispatch/tracking and reconcile COD; integrate only verified partners. |
| Platform differences, especially HarmonyOS | Browser/PWA baseline, device matrix and proof-of-concept before native commitments. |
| AI invents or misinterprets business data | Ground in approved records, show sources, validate outputs and require human approval. |
| Incorrect pricing, stock or payment state | Server-side validation, DB constraints, idempotency and reconciliation. |
| VPS failure or data loss | Independent backups, tested restoration and documented recovery. |
| Privacy/security breach | Least privilege, RLS, MFA, rate limits, secure logs, incident response and periodic review. |
| Financial reports are inaccurate | Double-entry accounting, immutable audit trail and accountant validation. |
| 90-day launch target becomes unrealistic | Treat it as conditional; prioritise legal, supplier, payment, courier and QA readiness over date. |
| Operating solely from Android limits development workflow | Use Codespaces, small PRs, automated checks and reproducible cloud tooling; monitor usage cost. |

## 17. Cost and procurement framework

Do not treat any provider price in old discussions or plan listings as a current quote. Before purchase, verify the Hostinger checkout total for the chosen 24-month KVM 2 plan, renewal price, data-centre region, bandwidth, backups and included support. Keep the upfront VPS cost within the stated approximate USD 216 ceiling unless the Business Owner explicitly revises it.

Recurring cost model must separately list:
- Domain renewal.
- Hostinger VPS and renewal.
- Supabase plan, database/PITR and egress.
- Cloudflare R2 storage/operations/egress.
- Email, SMS OTP and WhatsApp provider fees.
- Payment gateway transaction fees and settlement charges.
- Courier charges and COD fees.
- Monitoring, backups and security tools.
- GitHub/Codespaces usage.
- AI API usage and model costs.
- Legal/accounting advice and business compliance costs.

Use free tiers where safe and sustainable, but do not rely on a free tier for critical production recovery without checking limits. No paid service is activated without cost and owner approval.

## 18. Open decisions and verification register

The following are deliberately not invented by this document and must be resolved before the relevant implementation:

1. Exact Hostinger KVM 2 checkout plan, region, price, renewal and backup terms.
2. Supabase project region, plan, quotas, PITR availability and cost.
3. Caddy versus Nginx.
4. Final database schema and RLS policy matrix.
5. Merchant eligibility, official API/QR capabilities, fees, callbacks, refunds and settlement for eSewa, Khalti, IME Pay, ConnectIPS and the selected bank-transfer process.
6. Bank transfer verification process and business bank account.
7. Courier partners, coverage, rates, COD remittance, tracking and API access.
8. SMS, email and WhatsApp provider and approved templates.
9. Legal treatment of supplier-directed dispatch through a Nepal-authorized import freight company, including importer-of-record, customs declarant, title/invoice/tax chain and storage premises.
10. Business registration, PAN/VAT, e-commerce compliance and category-specific product requirements.
11. Final return, cancellation, exchange, refund, warranty and preorder terms.
12. Exact launch language coverage and translation responsibility.
13. Platform/device test matrix, including HarmonyOS variants and native-app distribution strategy.
14. Codespaces usage budget and workflow.
15. Actual backup retention, RPO/RTO achievable with selected plans.
16. Detailed launch MVP backlog, estimates and acceptance criteria.
17. Whether and when to implement native staff applications, public developer portal, franchise capabilities and advanced HR/accounting.

Each resolved item must be entered in `DECISIONS.md` with date, status, rationale, alternatives, cost/security/data impact and approver.

## 19. Architecture acceptance criteria

Phase 2 is ready for formal approval when the Business Owner confirms:

- The architecture and modular-monolith direction.
- The staged launch-versus-future scope.
- The data, money, inventory and order integrity rules.
- The security, privacy and AI approval boundaries.
- The hosting, development and deployment approach.
- The cross-platform commitment and its feasibility caveats.
- The external integration strategy and manual fallbacks.
- The unresolved verification list and cost-control approach.

Approval of this document authorises preparation of Phase 3 database/backend design only if the Business Owner explicitly says to proceed to Phase 3. It does not authorise VPS purchase, DNS changes, production deployment, merchant-account changes or any financial/legal commitment.

## 20. Next phase

**Phase 3 — Database and Backend Design** should produce:
- Domain model and entity relationship diagram.
- Table definitions and data types.
- Primary/foreign keys, constraints and indexes.
- RLS policy matrix.
- Inventory and financial ledger design.
- Order/payment state machines.
- API contracts and error conventions.
- Migration strategy and seed/test data.
- Security and automated test plan.

No production infrastructure or customer-facing application changes are required to complete the Phase 3 design artifact.


## Future conditional verified-business marketplace-seller capability (disabled at launch)

The initial launch operating model remains NollyJolly's own single-vendor retail operation. Marketplace capability remains part of the planned product, default OFF. Phase 3 must first receive a controlled schema-readiness impact assessment and coordinated amendment; complete seller onboarding, listing, order, settlement and dispute workflows are a later implementation milestone. The master switch can activate the complete capability without a code change only after those workflows are built and tested. It must remain disabled and inaccessible to applicants, customers and sellers until the Business Owner has obtained qualified Nepal legal advice, completed all required government registration/listing/authorisation and tax/compliance steps, approved the marketplace-seller agreement and operating policies, and explicitly authorised activation. No marketplace-seller onboarding, seller product publication, seller checkout or seller settlement is permitted before that gate.

If activated after those gates, the intended commercial model is a managed marketplace/intermediary arrangement inspired by common marketplace settlement practice:
- Only Nepal-registered businesses that pass documented verification may apply. Verify legal identity, business registration, PAN, VAT registration where applicable, authorised representative, verified bank account and other documents required by current Nepal law and NollyJolly policy. Record status, reviewer, evidence, decision and expiry/reverification requirements. Application is not approval.
- The marketplace seller proposes product information and selling price. NollyJolly reviews and approves the product, disclosures, evidence and proposed price before publication. The owner may reject or suspend listings for legal, safety, authenticity, customer-trust, quality or commercial reasons.
- The marketplace seller remains responsible for product accuracy/legality, stock and fulfilment commitments, warranties and its contractual/statutory duties. NollyJolly retains its own statutory platform/intermediary, payment-handling, disclosure and customer-support responsibilities; contracts cannot waive customer rights.
- Customer checkout and payment collection are handled by NollyJolly through payment methods and merchant arrangements expressly authorised for this future model. Funds must be recorded and reconciled by order, marketplace seller, provider and settlement batch. Do not assume existing single-vendor merchant accounts may lawfully receive or hold seller funds; obtain written provider/bank and Nepal legal/accounting confirmation first.
- NollyJolly deducts the commission and only other clearly disclosed, contractually agreed and legally permissible fees/adjustments. The six open decisions must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification plus the exact required government registration, listing, licence or authorisation.
- Marketplace-seller payouts go only to the marketplace seller's verified nominated bank account after delivery, return/refund, dispute and reconciliation rules permit release. Provide auditable statements showing gross customer amount, discounts and funding party, commission, taxes/fees/adjustments, refunds/chargebacks, holds, net payable, payout reference and status. Corrections require immutable audit evidence and authorised review.
- The Business Owner controls marketplace-seller approval, commission terms, listing approval, suspension, payout policy and exceptions. Role-based access, maker/checker or documented compensating review, immutable financial evidence and dispute handling are required.
- Before activation, complete legal classification and registration analysis, marketplace-seller agreement, consumer disclosures, provider approval, safeguarding/settlement/accounting design, tax/invoice treatment, privacy/data-sharing terms, returns/refunds/disputes, product compliance, logistics/fulfilment responsibilities, audit controls and end-to-end test plan. Qualified Nepal counsel and relevant authorities must confirm the regulatory category and permissions.

This is a future planning requirement, not a statement that NollyJolly is currently registered, authorised, licensed or operating a marketplace. It does not authorise implementation or activation. The single-vendor launch scope and existing approval gates remain unchanged.
