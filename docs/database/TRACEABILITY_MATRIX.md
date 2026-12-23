# NollyJolly — Phase 3 Decision Traceability Matrix

**Phase:** 3 — Database and Backend Design  
**Status:** Approved Phase 3 design traceability register — Business Owner approval recorded 18 December 2026  
**Source of approved requirements:** PHASE_3_DECISION_HISTORY.md

## 1. Purpose

This matrix connects the 230 approved Phase 3 decision records to the current technical design pack. It prevents an approved requirement from being lost, duplicated or silently contradicted during schema/API design.

The historical record preserves the original discussion and decisions. The specifications below translate those requirements into the Business Owner-approved logical technical design. A requirement being listed here does not mean every future feature is launch scope or that its implementation is approved.

## 2. Coverage by decision range

| Decision IDs | Requirement area | Primary design documents | Current design coverage |
|---|---|---|---|
| DB-001–DB-009 | PostgreSQL/Supabase, identity, region/environments, customer/staff roles, variant sizing, RLS and layered security | DOMAIN_MODEL, SCHEMA_CATALOG, CORE_COMMERCE_DATA_DICTIONARY, ACCESS_CONTROL_RLS | Core platform and identity model drafted; 99 launch-support table definitions are mapped across schema, dictionary and RLS assignment. DB-007 RLS matrix and DB-008 API/workflow contracts were explicitly approved as design specifications by the Business Owner on 18 December 2026; implementation security and contract tests remain future gates. |
| DB-010–DB-018 | Product measurement charts, categories, attributes, AI content review, catalogue permissions, landed-cost pricing, promotions, inventory and procurement | DOMAIN_MODEL, SCHEMA_CATALOG, CORE_COMMERCE_DATA_DICTIONARY, ACCESS_CONTROL_RLS, COMMERCE_WORKFLOWS | Launch catalogue, variant, size chart, pricing, supplier, PO, receipt and inventory structures drafted. AI/catalogue administration detail remains staged. |
| DB-019–DB-048 | Order processing, cancellation/change requests, tracking, notifications, returns/refunds, warranty, recall, complaints, accounts, identity recovery, addresses, guest checkout, invoices, partial fulfilment, delivery exceptions and product safety | COMMERCE_WORKFLOWS, CORE_COMMERCE_DATA_DICTIONARY, API_CONTRACTS, ACCESS_CONTROL_RLS, INTEGRATIONS_STORAGE_TESTING | Core order/payment/fulfilment/return and guest-access designs drafted. Legal policy matrix, invoice/tax rules, courier mapping and several product-safety case details require further specifications and professional verification. |
| DB-049–DB-062 | Product/document authenticity, safety, origin, supplier compliance and supplier performance controls | SCHEMA_CATALOG, CORE_COMMERCE_DATA_DICTIONARY, INTEGRATIONS_STORAGE_TESTING | Supplier/document/provenance foundations identified. Detailed evidence catalogues, recall/compliance workflows and supplier scorecards remain staged design work. |
| DB-063–DB-096 | Supplier payables, accounting, tax, expenses, cash flow, profitability, budgets, assets, HR, payroll, leave, training, safety, recruitment, fleet, locations, contracts, insurance, compliance, risk and continuity | SCHEMA_CATALOG, DOMAIN_MODEL, ACCESS_CONTROL_RLS, INTEGRATIONS_STORAGE_TESTING | Future module groups identified. Detailed schemas/workflows are not launch-critical and require dedicated module specifications, legal/accounting validation and scope approval. |
| DB-097–DB-118 | Knowledge, projects, meetings, unified communication, documents, notifications, BI, AI automation/control, AI providers, hybrid AI, security, backups, multi-currency, legal records, schema organisation, IDs, time, languages, media, data lifecycle and audit | DOMAIN_MODEL, SCHEMA_CATALOG, ACCESS_CONTROL_RLS, INTEGRATIONS_STORAGE_TESTING | Shared foundations and governance boundaries drafted. Detailed enterprise/AI records and operating workflows remain staged. |
| DB-119–DB-149 | Configuration, bulk import/export, performance, migrations, testing, resilience, integration security, rate/resource limits, classification, master data, search, jobs/events, concurrency, integrity, archive, schema governance, zero trust, privacy, consent, data rights, retention, access/export governance, incident response, cross-border transfers, vulnerabilities, permissions, recovery, schema evolution and observability | SCHEMA_CATALOG, ACCESS_CONTROL_RLS, INTEGRATIONS_STORAGE_TESTING, SECURITY.md | Core technical controls and migration/test/backup strategy drafted. Exact operational thresholds, legal retention/transfer rules and provider-specific settings remain open. |
| DB-150–DB-170 | AI-recommended maintenance, cost/scaling governance, external service resilience, job orchestration, financial reconciliation, reporting, audit evidence, disaster recovery, degraded operation and API lifecycle/security | COMMERCE_WORKFLOWS, API_CONTRACTS, INTEGRATIONS_STORAGE_TESTING, ACCESS_CONTROL_RLS | Architectural patterns and boundaries drafted. Detailed job catalogue, reporting metric definitions, incident playbooks and provider contracts remain staged. |
| DB-171–DB-200 | AI-agent permissions, failures, evaluation, cost, decision governance, coordination, memory, learning, control room, provider continuity, evidence, fairness, prompt injection, AI engineering/database access, provider security, recommendations, content, 24/7 continuity, accountability, lifecycle, experiments, strategy, forecasting, inventory, marketing, support, suppliers and BI | ACCESS_CONTROL_RLS, DOMAIN_MODEL, SCHEMA_CATALOG, API_CONTRACTS, INTEGRATIONS_STORAGE_TESTING | Governance principles and future entity groups identified. Each agent and AI capability needs a separate data/API/security/evaluation specification before implementation. |
| DB-201–DB-230 | Loyalty, fraud, recommendations, search, retention, personalisation, accessibility, SEO/AI search, wishlist/comparison, bundles, gift cards, subscriptions, referrals, surveys, UGC/community, live assistance, household sharing, location, order history, notifications/fatigue, abandoned cart, availability/preorders, pricing, promotions, reviews, Q&A, comparison, wishlist and gift orders | SCHEMA_CATALOG, DOMAIN_MODEL, COMMERCE_WORKFLOWS, API_CONTRACTS, ACCESS_CONTROL_RLS | Future module table groups and shared controls identified. Detailed schemas and workflows are staged by release priority; not all are launch scope. |

