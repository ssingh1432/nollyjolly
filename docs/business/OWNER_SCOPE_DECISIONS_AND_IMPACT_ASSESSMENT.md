# NollyJolly — Business Owner Scope Decisions and Impact Assessment

**Decision date:** 20 December 2026  
**Authority:** Markush and Punam, Business Owners; explicit joint owner direction recorded in the project conversation on 20 December 2026  
**Status:** Owner scope directions captured; controlled document reconciliation and Phase 3 impact assessment are in progress. This record does not authorise implementation, launch, or a silent change to an approved design.

## 1. Purpose and decision boundary

This document records the Business Owner's seven initial-release scope decisions and the subsequent clarification of advanced customer-facing search. It is the working owner-direction record for the next controlled documentation steps.

The decisions below establish business scope direction. They do not, by themselves:
- amend the approved Phase 3 logical database/backend design;
- close any finding F-01–F-21 or legal/technical impact LTI-001–LTI-007;
- establish legal, government, bank, courier or payment-provider authorisation;
- approve implementation, Phase 4, database migrations, integrations, testing execution or launch.

Until a coordinated amendment is separately reviewed and approved, the existing approved Phase 1–3 documents remain the controlling baseline where they conflict with a newly recorded direction.

## 2. Business Owner decisions

### 2.1 Business model and marketplace-seller capability

**Owner direction — approved scope direction:** The marketplace-seller capability is to be included in the planned product capability, while remaining disabled by default. The Business Owner wants one switch to enable the complete capability without requiring a new code change merely to activate it.

**Controlled interpretation for assessment:** Design the capability as a complete, separately permissioned module with its required seller identity and verification, listing approval, seller-owned catalogue/order attribution, payment collection and settlement separation, commission/adjustment accounting, refunds/disputes, audit evidence, customer disclosures, privacy and operational controls. A single owner-controlled master feature switch should default to OFF and gate all seller-facing entry points and consequential server-side operations. A switch must not be a client-only visibility control.

The requested no-code activation means the feature should be activation-ready through controlled configuration after all gates are satisfied; it does not mean that activation is currently permitted. Enabling the switch must remain blocked until:
- qualified Nepal legal, tax and accounting advice confirms the model and obligations;
- required government registration/listing/licensing/authorisation is evidenced;
- the payment provider and bank approve the exact customer-fund collection and seller-settlement flow in writing;
- seller agreements, customer disclosures, privacy terms, product/logistics responsibilities and operating policies are approved;
- the complete data, workflow, API, permission, security, accounting, reconciliation, support and test designs are reviewed and approved; and
- the Business Owner gives explicit activation approval.

While OFF, seller application/onboarding, seller product publication, seller checkout, seller payouts and all marketplace transaction routes must be unavailable and rejected server-side. The owner switch itself must be access-restricted, audited, protected against accidental or unauthorised changes, and require a deliberate confirmation/review process.

**Important design conflict:** The approved Phase 3 schema and Domain Model are currently single-vendor. This owner direction therefore requires a formal Phase 3 impact assessment and a coordinated, explicitly approved amendment before marketplace-ready schema/API/workflow design is treated as approved. Do not silently add seller tenancy, seller ownership, seller settlement or marketplace tables to the approved baseline.

**Still unresolved:** The phrase “one switch” is interpreted here as one owner-only master activation control, not a collection of independent seller feature toggles. The control surface, maker/checker requirement, emergency disable behaviour and whether the master switch may only be changed after an approval record exists must be specified in the detailed design. The six commercial/legal marketplace decisions remain open: commission rate; commission basis before/after discounts; promotional discount funding; payout schedule; refund/chargeback/reserve rules; and legal classification/required authorisation.

**Delivery sequencing — schema-ready versus feature-complete but dark:** The marketplace must remain part of the planned product and ultimately be activatable through one configuration switch without a code change at activation time. This does not require the entire seller platform to be implemented before the initial single-vendor launch. First, complete a controlled Phase 3 impact assessment and design the required schema-ready foundations (seller identity/verification, seller ownership and attribution, tenant-safe RLS, seller-linked order records, financial segregation, audit and privacy). Do not assume particular columns or tables before reviewing all DB decisions and the existing 93-table design. Seller onboarding, seller listing, seller order operations, payouts, refunds/disputes and customer-facing marketplace routes may be implemented as a later, separately gated milestone. The switch can enable them without new code only after those capabilities have been built and tested. Until then, the switch remains OFF and all seller-facing and marketplace transaction paths remain unavailable.

### 2.2 Customer experience and advanced search

**Owner direction — approved initial-release scope:** Provide an advanced, customer-facing search experience within the website, including:

- live search suggestions and autocomplete;
- typo-tolerant search;
- search across product name, brand, category and relevant product attributes;
- category and attribute filters, including combined/multi-filter use;
- sorting by relevance, price and newest;
- clear highlighting of matched search terms in results;
- useful suggestions and recovery options when no results are found; and
- responsive, usable behaviour on mobile and desktop.

