# NollyJolly — Proposed Release-Priority Matrix

**Status:** Updated working release-planning proposal — owner scope directions recorded; final release-band acceptance remains pending  
**Prepared:** 20 December 2026  
**Baseline:** Current 41-row Requirements Traceability Matrix and owner scope directions recorded through PR #47  
**Launch model:** Nepal-focused single-vendor retail at initial launch. Marketplace capability remains part of the planned product, default OFF and unavailable until its complete implementation and all external/operational gates are satisfied.

## 1. Purpose and decision boundary

This matrix translates the existing 41 requirement rows into domain-level release-planning groups. It is intended to help the Business Owner decide what belongs in the initial single-vendor release, what must be a legal/security/operational release gate, and what should be considered for a later release.

This is **not** an audit area, an implementation plan, a scope reduction, or an approval to begin coding. It does not replace the Requirements Traceability Matrix, approved Phase 1–3 decisions, Release Readiness Gate, or external legal/provider evidence. No requirement is deleted, waived, or downgraded by inference.

## 2. Proposed priority bands

| Band | Meaning | Approval rule |
|---|---|---|
| **G — Pre-implementation / pre-launch gate** | External evidence, legal/business readiness, security/privacy controls, operational capability or acceptance evidence that must be resolved before the affected design, implementation or public launch. A gate is not necessarily a feature to build. | Must be evidenced and accepted by the named authority before the relevant activity. |
| **L1 — Initial single-vendor release candidate** | Minimum capability needed to operate the approved single-vendor retail model safely and deliver its customer promise. | Proposed only; Business Owner must confirm the minimum scope and acceptance criteria. |
| **L2 — Later-release candidate** | Enhancement or broad capability that may be deferred without changing the approved single-vendor business model, subject to legal and operational constraints. | Business Owner must explicitly approve deferral and sequencing. |
| **F — Future separately gated capability** | Capability explicitly outside the initial single-vendor release and disabled until a separate legal/provider/design/owner activation gate is satisfied. | No implementation, onboarding, transaction or activation before all gates and explicit approval. |

A requirement may contain more than one sub-capability. Where that is true, the table proposes a split at the capability level rather than treating the entire requirement row as launch-critical or deferrable.

## 3. Domain-level proposal