## 3. Decisions requiring explicit closure

| Decision | Current state | Closure required |
|---|---|---|
| DB-007 — RLS policy matrix | Specified in ACCESS_CONTROL_RLS.md across all 99 dictionary tables, with direct-client grant outcomes, server/worker paths, safe projections and negative-test requirements; design approved 18 December 2026 for 93 tables and 22 December 2026 for 6 additions; later implementation security tests remain required |
| DB-008 — API/workflow contracts | Specified in API_CONTRACTS.md and COMMERCE_WORKFLOWS.md, including canonical quote/order identifiers, atomic checkout, state projections and endpoint mapping; design approved 18 December 2026; later implementation contract tests remain required |
| DB-003 — Mumbai region | Planning choice | Verify actual region availability and plan constraints at Supabase project creation |
| DB-016/DB-017/DB-224/DB-225 — pricing/promotions | Business direction approved; formulas/thresholds not final | Validate landed-cost inputs, margin rules, discount caps, rounding and approval matrix |
| DB-023 and related returns/warranty decisions | Business requirement approved | Nepal legal review of category-specific rights, return/refund/warranty policy and customer wording |
| DB-035 and financial document decisions | Requirement approved | Nepal accountant/legal review of invoice/receipt/credit-note fields, numbering, tax and retention |
| DB-031/DB-218 — location | Requirement approved | Verify map provider coverage, accuracy, costs and data-protection requirements |
| DB-032/DB-033 — phone OTP/recovery | Requirement approved | Verify Supabase/provider capabilities, Nepal delivery reliability, cost, rate limits and recovery |
| DB-018/DB-199 — procurement/import | Requirement approved | Verify supplier, importer-of-record, customs/title/invoice and accounting evidence chain |
| DB-021/DB-153 — courier | Requirement approved | Select courier and verify tracking/COD API, coverage, rates and manual fallback |
| DB-022/DB-220/DB-221 — notifications | Requirement approved | Select provider(s), verify templates/consent, costs, delivery status, quiet hours and failure fallback |
| DB-147/DB-158 — backup/DR | Requirement approved | Verify actual Supabase/R2 plan capabilities, retention, cost and restore path |
| DB-208 — search/AI crawler policy | Requirement approved | Verify current crawler behaviour, Merchant Center eligibility, legal and privacy constraints |

## 4. Coverage rules

- Every DB decision remains preserved in the historical record; this matrix does not replace the decision history.
- The canonical technical documents define proposed implementation structure and must be kept consistent with each other.
- If a requirement has no table, workflow, permission, API or test coverage, it remains a gap.
- Future capability table names are planning placeholders until a detailed module design is approved.
- Legal, tax, privacy, payment, courier, hosting and AI-provider claims must be verified from current authoritative sources before implementation.
- Do not add a new DB decision ID for a requirement already covered. Amend the existing decision with a recorded rationale if a genuine change is approved.

## 5. Phase 3 sign-off checklist

- [x] All DB-001 through DB-230 are represented in the historical decision record and mapped here.
- [x] No approved business decision is silently changed by a technical default.
- [x] Launch-support table catalogue and typed data dictionary are complete at 99 table definitions (93 approved 18 December 2026 plus 6 approved 22 December 2026); field-level and relationship audit passed for the original 93; the 6 additions have table-name parity only.
- [x] Table-level RLS/grants and server permission paths are specified.
- [x] State machines and transactional invariants match the schema and API contracts.
- [x] Integration failure/retry/reconciliation and storage controls are specified.
- [x] Migration, seed, backup, restore and testing plans are specified.
- [x] Open decisions and legal/provider dependencies are explicitly listed.
- [x] Cross-document audit passed.
- [x] Business Owner explicitly approved Phase 3 on 18 December 2026; PR #5 was merged to `main`.



**Implementation boundary:** This approval accepts the design specifications only. Negative security/contract tests, provider verification, legal/accounting reviews and actual implementation remain future work. No application code, SQL migrations, production database or live integrations are authorised by this approval.