Search must return only published, customer-visible catalogue data. It must not expose supplier identities or costs, internal margin/pricing data, unpublished products, restricted inventory details, customer data or other non-public records. Query handling must be bounded and rate-limited, and filtering/sorting must use controlled fields and deterministic server-side rules.

This approval does not include semantic, image, voice or AI-powered search, personalised ranking, recommendations, wishlist or comparison unless separately approved. Typo tolerance and suggestions are conventional catalogue-search capabilities and must not silently introduce an external AI/search provider or unapproved cross-border data processing.

**Design impact:** Existing architecture notes already mention filters, autocomplete and typo tolerance, and the API design includes a public catalogue search route. The detailed behaviour, ranking rules, attribute filter model, response contract, language handling, performance/accessibility criteria, abuse controls and planned test scenarios are specified in the [BIZ-007 Advanced Catalogue Search Specification](BIZ_007_ADVANCED_CATALOGUE_SEARCH_SPEC.md) and linked traceability records; acceptance thresholds remain subject to review before implementation.

**Search-engine and language direction:** Use PostgreSQL full-text search plus `pg_trgm` within the existing database for the small initial catalogue; do not add an external search provider. Support Nepali and Hindi in Devanagari, English, and curated Romanised Nepali/Hindi aliases. Apply conservative fuzzy matching to Devanagari until a representative corpus proves acceptable precision and latency. The detailed acceptance, query, privacy and security rules are in [BIZ-007 Advanced Catalogue Search Specification](BIZ_007_ADVANCED_CATALOGUE_SEARCH_SPEC.md).

### 2.3 Payments and COD

**Owner direction — conditional initial-release scope:** COD is intended to be available from the website's launch. The Business Owner directs that the required Phase 3 amendment and LTI-001/LTI-004 work be resolved rather than deferring COD.

This is not permission to launch COD while the gates remain open. Before COD implementation or public launch:
- obtain written Nepal legal/accounting advice on customer payment discharge when an authorised courier collects payment, courier custody/remittance, business receipt and reconciliation;
- obtain accountant confirmation of invoice/payment-receipt timing, cash/COD evidence, fiscal treatment and record retention;
- prepare a coordinated Phase 3 amendment covering the payment projection, COD workflow, order completion rule, data dictionary/schema constraints, API contracts, audit evidence, reconciliation and tests;
- obtain explicit Business Owner approval of the exact amendment; and
- verify courier agency/collection evidence, provider/bank arrangements and operational reconciliation controls.

Until those conditions are met, LTI-001 and LTI-004 remain open and the existing approved Phase 3 COD mapping remains unchanged and implementation-blocked. B-009's full approved payment-method scope must not be narrowed by inference.

### 2.4 Customer support

**Owner decision:** Approve essential customer support, complaints, returns, refunds, warranty and grievance handling as initial-release scope. Detailed operating hours, response targets, case ownership and legally required procedures remain subject to documented design and external validation.

### 2.5 Administration and reporting

**Owner decision:** Approve secure owner/staff administration, minimum permissions, auditability and essential operational reports as initial-release scope. Exact permission grants, approval boundaries, report metrics and export controls remain subject to the existing F-12 and other review gates. This decision does not close F-12.

### 2.6 AI capabilities

**Owner decision:** Approve that no AI-dependent capability is a launch dependency. AI-dependent features remain deferred until privacy, security, cost, evaluation, failure handling and human-approval controls are established. This does not remove AI-related approved requirements from the historical decision record or authorise autonomous actions.

### 2.7 Marketing

**Owner decision:** Approve basic SEO, accurate product metadata and essential public business information for initial release. Automated campaigns, advanced referrals, abandoned-cart automation and AI marketing remain deferred pending separate scope and consent/control design.

## 3. Cross-document impact assessment

### 3.1 Marketplace-seller capability

The owner direction affects at least:
- B-001 and BIZ-001 launch/business-model wording;
- BIZ-FUTURE-SELLER and LTI-007;
- the Business Discovery, Decision Register, Master Prompt, README, Architecture Design and Release Priority Matrix;
- Domain Model, Schema Catalogue, Core Commerce Data Dictionary and Index/Constraint Catalogue;
- Access Control/RLS, API Contracts, Commerce Workflows and Integration/Storage/Testing;
- privacy/data governance, security/threat model, audit evidence and operational runbooks;
- provider due diligence, Nepal compliance, seller/customer contracts and disclosures;
- requirement-to-test mappings and future marketplace test specifications; and
- DB-001–DB-230 decision classification and traceability.

The Phase 3 Decision Traceability Matrix currently groups DB-063–DB-096 as future enterprise modules, DB-097–DB-118 as shared foundations/AI governance, DB-171–DB-200 as AI-agent capabilities, and DB-201–DB-230 as later customer/marketing/search capabilities. These grouped summaries are not enough to decide which individual DB decisions support marketplace readiness. Each of the 230 original decisions must be inspected before assigning or changing a classification. No DB decision is reclassified by this document.