| Domain | Requirement coverage | Proposed treatment | Dependencies and unresolved conditions |
|---|---|---|---|
| Business identity, registration and public listing | BIZ-001; LTI-006 | **G + L1.** The single-vendor business identity and customer-facing disclosures are launch foundations; registration, permitted activities, Department listing and required updates are pre-trading gates. | Registration, PAN/VAT, business bank account, e-commerce listing, public business details and legal update procedures require actual evidence. |
| Product catalogue and compliance | BIZ-002; BIZ-004; LTI-005 | **L1 + G.** A controlled catalogue and accurate product/SKU data are core. Supplier/importer/title/customs/product-category evidence is a gate before purchasing, importing, listing or selling affected goods. | Every launch SKU needs accurate product, origin, safety/authenticity, warranty and price evidence. Supplier dispatch through a Nepal-authorised freight company does not by itself settle importer-of-record, title or tax treatment. |
| Pricing, landed cost and promotions | BIZ-003 | **L1 for approved price, landed-cost and margin controls; L2 candidate for advanced campaign mechanics.** | Actual supplier, import, courier, tax and payment costs are needed. Owner approval is required for pricing formulas, discount limits and campaign rules. No commercial formula is inferred here. |
| Procurement and inventory | BIZ-005 | **L1.** Stock, preorder, reservations, purchase orders, goods receipt, damaged/quarantined stock and auditable movements support the retail model. | Audit Area 14 recorded a missing explicit CHECK requirement for `goods_receipts.receipt_state` in the data dictionary/constraint catalogue. Resolve through controlled Phase 3 follow-up before implementation; do not silently amend the approved baseline. |
| Search and product discovery | BIZ-007 | **L1 for the owner-approved advanced conventional catalogue search** (Nepali, Hindi and English; Romanised Nepali/Hindi aliases; autocomplete, typo tolerance, public catalogue fields, combined filters, relevance/price/newest sorting, matched-term highlighting and no-result recovery). **L2/F** for semantic/AI, image/voice search, personalisation, recommendations, wishlist and comparison as separately specified capabilities. | Use PostgreSQL full-text search plus `pg_trgm` in the existing database; no external search provider for the small initial catalogue. Apply conservative Devanagari fuzzy rules and validate language quality. See [BIZ-007 Advanced Catalogue Search Specification](business/BIZ_007_ADVANCED_CATALOGUE_SEARCH_SPEC.md). |
| Customer identity, profile and checkout | BIZ-006; BIZ-008; LTI-002 | **L1 + G.** Guest/registered customer access, safe address handling, cart, server-side quote/repricing, stock validation and idempotent order placement are core. Authentication design is gated. | Phase 4 implementation has not started; preparation documentation is available in `docs/authentication/PHASE_4_AUTHENTICATION_PREPARATION.md`. D-005 records the approved baseline as Supabase Auth with phone OTP and email, plus optional Google sign-in. LTI-002 requires written legal/security/provider disposition before finalising the password/passwordless policy or detailed authentication design; passwordless-first remains a proposal. |
| Payments, invoices and financial reconciliation | BIZ-009; BIZ-012; LTI-001; LTI-004 | **G + L1.** Payment collection, receipt/invoice, refunds, settlement and accounting evidence are launch-critical business controls. | B-009 payment-method scope is approved, but merchant eligibility, QR flows, fees, settlement, refunds and provider/bank approvals are unverified. LTI-001 COD customer-payment versus courier-remittance semantics remain blocked pending written Nepal counsel/accountant advice and an owner-approved coordinated Phase 3 amendment. LTI-004 invoice and tax treatment requires accountant confirmation. Audit Area 14's expired-payment-attempt terminal rule also remains a controlled Phase 3 follow-up. |
| Delivery, courier and fulfilment | BIZ-010; LTI-001; LTI-005 | **G + L1.** Delivery zones, charges, dispatch, tracking, proof of delivery, failed delivery and COD settlement are core operating capabilities. | Courier coverage, rates, contracts, COD collection evidence, remittance SLA, liability and agency status must be verified. A delivery event alone is not proof of COD collection. |
| Returns, refunds, warranty and grievances | BIZ-011; LTI-003; LTI-004; LTI-005 | **G + L1.** Customer remedies, returns/refunds and a functioning grievance process are required before public trading. | Counsel/accountant must confirm policy, statutory timelines, invoice/receipt and refund handling. Business and Department grievance clocks must remain distinct. |
| Owner/admin controls and staff permissions | BIZ-013; SEC-001–SEC-004 | **G + L1 for minimum owner/admin authority, least privilege, audit and approval controls; L2 candidates for broader HR/staff lifecycle and advanced dashboards.** | F-12 remains open: exact grants/scopes, role bundles, delegation, emergency access and route-to-policy/test evidence are not final. Do not infer staff roles or permissions. |
| Customer and operational notifications | BIZ-014 | **L1 for essential transactional/service notifications; L2 candidate for promotional automation and advanced preference/frequency features.** | Provider selection, consent, templates, language, quiet/frequency rules, cost limits and delivery-failure handling need release-level decisions. |
| Customer support, FAQs, reviews and community | BIZ-015; LTI-003 | **G + L1 for customer support and grievance handling; L2 candidates for human-authored/moderated product Q&A, reviews, UGC/community and live assistance. AI-grounded answer generation is separately classified F in DB-227 and remains disabled until its AI governance, source-grounding, privacy, security and human-escalation controls are approved.** | Two-person support coverage and approved operating hours must be realistic. Reviews/community features need moderation, appeals, privacy and abuse controls. |
| SEO, marketing and growth | BIZ-016 | **L1 candidate for basic discoverability and truthful product metadata; L2 candidates for advanced feeds, campaigns, referrals, social automation and abandoned-cart recovery.** | Approve marketing consent, tracking minimisation, channel cost and campaign rules before enabling each capability. |
| AI and autonomous assistance | BIZ-017 | **L2 candidate.** | Each agent requires a separate data, permission, prompt-injection, evaluation, failure, cost and human-approval design. No autonomous money, access, legal or production action. |
| Analytics and business reporting | BIZ-018 | **L1 candidate for minimum owner-operational reporting; L2 candidates for advanced BI, forecasting, broad exports and customer analytics.** | Define trusted metrics, calculation rules, privacy filtering, export permissions and operational value before expanding. |
| Future enterprise modules | BIZ-019 | **L2 candidate / roadmap only.** | HR/payroll, recruitment, fleet, multiple locations, contracts, insurance and expanded compliance need separate business cases and module designs. They are not assumed initial-release scope. |
| Privacy and customer data rights | BIZ-020; PRIV-001 | **G + L1.** | Retention, consent, cross-border processing, deletion, legal holds and customer-rights workflows need legal/provider confirmation and complete operational/API design. Dedicated customer-rights routes and acceptance evidence remain gaps. |
| Architecture and environments | ARCH-001; ARCH-002 | **G.** | Verify provider plan, region, pricing, environment separation, secrets, backups, migration/release and rollback design before purchase or provisioning. No infrastructure is currently authorised. |
| Operational resilience and support readiness | OPS-001–OPS-003 | **G.** | Named two-person responsibilities, incident response, backup/restore, provider continuity, support hours, recovery evidence and rehearsal must be demonstrable before launch. Planned RPO/RTO values are not measured results. |
| Quality, accessibility and performance | QA-001–QA-003 | **G.** | Approve measurable acceptance criteria, device/network populations, thresholds and test evidence. F-20 remains open; planned test specifications are not executed or passed results. |
| Marketplace-seller capability | BIZ-FUTURE-SELLER; LTI-007 | **F — not part of initial single-vendor trading; included in the planned product roadmap.** Phase 3 follow-up must make the logical design schema-ready after a complete impact assessment and coordinated amendment. Seller onboarding, seller listings, seller order operations, payouts and disputes are a later implementation milestone and must remain dark/unavailable until built, verified and legally/provider-authorised. The one master switch is a no-code activation control only after the complete feature exists. | Seller identity/ownership, tenant-safe RLS, seller/order attribution, financial segregation, commission, settlement, refunds/disputes, audit, privacy, APIs and tests require a coordinated design. Legal classification, government authorisation, written bank/provider fund-flow approval, seller agreements, customer disclosures and all six commercial decisions remain gates. Do not build a large untested marketplace codebase before validating the single-vendor shop. |