### 3.2 Advanced search

The search direction primarily affects BIZ-007 and its linked Phase 3 decisions, with related impacts on:
- product attribute definitions and filterability;
- public catalogue/search API request and response contracts;
- search indexing/query strategy and relevance rules;
- safe public projections and RLS/permission boundaries;
- rate limits, abuse controls, privacy and observability;
- accessibility, mobile responsiveness and performance acceptance criteria; and
- requirement-to-test traceability.

The requirements traceability matrix currently links BIZ-007 to DB-203/204/209/210/228/229. Those original decision records must be reviewed individually before assigning launch/later classifications. Search capability must be separated from AI discovery, semantic/image/voice search and personalisation.

### 3.3 COD and payment

COD affects BIZ-009, BIZ-010 and BIZ-011, LTI-001 and LTI-004, the payment/COD sections of Commerce Workflows and API Contracts, relevant data dictionary constraints, reconciliation and audit evidence, courier/provider due diligence, invoice/receipt procedures and associated test cases. Existing Phase 3 approved values and transitions must remain unchanged until written advice and the coordinated owner-approved amendment are complete.

### 3.4 Other approved initial-release directions

Customer support, administration/reporting and basic marketing require more precise release acceptance criteria and mapping against the existing BIZ requirements and test index. F-12, F-20 and all relevant legal/provider gates retain their current status. No requirement is removed simply because an advanced capability is deferred.

## 4. Controlled next steps

1. Review this owner-direction record and resolve the remaining interpretation of the marketplace master switch.
2. Prepare a separate marketplace Phase 3 impact map, listing affected canonical documents and exact DB decision IDs only after reviewing the original records.
3. Prepare a focused BIZ-007 advanced-search specification and update its requirement/test mappings through a reviewable documentation PR.
4. Continue the Nepal professional advice process for LTI-001 and LTI-004. Do not draft a final COD state amendment before the written advice is available.
5. Reconcile the Release Priority Matrix against the owner's decisions, preserving legal/security/provider gates and the default-off marketplace rule.
6. Only after the above scope and impact records are reviewed, begin DB-001–DB-230 classification in batches of approximately 25. Preserve original wording and approval status and add proposed classification, rationale and confidence as separate fields.

## 5. Protected project boundaries

- Phase 4 Authentication & Accounts has not started.
- Phase 3 remains approved only in its existing form until a separately reviewed amendment is explicitly approved.
- No application code, SQL, migrations, database objects, integrations, infrastructure, deployments, test execution or launch activity is authorised.
- F-12 and F-20 remain deliberately open.
- LTI-001–LTI-007 remain open/conditional until their required evidence and approvals are recorded.
- Marketplace functionality remains disabled and unavailable until every applicable gate and explicit activation approval is evidenced.
- No planned test is represented as executed or passed.


## 6. Subsequent owner decision — COD external-advice deferral (20 December 2026)

**Joint owner decision:** Markush and Punam defer engaging Nepal counsel and an accountant for the COD/invoice advice at this time because the owners cannot undertake that external engagement now. This is a deferral of the external advice work only. It is not a legal conclusion, a waiver of the requirement, a change to the intended launch scope, or approval to proceed without advice.

- COD remains **launch-intended but blocked**. LTI-001 and LTI-004 remain open.
- The approved Phase 3 COD mapping, payment projection, order-completion semantics, workflow and API contract remain unchanged.
- No COD amendment, state change, or API/workflow change is to be drafted until the required written professional advice has been received and reviewed.
- Under the joint Business Owner decision dated 21 December 2026, written advice from a Nepal-qualified lawyer and accountant is required before the earlier of: (a) any payment-provider application; or (b) any COD implementation. Phase 4 start is not a COD-specific trigger. No trigger is permission to bypass other applicable legal, provider or owner gates.
- When the owners are ready, the initial advice request is limited to Sections 2–3 of the [Nepal Professional Advice Question Pack](../compliance/NEPAL_PROFESSIONAL_ADVICE_QUESTION_PACK.md), sent to one lawyer and one accountant. Section 5 (customs/importer-of-record chain) is held until the supplier chain is chosen. Section 4 (grievance clocks) is held until the COD and invoice/receipt questions have been answered.
- AI-generated content is not professional advice and must not be entered in the external evidence register. Any later general research must be labelled **“unverified research, not advice”** and kept outside that evidence register.
- **Possible fallback only — not a decision:** launch without COD using online payment methods only. This option does not narrow, amend or reinterpret B-009 or remove any payment method from its approved scope. Online payment methods require their own provider/bank approvals and operational evidence.

This later owner decision supersedes only the timing and sequencing in §2.3 that assumed the professional advice work would proceed immediately. It does not reverse the COD launch intention, close either LTI, change B-009, or amend the approved Phase 3 baseline. The gate is carried forward for explicit treatment in Stage 6 close-out under the owner close-out provision.