### Owner direction of 22 December 2026

- DB-141, DB-143, DB-146 and DB-149: the first release requires only the minimum controls (basic access limits, incident plan and key alerts). Advanced and AI-assisted features come later.
- DB-142: all of its export governance is required at first release. Broad export features remain an L2 candidate.

Punam agreed to this direction on 22 December 2026, as confirmed by the other Business Owner.

This does not accept the other proposed release bands or close any gate.

## 4. Coverage and interpretation

The proposal accounts for all 41 current requirement rows:

- Business: BIZ-001–BIZ-020 plus BIZ-FUTURE-SELLER (21 rows).
- Architecture: ARCH-001–ARCH-002 (2 rows).
- Security: SEC-001–SEC-004 (4 rows).
- Privacy: PRIV-001 (1 row).
- Operations: OPS-001–OPS-003 (3 rows).
- Quality: QA-001–QA-003 (3 rows).
- Legal/technical impact: LTI-001–LTI-007 (7 rows).

This grouping is not a substitute for the row-level traceability matrix or the 135 planned test-row definitions. It does not imply every row is fully designed, accepted or release-ready.

## 5. Owner review and release-plan disposition

The Business Owners have already issued the scope directions recorded in PR #47. This matrix translates those directions into proposed release bands; the following operational choices still need a recorded release-plan disposition:

1. Whether the proposed G, L1, L2 and F bands are accepted, changed or rejected.
2. The minimum feature set within mixed rows (especially search/discovery, admin, notifications, support/community, marketing and analytics).
3. Which payment methods are enabled at initial launch after provider/bank verification; the approved B-009 scope must not be silently narrowed.
4. The operating capacity, support hours, supplier/import model, courier coverage and budget that the first release must support.
5. The measurable acceptance criteria and evidence required for every L1 capability and G gate.
6. Which L2 candidates should be sequenced first after the single-vendor release, with separate estimates and approvals.

**Approval record:** The underlying scope directions are recorded as owner decisions. The release bands and sequencing in this matrix remain a proposal until the Business Owners accept the final release plan. This distinction does not reopen the already-issued scope decisions.

## 6. Non-negotiable boundaries

- The approved Phase 1–3 decisions remain unchanged.
- Phase 4 implementation remains not started; preparation documentation is available in [Phase 4 Authentication & Accounts Preparation](authentication/PHASE_4_AUTHENTICATION_PREPARATION.md). D-005's approved channel baseline remains Supabase Auth with phone OTP and email, plus optional Google sign-in; the password/passwordless policy remains subject to LTI-002.
- F-01–F-21 remain open; F-12 and F-20 remain deliberately open.
- LTI-001–LTI-007 and all external evidence gates remain open/conditional.
- No test is represented as executed or passed.
- No requirement is removed, waived or downgraded by inference.
- No application code, SQL, migrations, integrations, infrastructure, provider configuration, deployment or launch work is authorised.

## Update, 26 December 2026 (proposed for acceptance at Stage 6 sign-off)

This update controls over the rows above where they differ.

- **First release:** product reviews, product questions, wishlist, comparison (D-017, D-018); first-order coupon and bundles (D-026); card payment added to the approved methods (D-020); order messages by email, SMS and WhatsApp (D-027); the reports in Phase 14 (D-028).
- **Payment methods:** each is switched on only after approval. COD stays blocked pending advice.
- **Later:** community features, AI assistance, referrals, abandoned-cart messages, enterprise modules.
- **Separately gated:** marketplace sellers.
