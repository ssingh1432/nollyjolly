# Historical Phase 3 Requirements and Decision History

**Status:** Historical working record — retained for traceability. The authoritative proposed technical specifications are now indexed in [DATABASE_BACKEND_DESIGN.md](DATABASE_BACKEND_DESIGN.md). This archive preserves the prior working notes and decision detail; where a technical design needs clarification, use the current specification documents and keep unresolved decisions open until the Business Owner approves them.

---

# NollyJolly — Database and Backend Design

**Phase:** 3 — Database and Backend Design  
**Status:** In progress — design only  
**Architecture baseline:** Approved Phase 2 Architecture Design Document  
**Date opened:** 16 December 2026

> This document is a design workspace. No Supabase project has been selected or created for NollyJolly through this phase, and no production database, table, policy, migration, API or application code is being changed by this document.

## 1. Phase 3 objective

Translate the approved architecture into a reviewable, secure and implementable database/backend specification before application development.

## 2. Deliverables

1. Database region and environment strategy.
2. Domain model and entity relationship diagram.
3. Table catalogue with purpose, columns, types, nullability and defaults.
4. Primary keys, foreign keys, unique constraints, checks and indexes.
5. Tenant/business ownership and staff/customer identity model.
6. Supabase Auth integration and profile lifecycle.
7. Row Level Security (RLS) policy matrix and role/permission model.
8. Inventory ledger, reservations, transfers and reconciliation design.
9. Order, checkout, payment, refund and COD state machines.
10. Currency, pricing, tax and landed-cost data model.
11. API route catalogue, request/response contracts and error conventions.
12. Webhook verification, idempotency, retries and background-job design.
13. Storage bucket and object-access policy.
14. Migration, seed-data, backup and rollback strategy.
15. Automated database, authorization, integration and workflow tests.
16. Security operations, audit logging, incident response and optional deception controls.

## 3. Fixed architecture constraints

- PostgreSQL through Supabase; Supabase Auth for identity.
- Next.js server-side application layer; browser is untrusted.
- Modular monolith; no separate backend service at launch without a documented reason.
- Customer-facing currency NPR; supplier/import currencies NPR, INR and USD.
- Exact monetary representation; no floating-point arithmetic for money.
- Immutable order-item commercial snapshots.
- Append-only inventory movement history and auditable financial corrections.
- Idempotent payment and webhook processing.
- RLS on every table in exposed schemas; policies must implement actual row-level authorization, not merely require an authenticated session.
- No service-role or secret keys in browser code.
- Human approval for sensitive financial, legal, pricing and privileged-access actions.
- Separate development/staging and production projects, credentials and data.
- No production customer data in development or test environments.

## 4. Design rules

- Use explicit, lowercase snake_case identifiers.
- Prefer UUID primary keys for application entities unless a documented reason supports another type.
- Use timestamptz for event timestamps and store instants consistently.
- Use numeric(p,s) or integer minor units for money, with an explicit ISO currency code; final precision/scale is to be decided and documented.
- Use foreign keys and database constraints to enforce invariants.
- Index foreign-key columns and measured query paths; avoid speculative over-indexing.
- Keep high-value transactional data relational. Use JSONB only for genuinely flexible attributes or provider payload snapshots with validation and retention rules.
- Avoid hard deletes for orders, payment records, stock movements, posted accounting entries and audit records.
- Use explicit state machines and transition validation for orders, payments, returns and purchase orders.
- Design RLS by actor and operation (customer, staff role, service process), including ownership and branch/warehouse scope where relevant.
- Views exposed to clients must not accidentally bypass RLS; use security-invoker semantics where supported and test them.
- Any privileged database function requires a specific security review, constrained execution privileges and tests.

## 5. Environment and safe-release strategy

### Approved environment layout

- One non-production Supabase project is shared by development and staging, with clearly separated workflows, test data and access controls.
- A separate production Supabase project holds real customer, order, payment and inventory data.
- Production credentials and secrets are never reused in development/staging.
- Development/staging must use synthetic or anonymised data; never copy live customer data into the non-production project.
- The Mumbai region is the target for both projects, subject to actual region availability and plan constraints when each project is created.

### Updating a live feature safely

1. Build and change the feature against development data, not production.
2. Test it in the non-production project, including permissions, payment simulations, stock/order workflows and failure cases.
3. Review the code and database migration before release.
4. Use backward-compatible database migrations wherever possible: add new structures first, deploy code that can work with old and new structures, migrate data carefully, and remove obsolete structures only in a later release after verification.
5. Take/verify a production backup and confirm a recovery path before a risky migration.
6. Apply the reviewed production migration and deploy the matching application version through a controlled release.
7. Run production smoke checks and monitor errors, payments, orders and inventory.
8. If a release fails, roll back the application where safe; database rollback must be planned separately. Prefer forward-fix or a tested restore for destructive data changes.

A separate project greatly reduces accidental impact, but it does not make production risk zero. A migration or deployment deliberately applied to production can still cause downtime, data errors or incompatibility if it is not tested and released carefully. Never test by pointing development code at production or by running unreviewed SQL on the live database.

## 6. Approved security design

**Status: Approved by Business Owner on 16 December 2026. Design only; implementation is not authorised by this approval.**

The security model uses three delivery levels. The goal is strong server/database enforcement without building an unnecessarily complicated administration system at launch.

### 6.1 Level 1 — Launch-critical controls

**Identity and roles**
- Customers have individual accounts and may access only their own permitted records.
- Business owner has the highest business authority.
- Managers and staff use individual accounts; shared staff logins are prohibited.
- Begin with clear built-in role categories: customer, owner, manager and staff.
- Support configurable staff roles and granular permissions where operationally needed (for example, order handling, customer support, inventory and finance). Avoid creating a separate role for every small task.
- Permission grants are explicit, least-privilege and checked on the server and in database policies.
- Only the owner may grant or revoke owner-level and administrator-level authority.
- Temporary permission overrides, if needed, must have an expiry and an audit record.

**Authorization and data access**
- Apply RLS to every exposed table and test actual row-level ownership and staff scope.
- Enforce authorization in server-side operations as well as RLS; never rely on hidden buttons or client-side role checks.
- Customers can read or change only their own allowed customer data.
- Staff can perform only actions granted to their role/permissions and operational scope.
- Sensitive financial permissions are separated from ordinary support and order-handling permissions.
- Support staff may submit a refund request but cannot approve a refund unless separately authorised.
- Configure refund approval limits and escalation to the owner/authorised finance role. Exact monetary thresholds remain a later business decision.
- No service-role key, database password, payment secret or other privileged credential may be shipped to the browser.

**Authentication and account protection**
- Require multi-factor authentication (MFA) for the owner, managers and all staff accounts.
- Require a phishing-resistant passkey or hardware security key for the owner where supported by the chosen authentication setup; retain a securely documented recovery method.
- Enforce email verification, strong password policy where passwords are used, login rate limits and protection against repeated failed attempts.
- Support session/device visibility and revocation, especially for staff departures or suspected compromise.
- Provide a documented, controlled account-recovery and emergency-access procedure. Emergency access must be limited, alerted and audited.

**Audit trail**
- Record important security and business actions, including authentication/security events, permission changes, customer-data exports, refunds, payout/bank-setting changes and privileged operations.
- Audit entries should capture actor, action, target, timestamp, outcome and relevant before/after values; capture IP/device context only where appropriate, lawful and proportionate.
- Application users, staff and the owner must not be able to edit or delete audit records through the application.
- Restrict audit-log viewing to the owner and specifically authorised security personnel.
- Design the audit store as append-only with tightly restricted database privileges. Stronger tamper-evidence and offsite protection are described in Level 2/3.
- Define retention and access rules before collecting detailed device or network metadata.

### 6.2 Level 2 — Before launch or early operational maturity

- Require fresh MFA or equivalent step-up verification for high-risk actions such as changing payout/bank details, changing privileged access, approving high-value refunds and exporting sensitive customer data.
- Use two-person approval for bank/payout destination changes and other explicitly designated high-impact financial operations. The requester cannot approve their own request.
- Apply owner notification and an appropriate delay/review window to payout or bank-detail changes.
- Keep an approval history showing requester, approver, decision, timestamps and outcome.
- Back up audit records to a separately controlled location and test recovery.
- Finalise the exact high-risk action list, refund thresholds, approver limits, notification channels and delay periods during detailed workflow design.

### 6.3 Level 3 — Advanced detection and deception, later

These controls are optional hardening, not launch prerequisites. They must not distract from correct authorization, patching, backups, rate limits and monitoring.

- Consider isolated decoy routes or honeypot resources only after the real application is stable.
- Any decoy must be separated from production customer data, credentials and business operations. Never place real customer records, working API keys or real administrator credentials in a decoy.
- Do not collect real passwords in fake login pages. Decoy interactions should record only the minimum security telemetry required, such as requested path, timestamp, request pattern and proportionate network/client metadata.
- Do not covertly track ordinary customers or attempt to access an alleged attacker's device.
- Keep decoy events in a separate, restricted log stream; protect alerting credentials and encrypt sensitive alert/log data in transit and at rest.
- Use proportionate rate limiting and edge protection. Avoid tarpitting or other response techniques that could degrade service for legitimate customers.
- Define alert routing, retention, access and incident-handling procedures before enabling deception features.

### 6.4 Security verification requirements

Before launch, automated and manual tests must cover at least:
- Customer-to-customer data isolation and staff scope isolation.
- RLS bypass attempts, insecure direct object references (IDOR) and privilege escalation.
- Server-side permission enforcement, including direct API calls that bypass the UI.
- MFA enforcement and session revocation for privileged accounts.
- Refund-limit enforcement and approval separation.
- Webhook authentication/idempotency and replay handling.
- Audit event creation and resistance to application-level modification/deletion.
- Rate limiting, repeated login failures and account recovery.
- Backup restoration and incident-response readiness.

A security test passing in a development environment is not proof that production is secure; production configuration and release checks are also required.

### 6.5 Administration experience

The owner-facing interface should present business tasks and security status in understandable sections (for example, orders, support, inventory, finance, staff access and security). It should not expose raw database tables or require the owner to manage database internals. Access control remains enforced by server/database layers regardless of what the interface displays.

## 7. Product catalogue and variant requirements

**Approved direction: product variations with customer-friendly sizing.** The product parent may have multiple independently purchasable variants. A variant may carry its own SKU, price, colour, size, and stock position as applicable.

### Clothing and other measured products
- Support familiar size labels where relevant, including S, M, L, XL, XXL and XXXL; do not limit the catalogue to those labels.
- Also support exact centimetre-based measurements so customers can make informed choices rather than relying on letter sizes alone.
- Measurement profiles must be configurable by product category and, where necessary, by product. Relevant dimensions may include chest/bust, waist, hips, shoulder, sleeve, inseam and garment length; do not force irrelevant dimensions onto every product.
- Clearly distinguish body measurements from actual garment measurements. Explain which measurement the guide is showing and how the customer should measure.
- Allow a product's size guide to show the relevant measurements in centimetres alongside its standard size label. Keep room for category-specific sizing conventions and supplier sizing differences.
- Where a purchasable size/colour combination is stocked separately, it must have its own variant identity/SKU and accurate stock tracking.
- The product page should make size guidance easy to find before checkout and avoid making the customer guess. The later UX design should consider a simple measurement comparison/fit helper, without claiming a guaranteed fit.

### Availability and stock accuracy
- Show availability as quickly as practical, with near-real-time updates when stock changes. A one-nanosecond end-to-end display guarantee is not physically or technically realistic and will not be used as an SLA.
- The database/server remains the source of truth. The browser's displayed availability is informative and may briefly lag while updates propagate.
- Recheck and reserve stock atomically on the server during checkout; never rely on a product-page display as a stock guarantee.
- Prevent overselling through transactional stock reservation, expiry/release of abandoned reservations, and idempotent order/payment workflows. Define low-stock and out-of-stock display rules during the inventory and checkout design.
- Test simultaneous checkouts for the same final unit, delayed/repeated events, and failed payment/order completion.

### Approved size-chart management approach

**Business Owner selection: Option 3 — standard category charts with product-level customisation.**

- Maintain reusable standard measurement charts for each relevant product category (for example, shirts, trousers and shoes).
- Allow an individual product to override or customise the category's standard measurements when its supplier, cut, fit or manufacturing specification differs.
- A product should use the appropriate category chart by default; product-specific values should be explicit and should not silently change the category standard or other products.
- Show customers the actual applicable chart for the selected product, in centimetres, and clearly identify body measurements versus garment measurements.
- Keep chart revisions traceable so a later size-guide correction does not silently rewrite the historical information associated with an earlier order or customer decision.

This records the selected management approach. The exact table structure, versioning behaviour, measurement precision, validation rules and customer-facing presentation remain part of the detailed schema and UX design.

The detailed schema, measurement units/precision, variant attributes, inventory reservation model, and update mechanism remain open for the later schema/API design and testing. This approval records product requirements and direction; it does not authorise implementation.

### Product categorisation

**Business Owner selection: Option 3 — one primary category with optional additional categories.**

- Every product must have exactly one primary category.
- A product may also be linked to one or more additional categories for navigation, browsing and product discovery.
- The primary category is the default source for category-specific rules and defaults, including the relevant measurement-chart template where applicable.
- Additional category links do not silently change a product's primary category, size chart or operational rules.
- Product-specific measurement customisation remains available under the approved DB-010 approach.
- Category assignments must be managed consistently so products do not appear in irrelevant or misleading categories.

The detailed category hierarchy, whether categories can have parent/child levels, assignment constraints, URL/SEO behaviour and category-specific attributes remain open for the schema and API design.

### Product attributes and category-specific specifications

**Business Owner selection: Option 3 — common product information plus category-specific custom attributes.**

The catalogue must not force every product to use an identical long list of fields. A shirt, mobile phone and kitchen appliance need different technical information. The design will therefore combine a consistent common product record with configurable attribute definitions for each category.

**A. Common product information**

Every product should support the common information that is relevant to a customer and to store operations, such as:
- Product name/title and a clear, useful product description.
- Primary category and optional additional categories.
- Brand or manufacturer, where known/applicable.
- Product images and other approved media.
- Product status (for example, draft, active, inactive or discontinued).
- Product identifiers and supplier references where applicable.
- Price and sale/offer information, governed by the pricing rules.
- Delivery/fulfilment information where relevant.
- Product-level search keywords or tags where useful.

Not every common field must be mandatory for every product. For example, a generic unbranded household item may have no known brand. The product editor should make required fields clear and should not encourage staff to enter invented or misleading values just to complete a form.

**B. Category-specific attributes**

Each category may define its own additional attributes, with clear names, descriptions, data types and validation rules. Examples:

| Category | Example attributes |
|---|---|
| Clothing | Material/fabric, fit, pattern, sleeve type, neckline, care instructions |
| Mobile phones | RAM, storage capacity, screen size, battery capacity, operating system, network compatibility |
| Mobile accessories | Compatible device/model, connector type, cable length, material |
| Home appliances | Power rating, voltage, dimensions, capacity, energy information, warranty |
| Household goods | Material, dimensions, weight, colour, care/cleaning instructions |

These are examples, not a final fixed catalogue. The business can configure the useful attributes as its product range develops.

**C. Attribute behaviour and rules**

- Attribute definitions belong to a category or an explicitly shared attribute group. Reuse a definition where the same meaning applies across categories; do not create duplicate fields with slightly different names for the same concept.
- Each attribute must have a defined data type, such as text, number, true/false, date, single choice or multiple choice. Numeric attributes must define their unit where applicable (for example, cm, kg, W, mAh or GB).
- Attribute definitions may specify whether a value is required, optional or conditionally required; accepted values/ranges; display label; customer-facing description; and whether it can be used for filtering or search.
- Support translations for customer-facing attribute labels, descriptions and choice values in the website's supported languages. Internal field identifiers remain stable and language-neutral.
- Distinguish descriptive product attributes from variant-defining attributes. For example, fabric material may describe the whole shirt, while colour and size may define separately purchasable variants if each combination has its own stock/SKU.
- Store a value at product level when it applies to the whole product; store it at variant level when it differs between purchasable variants. Do not duplicate a product-level value across every variant without a business reason.
- Category changes must be validated. If a product is moved to another category, the system must identify missing, incompatible or no-longer-applicable attributes for staff review rather than silently discarding data.
- Customer-facing product pages should display relevant attributes in a readable, category-appropriate specification section. Do not display empty fields, internal identifiers, supplier-only notes or irrelevant technical data to customers.
- Attribute filters should use controlled, normalised values where possible (for example, storage capacities or colour choices) so that "128 GB", "128GB" and "128 gb" do not become separate filter options.
- Supplier-provided data must be checked before publication. Staff should not publish unsupported claims, invented specifications or unverified compatibility statements.
- Keep flexible attributes structured and validated. JSONB may be considered for genuinely variable attribute values only where the final schema documents validation, querying/indexing and data-integrity safeguards; it must not become an unstructured dumping ground.

**D. Clear customer descriptions**

The product description and specification section serve different purposes:
- The description explains in plain language what the product is, what it is for, its main benefits and any important limitations.
- The specifications list factual, comparable details such as material, dimensions, capacity, compatibility and warranty.
- Variant choices such as colour or size must be clearly labelled and must match the selected variant's actual price and availability.
- Product pages must not imply that an attribute is confirmed when the supplier information is unknown or unverified. Where useful, show "Not specified" or omit the field rather than guessing.
- The product editor should provide helpful prompts/examples for staff, but should not auto-publish AI-generated claims without human review.

The final attribute catalogue, attribute-definition/value tables, supported data types, translation model, category inheritance, variant linkage, filtering/index strategy and migration approach remain open for detailed schema design. This approval sets the product requirement and direction only; it does not authorise implementation.

### Product attribute administration and change control

**Business Owner selection: Option 3 — owner-managed attributes with validation and controlled activation.**

The business owner must be able to manage category attributes through the NollyJolly administration interface without writing code or asking a developer for routine catalogue changes. The interface should use understandable business language and guided forms rather than exposing database tables or technical JSON.

**Permitted owner workflows**
- Create a new category attribute as a draft, with a customer-facing label, internal stable identifier, description, data type, unit (where relevant), allowed choices/range, required/optional setting and display/filter settings.
- Edit labels, descriptions, translations, display order and other non-breaking presentation settings.
- Preview how an attribute and its values will appear on product pages and in filters before activation.
- Activate an approved attribute, deactivate it for future use, or retire it when it is no longer needed.
- Review which categories, products and variants use an attribute and see the likely impact before making a change.

**Validation and controlled changes**
- Validate every change against its data type, allowed values, unit and category rules before it can become active.
- Changes that can affect stored product data or customer decisions—such as changing an attribute's data type or unit, changing its meaning, making it mandatory, changing controlled choices, or removing/retiring it—must trigger an impact review and explicit confirmation before activation.
- Do not silently reinterpret, overwrite or delete existing product/variant values when an attribute definition changes.
- If a change requires data conversion, require a defined migration/mapping plan, preview affected records, and resolve invalid or missing values before activation.
- Where an attribute is no longer used, prefer deactivation/retirement over destructive deletion. Preserve historical values where needed for old orders, product records, auditability and customer support.
- A change that cannot be safely validated must remain a draft or be blocked, with a clear explanation and a suggested corrective action.
- Routine safe presentation edits may follow a lighter workflow, but must still be authenticated, permission-checked and audit logged.

**Permissions and audit**
- The owner has authority to create and manage category attribute definitions.
- Staff may receive narrower permissions to propose or edit drafts; only specifically authorised users may activate sensitive or breaking changes.
- Server-side authorization must enforce these permissions; hiding controls in the interface is not sufficient.
- Record the actor, time, attribute/category affected, change type, prior and new definition, validation result and activation outcome in the audit trail.
- Provide a clear preview and confirmation step for impactful changes. The owner should not need to understand SQL, migrations or database internals.

The exact permission granularity, approval flow for staff proposals, versioning strategy, data migration behaviour, rollback/forward-correction rules and audit schema remain open for detailed design. This approval records the business requirement and direction only; it does not authorise implementation.


### AI-assisted product descriptions, specifications and translations

**Business Owner selection: Option 3 — AI prepares content; staff review and approve before publication.**

- AI may draft clear product descriptions, organise supplier-provided facts into structured specifications, and prepare translations for the supported customer-facing languages.
- AI-generated content must remain a draft. It must never publish, activate or materially update a live product listing without an authorised staff member's explicit review and approval.
- Staff must verify factual claims, measurements, materials, compatibility, warranty, safety information, included items and other specifications against reliable supplier/manufacturer information or other approved evidence. AI must not invent missing facts, infer unsupported product capabilities or turn uncertain information into a confident claim.
- Where source information is missing, unclear or contradictory, the system should flag the field for staff confirmation, or leave it unspecified; it must not fill the gap by guessing.
- Translations must preserve the meaning of the approved source content, product limitations, units and technical terms. Staff must review translations before publication, especially specifications, sizing, warranty and safety-related wording.
- The review interface should show the source information and AI draft together, highlight missing/uncertain facts where possible, and allow staff to edit or reject the draft.
- Record the source content, generated draft, language, model/service metadata where available, reviewer, approval time and published version in an appropriate audit/version history. Do not store unnecessary prompts or personal data.
- AI content generation must respect role permissions, product status and the existing controlled publication workflow. AI must not change price, stock, supplier records, warranty terms or other operational facts as a side effect of writing copy.

The detailed AI provider, prompt design, cost limits, data-retention rules, versioning model and approval permissions remain open for later API and workflow design. This approval records the business requirement only; it does not authorise implementation or automatic publication.


### Product publishing and catalogue permissions

**Business Owner selection: Option 4 — configurable permissions controlled by the owner.**

- The owner can decide which roles or specifically authorised staff may create, edit, submit for review, publish, unpublish/deactivate or archive products.
- Use separate permissions for meaningful actions rather than one broad "manage products" permission. For example, drafting/editing product content does not automatically grant permission to publish it.
- Only the owner, or a person explicitly delegated the relevant access by the owner under the approved access-control model, may grant or revoke catalogue permissions. Owner-level authority cannot be delegated by ordinary staff.
- Apply permissions on the server and through database authorization/RLS where applicable. Hiding a button or menu item is not security; direct API requests must be denied when the actor lacks permission.
- Product status transitions must be explicit and validated. A product with incomplete required information, unverified specifications or unresolved approval requirements must not be publishable.
- AI-generated descriptions, specifications and translations remain drafts until an authorised human reviewer approves them. Permission to edit content does not by itself grant permission to approve or publish it.
- Record who created, edited, reviewed, approved, published, unpublished or archived a product, with timestamps and relevant version/change history.
- Provide a simple owner-facing permission interface using business terms. The owner should be able to review who can do what without managing database policies or technical roles directly.
- The exact permission names, default role templates, whether a second-person review is required for selected product types, and detailed status-transition rules remain open for the permissions matrix and workflow design.

This approval records the business requirement and direction only; it does not authorise implementation.


### Product cost calculation and owner-approved pricing

**Business Owner selection: Option 3 — calculate a suggested selling price from costs and target profit; the owner approves the final price.**

- The system should calculate a transparent suggested selling price using the product's purchase cost and applicable landed/operating costs, which may include international or domestic freight, customs duties and taxes where applicable, clearing/forwarding charges, insurance, local transport, packaging, payment fees and any delivery subsidy the business chooses to absorb.
- Allocate shared shipment/import costs to products using a documented, configurable allocation method appropriate to the cost (for example, by quantity, weight, volume or item value). Do not silently spread every cost equally if that would distort product costs.
- Preserve original supplier cost, supplier currency, exchange-rate source/date, converted NPR amount, cost components and allocation method so the owner can understand and audit the calculation. Do not overwrite historical cost records when rates or costs change.
- Show the owner a clear cost breakdown, suggested selling price, expected gross profit and gross margin, and the assumptions used. Distinguish margin from markup so the dashboard does not confuse the two.
- The owner sets or approves the target profit/margin rules and approves the final customer-facing selling price. A calculated suggestion or AI recommendation must never change a live price automatically.
- Price changes, discounts and promotional prices must follow the approved pricing permissions and approval workflow, with effective dates, actor, reason and before/after values recorded. Enforce any minimum-price or margin guardrails configured by the owner; exceptions require explicit authorised approval and an audit record.
- Calculate all monetary values using exact decimal or integer-minor-unit arithmetic with explicit currency codes and documented rounding rules. Never use binary floating-point arithmetic for money.
- Separate product cost/pricing from customer delivery charges, taxes and payment fees in the model and checkout calculation. The final checkout must calculate applicable charges on the server and show customers a clear breakdown before order confirmation.
- Tax, customs and regulatory treatment must be configurable only after verified Nepal-specific professional/provider guidance; the system must not invent tax rates or assume that every cost is recoverable or deductible.
- Recalculate suggestions when relevant costs or exchange rates change, but retain prior approved selling prices and their history until an authorised person approves a new price.

The detailed cost-component catalogue, landed-cost allocation formulas, exchange-rate source and update policy, target margin rules, tax treatment, rounding, price history and approval thresholds remain open for detailed schema and workflow design. This approval records the business requirement only; it does not authorise implementation or automatic price changes.


### Discounts and promotional pricing recommendations

**Business Owner selection: Option 3 — the system recommends promotions using stock, demand and sales signals; the owner approves before activation.**

- The system may analyse relevant business information such as stock age and quantity, sales velocity, demand trends, seasonality and product performance to suggest a promotion or discount.
- Each recommendation should explain why it is being suggested, which products/variants it affects, the proposed discount, expected impact on revenue and margin, and the assumptions or data period used.
- Recommendations are advisory only. No AI or automated process may create, activate, extend or change a live promotion without explicit approval from the owner or another person specifically authorised under the owner's approval rules.
- Before approval, calculate the expected selling price and margin using the approved cost model, including relevant landed costs, payment fees and any delivery subsidy. Clearly flag a promotion that falls below the owner's configured minimum price or margin guardrail. Any exception requires explicit authorised approval and an audit record.
- The promotion workflow must define eligible products/variants, customer eligibility, discount type and value, usage limits, start/end time, stacking rules, exclusions and funding responsibility (for example, whether the store or a supplier funds the discount).
- Approved promotions must have a clear effective period and automatic expiry at the approved end time. Expiry must restore the correct regular price without overwriting the underlying approved base price.
- Validate all discount calculations and eligibility on the server at checkout. Do not trust prices, coupon values or eligibility sent by the browser. Prevent unintended stacking, duplicate redemption and race conditions through transactional validation and appropriate uniqueness/usage controls.
- Record recommendation details, supporting inputs or references, approver, approval time, final terms, activation and expiry outcomes, and any later changes. Preserve historical order pricing and promotion snapshots.
- Staff may be allowed to prepare or submit promotion proposals according to configurable permissions, but a proposal must not become active merely because it was created.
- Use privacy-conscious, aggregated business signals for recommendations where possible; do not use sensitive customer attributes or expose individual customer purchase histories unnecessarily.

The detailed recommendation logic, promotion/coupon schema, eligible discount types, stacking rules, margin floors, approval permissions, reporting and expiry/reconciliation behaviour remain open for detailed schema and workflow design. This approval records the business requirement only; it does not authorise automatic promotion activation or implementation.


### Complete inventory, supplier purchase orders and replenishment recommendations

**Business Owner selection: Options 3 and 4 — full inventory lifecycle management, plus supplier purchase orders and system-generated replenishment recommendations. Option 4 includes all capabilities in Option 3.**

**Inventory lifecycle**
- Track stock at the separately stocked product-variant level (for example, each size/colour combination), with clear stock states such as on hand, reserved, available, damaged/quarantined and in transit where applicable.
- Record stock receiving, sales/dispatch, checkout reservations, reservation expiry/release, cancellations, returns, damaged/defective goods, write-offs and authorised manual adjustments as traceable inventory movements.
- Maintain an append-only stock movement ledger with actor/source, timestamp, variant, quantity, reason and related order, return, purchase order or adjustment reference. Correct errors through a reversing/correcting movement, not by silently editing historical movements.
- Reconcile physical counts against system quantities using controlled stock-count sessions. Differences require a reason and appropriate approval; high-impact adjustments must be permission-controlled and audited.
- Automatically update stock for confirmed business events such as completed sales/dispatch, approved returns and received purchase-order quantities, according to the final state-transition rules. Avoid deducting the same order twice when events are repeated or retried.
- Reserve stock during checkout using atomic server-side transactions, with expiry and release for abandoned/failed orders. Prevent overselling and test simultaneous attempts to buy the final unit.
- Support low-stock and out-of-stock thresholds, alerts and stock visibility suitable for the customer-facing catalogue. Keep the server/database as the source of truth.
- Design for the initial operating location while allowing additional storage locations/warehouses later without redesigning the core stock ledger.

**Supplier purchasing and receiving**
- Maintain supplier records and product-supplier references, including supplier SKU, purchase currency, quoted cost, lead time, minimum order quantity and relevant terms where known.
- Support purchase orders with draft, submitted/approved, acknowledged, partially received, fully received, cancelled and closed states as appropriate. Preserve the agreed supplier prices, currency, quantities and terms on each purchase order.
- Receiving must record actual quantities and discrepancies against the purchase order; partial deliveries, damaged goods and substitutions must be handled explicitly rather than assumed to match the order.
- Link received quantities and landed-cost components to the relevant stock movements and costing records so inventory valuation and suggested selling prices can be reconciled.
- Keep supplier invoices, payment status and purchase-order fulfilment distinct. Recording a purchase order or receiving stock must not falsely imply that a supplier invoice has been paid.

**Replenishment recommendations and approvals**
- Analyse available stock, reserved quantities, sales velocity, demand patterns, supplier lead times, minimum order quantities, seasonality and outstanding purchase orders to recommend when and how much to replenish.
- Show the reasoning, suggested variant quantities, supplier, expected arrival/lead time, estimated purchase cost and relevant assumptions. Identify uncertain or insufficient data rather than presenting a guess as certainty.
- Recommendations are advisory. The system may prepare a draft purchase order, but must not submit/commit an order to a supplier, make a payment or otherwise create a financial obligation without the required human approval.
- Apply owner-configured permissions and approval limits to purchase-order creation, approval, amendment and cancellation. Record requester, approver, timestamps, supplier confirmation and changes in the audit history.
- Prevent duplicate supplier orders when recommendations or background jobs are retried; use unique references/idempotency controls where appropriate.

The detailed inventory schema, stock-state definitions, warehouse/location rules, reservation duration, return and damage workflows, stock-count approval thresholds, supplier model, purchase-order approval limits, replenishment formula, notifications and accounting/valuation integration remain open for detailed schema and workflow design. This approval records the business requirement only; it does not authorise implementation, supplier commitments or payments.



## 7.19 Order processing and automation (DB-019)

**Approved business requirement — configurable automated order workflow (Option 4)**

The system will manage the standard customer order journey automatically from placement through delivery. Customers receive status notifications at meaningful stages. The business owner can configure automation rules and escalation conditions for delayed, suspicious or high-value orders; staff handle exceptions through an order-management queue.

The order workflow must:
- Validate product availability, pricing, discounts, delivery eligibility and required customer/order details on the server before accepting an order.
- Coordinate order status transitions with payment and COD workflows; an order status must not incorrectly imply that payment has been received or settled.
- Support COD and approved online-payment flows, including verified payment-provider callbacks and idempotent event handling.
- Trigger appropriate customer notifications when order status materially changes, with delivery-channel preferences, consent and retry/failure handling respected.
- Allow the owner to configure operational rules and escalation thresholds for delayed, suspicious or high-value orders. Rules must be explicit, reviewable, versioned and auditable; they must not silently grant staff additional permissions.
- Route exceptions such as failed or uncertain payments, stock conflicts, incomplete details, delivery failures and triggered risk/escalation conditions to the appropriate staff queue.
- Keep an auditable history of status changes, automated actions, rule versions, staff interventions, notification attempts and relevant actor/system identities.
- Enforce valid state transitions and permissions server-side; retries or duplicate provider/courier events must not repeat fulfilment or financial effects.

Automation must not bypass required human approval for refunds, financial adjustments, or cancellations/changes that create a financial or fulfilment risk. Staff intervention must be available when an order cannot safely progress automatically.

Detailed order states, transition rules, configurable thresholds, notification templates/channels, courier integration contracts, refund workflows and escalation timing remain open for detailed design. This approval does not authorise live notifications, payment processing, courier commitments or implementation.

## 7.20 Customer-requested order cancellations and changes (DB-020)

**Approved business requirement — configurable customer self-service and automated eligibility checks (Option 4)**

Customers may submit cancellation or change requests through their account or the supported order-support channel. The system checks the order's current status and the owner's configurable policy rules to determine which actions are permitted automatically and which require staff review.

The owner must be able to configure cancellation/change rules by relevant factors, including:
- Product or product category, including products with special sourcing, preorder or customisation conditions.
- Payment method and payment state, including COD and online payments.
- Order and fulfilment status, such as placed, confirmed, being prepared, dispatched and delivered.
- Configurable time windows and operational cut-off points.

The workflow must:
- Explain to customers whether a request is accepted automatically, needs staff review or is no longer eligible, with a clear reason and next step.
- Apply eligible low-risk changes only after server-side validation of stock, price, delivery and payment consequences.
- Route requests outside the configured rules, after dispatch, or with uncertain fulfilment/payment state to staff for review.
- Require authorised human approval for refunds, financial adjustments and any action with material financial consequences; automation must never promise or issue an unapproved refund.
- Prevent duplicate requests and repeated side effects through idempotency and clear request status tracking.
- Notify customers of request receipt, decision and completion, and preserve an audit history of the customer request, policy/rule version, decision, staff intervention and resulting order changes.
- Keep original order history and financial records traceable; do not silently overwrite or delete historical events.

The detailed status matrix, default cancellation windows, category exceptions, permitted change types, refund/approval limits, customer-facing wording and staff escalation rules remain open for detailed design. This approval does not authorise implementation or live financial actions.

## 7.21 Customer order tracking and delivery exception alerts (DB-021)

**Approved business requirement — detailed tracking with proactive exception alerts (Option 4)**

Customers must be able to view a clear order timeline with meaningful status changes. Where the selected courier supports a reliable integration, the system should also show courier tracking events and the latest available tracking information, along with an estimated delivery date when the courier or a validated internal calculation can provide one.

The tracking experience must:
- Present a customer-friendly timeline from order placement through fulfilment and delivery, without exposing internal-only notes or sensitive operational details.
- Show courier tracking references and events when available through an approved courier integration. Clearly distinguish live/partner-provided tracking from the last status recorded by NollyJolly.
- Display an estimated delivery date or window only when there is a reasonable source for it; identify estimates as estimates and update them when new information arrives.
- Send relevant status notifications to customers using their permitted contact channels and applicable consent/preferences.
- Detect configurable exceptions such as delivery delays, failed delivery attempts, stalled tracking, unexpected status sequences or unusual tracking activity, then create an actionable staff alert/escalation.
- Notify customers when an exception materially affects their delivery or requires an action from them, using clear and accurate wording.
- Handle missing, delayed, duplicated or out-of-order courier events safely. Validate incoming events, process them idempotently, and do not let an untrusted tracking event directly trigger a refund or other financial action.
- Preserve an auditable record of tracking events, their source and receipt time, estimated-delivery changes, alerts, staff actions and customer notifications.

Live courier tracking depends on the chosen courier's API/webhook capability, commercial access and service reliability. If a courier does not provide live tracking, the customer sees the latest status recorded by NollyJolly and the system must not imply that it has real-time visibility.

Detailed event mapping, delay thresholds, estimated-delivery calculation, notification rules, courier-specific contracts and escalation ownership remain open for detailed design. This approval does not authorise a courier contract, live integration or implementation.


## 7.22 Customer order notifications and delivery monitoring (DB-022)

**Approved business requirement — configurable multi-channel notifications with delivery monitoring (Option 4)**

NollyJolly should support customer order notifications through email, SMS and WhatsApp, subject to customer contact details, channel availability, applicable consent and provider capabilities. Customers should be able to manage their permitted notification preferences without suppressing essential transactional or legally required communications where those must still be sent.

The notification system must:
- Support configurable notification rules for meaningful order events, including order receipt, confirmation, payment updates, preparation, dispatch, delivery progress, delivery completion, cancellation/change decisions and material delivery exceptions.
- Select eligible channels using customer preferences, consent, message purpose, verified contact details, provider availability and owner-configured fallback rules.
- Allow the owner to configure which events use which channels, message templates, fallback order, retry limits, retry intervals and escalation conditions.
- Use approved, versioned templates with clear language; support the website's planned languages and avoid exposing sensitive order or payment information in message content.
- Track each notification attempt and its provider response/status. Distinguish queued, accepted by provider, delivered where delivery receipts are available, failed and unknown; do not claim delivery when the provider cannot confirm it.
- Retry transient failures within configured limits using safe idempotency/deduplication so retries do not create duplicate customer messages.
- Alert the appropriate staff when an important notification repeatedly fails, remains in an unknown state beyond a configured period, or cannot be sent through any permitted channel.
- Provide an operational view of failed/at-risk notifications and the ability for authorised staff to take a recorded follow-up action, such as contacting the customer through an approved alternative channel.
- Respect opt-outs and consent for promotional messages separately from transactional notifications. Do not treat an order phone number or email as blanket consent for marketing.
- Protect provider credentials, validate provider callbacks where supported, apply rate/cost controls and retain only the notification content and delivery metadata needed for operations and audit.
- Preserve an audit trail of rule/template versions, channel selection, attempts, provider events, retries, failures, staff interventions and relevant consent/preference changes.

Email, SMS and WhatsApp availability, pricing, regional delivery, template approval requirements, sender registration and delivery receipts must be verified with the selected providers before launch. If a channel is unavailable or a customer has not permitted it, the system must use only an eligible configured fallback and must not imply that a message was sent or delivered.

Detailed event-to-channel mapping, provider selection, template wording/translations, retry schedules, cost limits, retention periods and escalation ownership remain open for detailed design. This approval does not authorise purchasing messaging services, sending live messages or implementing integrations.


## 7.23 Customer returns, exchanges and refunds (DB-023)

**Business Owner selection: Option 4 — configurable, automated returns/exchanges workflow with staff escalation, subject to Nepalese law.**

NollyJolly must provide a clear and accessible return, exchange and refund process. The policy must protect legitimate customer rights while also protecting the business from unreasonable or abusive requests. A mandatory process for receiving, recording and assessing return requests does not mean every request must be approved: eligibility and remedy depend on the legal ground, product condition, evidence and applicable policy. No store policy or automated rule may reduce a right that applicable Nepalese law gives the customer.

**Legal compliance baseline to verify before launch**

The design must account for, at minimum:
- Consumer Protection Act, 2075, Section 14, including the statutory seven-day return provision and its stated exceptions, including goods already used, altered quality/quantity and broken seals in sealed goods.
- Electronic Commerce Act, 2081, Section 10, concerning goods that do not conform to the description disclosed under Section 6, including its unused/undamaged condition requirement, unconditional acceptance for a qualifying return, and exchange/refund provisions.
- Electronic Commerce Act, 2081, Section 15(h), concerning the list-based e-commerce business's obligation to accept return/cancellation/discontinuation and refund where goods do not conform to the display or mutual agreement, are delivered later than the predetermined time, or are defective.
- Other applicable consumer, product-specific, warranty, payment, tax and e-commerce requirements, including any amendments, regulations, authoritative directions or judicial interpretation in force at launch.

These provisions must be read together by a Nepal-qualified legal adviser before the final public policy is published. The system must not assume that a single general change-of-mind rule resolves every statutory return, defect, delay, warranty or description-mismatch case. Where legal requirements conflict or their interaction is uncertain, the case must be routed for human/legal review rather than automatically rejected.

**Fair product-condition assessment**

- Distinguish a change-of-mind request from a complaint about a defective, damaged, incorrect, late-delivered or misdescribed product.
- For ordinary change-of-mind requests, record whether the product is unused, unwashed, unaltered, clean, complete and in its original packaging/tags where relevant, applying only conditions permitted by law.
- Clothing that has been worn, washed, stained, soiled, altered or otherwise used may be ineligible for an ordinary change-of-mind return where the applicable statutory exception permits rejection. A customer wearing an item once or twice and returning it dirty must not automatically receive a change-of-mind refund.
- Do not use a used-goods exclusion to dismiss a genuine claim that a manufacturing defect, hidden fault or other legally actionable problem existed at delivery or became apparent during normal use. Such claims require assessment under applicable law and any valid warranty/guarantee.
- Do not reject a legally valid claim merely because original packaging or tags are missing if that condition is not a lawful basis for rejection in the circumstances.
- Product categories with hygiene, safety, customisation, perishability or seal considerations may have category-specific rules only where supported by applicable law and clearly disclosed before purchase.
- Product pages and checkout must clearly disclose returnability, applicable conditions and time limits as required by the Electronic Commerce Act, 2081, Section 6(k), and related contract terms.

**Customer request and staff workflow**

The system must:
- Let customers submit a return, exchange, defect, wrong-item, description-mismatch, late-delivery or refund request against an order/item, with a reason, description and optional supporting photographs/documents.
- Capture delivery date, request date, product category, item/variant, order and payment status, declared reason, product-condition responses, evidence, policy version and applicable legal-rule version.
- Apply owner-configured rules only within legally reviewed boundaries. Rules may set operational windows, evidence prompts, category handling, pickup/inspection steps, staff assignment and escalation; they must not silently override statutory rights.
- Determine whether a request can be auto-approved, requires physical inspection/staff review, or must be escalated for legal/manager review. Ambiguous or disputed cases must not be automatically rejected.
- Provide clear reasons and next steps to the customer. A rejection must include the specific factual and policy/legal basis, be recorded and allow escalation or complaint handling.
- Coordinate return pickup/drop-off, item receipt, inspection, quarantine/restocking/damage disposition, exchange stock reservation and refund approval as separate traceable steps.
- Never restock a returned item as sellable until an authorised inspection confirms its condition and suitability.
- Require authorised human approval for refunds and material financial adjustments, with approval limits, separation of duties and audit records. Automation may calculate or prepare a refund request but must not issue an unapproved payment.
- Use idempotency to prevent duplicate pickup instructions, exchanges, stock movements or refunds. Preserve the original order and financial history.
- Notify customers when the request is received, under review, approved/rejected with reasons, item received/inspected, exchange dispatched or refund initiated/completed.
- Record every decision, policy version, evidence access, staff action, stock disposition, refund status and customer communication in an auditable history.
- Provide a complaint/grievance route and track statutory response deadlines after the applicable legal requirements are verified.

**Business protection and customer fairness**

NollyJolly may protect itself against return abuse through clear pre-purchase disclosures, reliable size charts and product descriptions, delivery-condition records, tamper-evident packaging where appropriate, time-stamped evidence, item inspection checklists, fraud/risk escalation and consistent documented decisions. Such controls must be proportionate, privacy-conscious and must not create unlawful barriers to a valid customer claim.

**Legal verification gate**

Before launch, a Nepal-qualified lawyer must review the complete return/exchange/refund policy, including the interaction of Consumer Protection Act, 2075, Section 14 and Electronic Commerce Act, 2081, Sections 10 and 15(h); clothing use/soiling scenarios; defect and hidden-defect claims; category-specific hygiene rules; delivery-delay remedies; refund timing and method; and customer complaint handling. The final legal interpretation and approved policy version must be recorded before enabling automated eligibility decisions in production.

Detailed eligibility matrices, category exceptions, evidence standards, pickup fees, refund timing, exchange pricing, complaint deadlines and role/approval thresholds remain open for detailed design and legal verification. This approval records the business requirement and safeguards only; it does not authorise implementation or live refunds.


## 7.24 Electronics warranty and after-sales support (DB-024)

**Business Owner selection: Option 4 — configurable warranty rules with automated claim checks, tracking and staff escalation.**

NollyJolly must maintain clear warranty information for applicable electronics and provide customers with an online route to submit warranty claims. Warranty terms must be based on verified product, supplier and manufacturer information; the store must not invent, extend or promise coverage that has not been confirmed.

The system must:
- Record warranty applicability, duration, start/end rules, coverage scope, exclusions, responsible party (supplier, manufacturer or NollyJolly), claim channel and required documents for each applicable product or product variant.
- Support owner-configurable warranty rules by product, supplier and manufacturer, with controlled precedence where more than one rule applies. Product-specific disclosed terms must remain traceable to the order.
- Capture the warranty terms/version disclosed at purchase and preserve that snapshot with the order item so later catalogue edits do not rewrite an existing customer's purchase terms.
- Allow customers to submit a claim online against an order item, including the reported fault, date noticed, description and proportionate supporting evidence such as photographs, videos, serial number or proof of purchase where relevant.
- Run automated preliminary eligibility checks using purchase date, recorded warranty period, product identity, claim category and configured terms. The result is an initial assessment, not an irreversible legal decision.
- Route unclear, disputed, exceptional or potentially statutory consumer-rights cases to trained staff or legal review. Warranty rules must not reduce rights available under applicable Nepalese law.
- Track each claim through clear states such as submitted, eligibility check, awaiting information, under review, approved, rejected with reasons, repair arranged, replacement arranged, refund review, resolved and closed. Exact state transitions remain part of detailed workflow design.
- Support repair, replacement and refund pathways, including supplier/manufacturer authorisation, service-centre details, shipment/pickup, item receipt, inspection, repair progress, replacement stock reservation and customer communication.
- Require authorised human approval for refunds and material financial adjustments. Automation may check terms, gather evidence, recommend an outcome or prepare an approval request, but must not issue an unapproved refund.
- Distinguish a warranty remedy from an ordinary change-of-mind return and link the claim to the existing returns/refunds process where appropriate without conflating their legal grounds.
- Record claim decisions, evidence access, supplier/manufacturer communications, repair outcomes, replacement serial/variant details, refund approvals and customer notifications in an auditable history.
- Use idempotency and controlled transitions to prevent duplicate repair requests, replacement dispatches, stock movements or refunds.
- Provide clear customer-facing warranty terms before purchase and make the applicable terms easy to retrieve after purchase.

Warranty periods, coverage, exclusions, repair obligations, statutory guarantees and the responsible party must be verified for each relevant product/supplier arrangement. Before launch, a Nepal-qualified legal adviser should review the customer-facing warranty terms and their interaction with applicable consumer-protection and e-commerce requirements. Supplier/manufacturer agreements and actual service capability must also be verified; the system must not promise a repair or replacement route that NollyJolly cannot operationally provide.

Detailed warranty data fields, rule precedence, eligibility matrix, evidence standards, claim time limits, supplier/service-centre integrations, repair SLAs, approval limits and customer notification templates remain open for detailed design and legal/provider verification. This approval records the business requirement and workflow direction only; it does not authorise implementation, supplier commitments or live warranty decisions.


## 7.25 Product recalls and safety warnings (DB-025)

**Business Owner selection: Option 4 — owner-controlled recall management with affected-stock blocking, customer notification and resolution tracking.**

NollyJolly must have a controlled process to respond to supplier, manufacturer, regulator or other credible product-safety warnings and recalls. Customer and public safety takes priority over sales continuity. The process must support prompt action while preserving an auditable record of the information received and decisions made.

The system must:
- Allow the owner or specifically authorised staff to open a safety case, record its source, date received, reference/notice, affected product identifiers, supplier/manufacturer, batch/lot/serial ranges where known, risk description, required action and supporting documents.
- Support different case types and severity levels, including precautionary safety warning, suspected defect, confirmed recall and regulator/manufacturer instruction. The owner or authorised lead must validate and classify the case; urgent credible risks must not wait for routine administrative review before protective action.
- Identify potentially affected catalogue products, variants, supplier batches, serial numbers, purchase orders, receipts, current stock and historical customer orders using the identifiers actually available. Where batch/serial traceability is missing or incomplete, clearly flag uncertainty and widen the review rather than presenting the result as complete.
- Place affected stock into a blocked/quarantined status so it cannot be sold, reserved, picked or dispatched while the safety case is active. Prevent staff or automated replenishment processes from silently reactivating it. Release requires an authorised, recorded decision supported by the recall resolution.
- Identify affected customers and order items where traceability permits, and support prompt, owner-approved customer communications through eligible channels. Messages must explain the affected item, known risk, what the customer should do, how to obtain help and any verified remedy; do not minimise or speculate about the risk.
- Support configurable response plans, including stop-sale, stop-dispatch, stock quarantine, supplier/manufacturer coordination, customer notification, return/collection, inspection, repair, replacement, refund or safe disposal, as applicable to the notice and verified legal requirements.
- Track supplier/manufacturer instructions, regulator communications, deadlines, affected quantities, customer contact attempts, responses, returned units, remedy status and final disposition.
- Escalate serious, uncertain or time-critical safety cases immediately to the owner and designated responsible staff. Provide a clear case dashboard showing open cases, severity, affected stock, potentially affected orders/customers, notification progress, deadlines and unresolved actions.
- Require human authorisation for closing a recall, releasing quarantined stock, approving financial remedies or taking other material actions. Automation may identify affected records, block stock under an approved emergency rule, prepare notifications and track responses, but must not independently declare a safety issue resolved.
- Preserve the original notice, evidence, affected-item matching results, rule/configuration version, decisions, approvals, notifications, supplier correspondence, stock movements and customer remedies in an append-only audit history.
- Use idempotent processing so repeated supplier notices, staff actions or webhook events do not create duplicate customer notices, stock movements, collections, replacements or refunds.
- Support correction of an affected-product/batch list without erasing earlier decisions; retain the history of what was known and acted upon at each stage.
- Provide a way for customers to report a safety concern about a product and route it to staff for assessment. Such reports must not be automatically dismissed solely because the item is outside a recorded warranty period.

Safety-case response times, reporting obligations, customer remedies, regulator contacts and disposal requirements must be determined from the specific product, notice and applicable Nepalese law/regulatory guidance. Before launch, a Nepal-qualified legal adviser should review the recall procedure and relevant obligations. Supplier/manufacturer agreements must support timely notice and traceability where possible. If the system cannot reliably identify every affected unit or customer, the interface must disclose that limitation and require a broader manual investigation.

Detailed severity criteria, emergency stop-sale authority, notification deadlines/channels, batch and serial traceability coverage, regulator reporting workflow, collection/disposal arrangements, closure criteria and role permissions remain open for detailed design and legal/provider verification. This approval records the business requirement and safeguards only; it does not authorise a live recall, external notification or implementation.


## 7.26 Customer complaints and disputes (DB-026)

**Business Owner selection: Option 4 — configurable complaint management with automatic routing, deadlines, escalation and full case history.**

NollyJolly must provide customers with an accessible way to raise complaints and disputes about their shopping experience, products, delivery, payments, customer service or other store-related matters. Complaints must be tracked as cases with clear ownership and outcomes. This workflow is distinct from ordinary returns, warranty claims and product-safety recalls, but a complaint may be linked to one or more of those records so the customer does not have to repeat the same information.

The system must:
- Allow customers to submit complaints through the website and, where staff receive them through approved support channels, allow staff to create a case on the customer's behalf while recording the source.
- Capture the customer, relevant order/items where applicable, complaint category, description, preferred contact channel, submitted evidence, received timestamp, language, urgency indicators and consent/privacy constraints relevant to handling the case.
- Support configurable categories such as product quality, inaccurate description, delivery delay or failure, payment/refund issue, staff conduct, privacy/data concern, website/accessibility issue and other/general complaint.
- Use automated categorisation and priority suggestions to assist routing, but allow authorised staff to correct the category or priority. Automation must not silently downgrade a serious complaint or make a final legal determination.
- Assign cases to the appropriate support team or authorised staff based on category, priority, workload and configured rules. Every open case must have a clear owner or queue.
- Let the owner configure acknowledgement and response targets, operating hours, escalation thresholds, assignment rules and customer updates. Track elapsed time, pauses where legitimately configured, approaching deadlines and overdue cases.
- Escalate serious, sensitive, repeated, unresolved or deadline-at-risk complaints to a manager or the owner. Safety risks, suspected fraud, payment disputes, privacy/security incidents and potential legal/regulatory matters must use dedicated escalation paths.
- Provide a customer-facing case reference and status updates that explain what is happening without exposing internal staff notes, security details or another customer's information.
- Keep internal notes separate from customer-visible messages, with access restrictions and audit history for both.
- Support communication through the approved support channels, retaining a unified case timeline of messages, contact attempts, attachments, decisions and status changes. Respect language preferences and applicable privacy/marketing consent rules.
- Link a complaint to an existing order, return, exchange, warranty claim, recall/safety case, payment or delivery record where relevant; avoid creating duplicate operational records for the same underlying issue.
- Define resolution outcomes such as explanation/information provided, correction, replacement, service action, refund request, apology, policy exception, referral/escalation or no action with recorded reasons. Financial remedies must follow the existing authorised approval controls; complaint staff must not gain refund or payout authority merely by handling a case.
- Allow customers to request further review of a decision. Reopened, repeated or unresolved cases must retain the earlier history and be escalated according to owner-configured rules.
- Preserve an auditable case history including original submission, category/priority changes, assignment, deadlines, communications, evidence access, staff actions, approvals, resolution and closure. Do not silently overwrite or delete prior decisions.
- Apply role-based access, least privilege, evidence/file access controls, retention limits and data minimisation, especially for complaints containing sensitive personal information.
- Provide owner reporting on open/overdue cases, complaint categories, response/resolution times, repeat issues, escalation rates and outcomes, using appropriate access controls and aggregated reporting where possible.

Complaint acknowledgement, response and resolution deadlines, external escalation routes, record-retention periods and statutory reporting obligations must be checked against applicable Nepalese consumer-protection, e-commerce, privacy and sector-specific requirements before launch. Owner-configured service targets may be stricter than legal minimums but must not be used to reduce statutory rights or delay a legally required response. A Nepal-qualified legal adviser should review the complaint policy and escalation process.

Detailed category taxonomy, priority criteria, assignment logic, service targets, channel integration, reopen rules, legal escalation contacts, retention periods and role permissions remain open for detailed design and legal/provider verification. This approval records the business requirement and workflow direction only; it does not authorise implementation or external complaint submissions.


## 7.27 Customer account security and session management (DB-027)

**Business Owner selection: Option 4 — configurable customer-account security with suspicious-login detection, alerts and customer-controlled sessions.**

NollyJolly must provide secure, understandable customer account management without making ordinary shopping unnecessarily difficult. Authentication is handled through the approved Supabase Auth platform, with application-side authorization and database access controls enforcing what each authenticated customer may view or change.

The system must:
- Support customer registration, login, logout, verified email addresses, password reset and secure account recovery.
- Support multi-factor authentication (MFA), with customer-friendly enrolment, recovery codes or another securely designed recovery method, and clear guidance when a customer loses access to an authentication factor.
- Allow owner-configurable account-security policies, including MFA requirements or prompts, session duration, re-authentication for sensitive account changes, login protections and alert preferences. Policy changes must be versioned and audited.
- Detect and respond to suspicious authentication patterns using proportionate signals available from the authentication provider and application, such as repeated failed attempts, unusual session activity, credential recovery patterns or other risk indicators. Avoid claiming precise location or identity certainty from weak signals.
- Apply appropriate protections such as rate limiting, temporary risk-based challenges or session revocation, without creating an easy denial-of-service path that lets an attacker lock out a legitimate customer.
- Notify customers about important security events through verified and available channels, such as new sign-in alerts, password/email changes, MFA changes, account recovery and session revocation. Notifications must not disclose passwords, authentication secrets or sensitive session tokens.
- Provide a customer security page showing active sessions/devices with useful context where available, such as device/browser type, approximate recent activity and session creation time. Do not present inferred location as exact or guaranteed.
- Let customers review and revoke individual sessions or sign out of all other sessions. Sensitive actions, such as changing the primary email, disabling MFA or changing recovery methods, require appropriate re-authentication or step-up verification.
- Keep session revocation effective on the server side; hiding a session in the user interface is not sufficient. Define token/session expiry and revocation behaviour consistently across web and future platform clients.
- Provide a controlled account-recovery process that verifies ownership without allowing support staff to bypass authentication safeguards merely because a customer requests help. High-risk recovery exceptions require a documented, authorised and audited process.
- Separate authentication identity from customer profile data. Store only necessary profile attributes in application tables; do not use user-editable authentication metadata as an authorization source.
- Enforce customer ownership on all account, address, order, support and personal-data operations through server-side authorization and RLS where applicable. Customers must never be able to access another customer's records by changing an identifier or calling an API directly.
- Support privacy-conscious account security settings and communication preferences, while keeping essential security notices separate from promotional marketing consent.
- Record important security events and administrative actions in restricted audit records, with retention and access controls. Never store plaintext passwords, MFA secrets in application logs, raw recovery codes or session tokens in audit trails.
- Provide account deactivation and deletion-request workflows that preserve records which must lawfully be retained for orders, accounting, disputes, fraud prevention or other legal obligations. Explain retention and anonymisation outcomes clearly and verify them against Nepalese privacy and other applicable laws.
- Test authentication, MFA enrolment/recovery, session listing/revocation, account takeover scenarios, rate limits, IDOR, privilege escalation, notification integrity and cross-device behaviour before launch.

Owner-configurable security policies must balance risk and usability. Policies cannot weaken the approved server-side authorization model or permit customer-controlled profile metadata to grant privileges. The implementation must use supported Supabase Auth capabilities and current platform guidance; exact MFA methods, session controls, risk signals and notification providers must be verified before implementation.

Detailed session model, policy defaults, MFA methods, risk thresholds, alert channels, account recovery verification, privacy retention periods and customer-facing security settings remain open for detailed design and provider/legal verification. This approval records the business requirement and direction only; it does not authorise changes to a live authentication project or production account settings.


## 7.28 Customer sign-in methods and identity-provider choices (DB-028)

**Business Owner selection: Option 4 — email/password, Google sign-in, phone-number OTP, and additional supported sign-in providers where justified.**

NollyJolly should offer convenient sign-in choices while keeping one consistent customer account and security model. The selected direction is:
- Support email address and password sign-in, with verified email and secure password recovery.
- Support Google sign-in through the approved authentication platform, subject to provider configuration and current platform support.
- Support phone-number sign-in using one-time passwords (OTP), subject to reliable Nepal delivery, provider availability, abuse prevention and a verified cost model.
- Allow additional reputable identity providers only when they are supported by the selected authentication platform and make practical sense for NollyJolly's Nepalese customers. The owner must approve each provider before it is enabled.
- Treat all sign-in methods as ways to authenticate the same customer identity, not as separate customer accounts by default. Account linking must use a secure, verified process that prevents an attacker from attaching their identity provider to another person's account.
- Let customers choose from the enabled methods; do not require a customer to use a social provider or provide a phone number unless a specific, lawful business workflow genuinely requires it.
- Keep account recovery available when a customer loses access to one sign-in method. Recovery must verify account ownership and must not allow support staff to bypass security checks informally.
- Apply consistent rate limits, abuse detection, session controls, MFA options and security notifications across supported sign-in methods. A successful Google or OTP sign-in does not automatically remove the need for step-up verification for sensitive account changes.
- Do not store provider passwords or OTP secrets in NollyJolly application tables. Use the authentication provider's supported secure flows; never expose provider secrets in browser code or logs.
- Store only the minimum provider identity references and account-linking metadata required for authentication and support. Avoid collecting unnecessary social profile information.
- Provide clear customer-facing explanations of the available methods and any phone/SMS charges or delivery limitations where applicable. Separate authentication messages from promotional marketing consent.
- Test new-user registration, existing-account sign-in, verified account linking/unlinking, duplicate-account handling, lost-device recovery, OTP expiry/replay, rate limits, provider outage/fallback, session revocation and cross-platform behaviour before enabling each method.

The additional-provider requirement is conditional, not a commitment to integrate every available provider. Before enabling a provider, verify that it is supported by the chosen Supabase Auth configuration, available to the target customer base, consistent with privacy/legal obligations, operationally supportable and cost-effective. The owner-facing settings should remain simple: enable only approved methods and show their operational status.

The exact provider list, OTP delivery provider and cost limits, phone-number verification rules, account-linking rules and fallback behaviour remain open for detailed design and provider/legal verification. This decision records the business direction only; it does not authorise live authentication changes or external provider activation.


## 7.29 Customer registration information and profile completion (DB-029)

**Business Owner selection: Option 4 — flexible registration with progressive collection of customer information.**

Customer registration should ask only for information essential to create and secure an account. NollyJolly should request additional information at the point it becomes necessary for a clear business purpose, rather than making every field mandatory at sign-up.

The selected direction is:
- Keep initial registration short. Collect only the minimum information required by the selected sign-in method and account-security process.
- Request delivery name, contact phone number and delivery address during checkout when needed to fulfil an order. Allow customers to save or manage these details in their profile for future orders.
- Request optional profile details only when they provide a clear customer benefit. Explain why each non-obvious field is needed.
- Do not require a customer to provide a delivery address merely to browse the store or create an account.
- Distinguish required operational information from optional profile information and marketing preferences. Marketing consent must be separate, explicit and withdrawable.
- Validate information on the server as well as in the user interface. Apply field-level access controls and collect only what is needed for the relevant workflow.
- Allow customers to review and correct their profile and saved addresses. Keep order-time address/contact snapshots so later profile edits do not silently change historical orders or delivery records.
- Do not use optional profile data as a condition for access to unrelated account features. Avoid collecting sensitive or unnecessary personal information.
- Show clear prompts when required information is missing for checkout, delivery, account recovery or another specific feature. Explain the purpose and do not block unrelated functionality.
- Define retention, deletion, correction and access workflows in the privacy/data-rights design, subject to legally required record retention for orders, payments, tax and disputes.

The exact registration fields, validation rules, address model, profile visibility, retention periods and customer data-rights workflow remain for detailed schema and legal review. This decision does not authorise collecting additional data without a defined purpose or changing live registration flows.



## 7.30 Customer personal-data privacy and governance (DB-030)

**Business Owner selection: Option 4 — comprehensive privacy governance with customer rights, consent, access auditing, breach response and owner-controlled settings.**

NollyJolly must handle customer personal information transparently, securely and only for defined business or legal purposes. Privacy controls must be practical for customers and straightforward for the owner to operate.

The selected direction is:
- Maintain a documented inventory of personal-data categories, purposes, collection points, systems, recipients/processors, access roles and retention rules.
- Apply data minimisation: collect only information needed for account security, order fulfilment, customer support, legal obligations or a clearly explained optional feature.
- Provide customers with clear privacy information and practical ways to view, correct and submit requests concerning their personal information, including deletion where legally permitted.
- Keep marketing consent separate from account creation and transactional notifications. Record the consent wording/version, time, channel and withdrawal; honour opt-outs.
- Define retention and deletion schedules by data category. Preserve records that must be retained for lawful accounting, tax, payment, fraud-prevention or dispute purposes, and restrict their use after an account deletion request where appropriate.
- Enforce least-privilege staff access, role-based permissions and purpose-limited access to customer records. Sensitive access and administrative changes must be logged with actor, action, target, timestamp and outcome.
- Keep internal notes, credentials, authentication tokens and sensitive operational data out of customer-visible views and ordinary application logs. Protect exports and downloads with authorization and audit controls.
- Maintain appropriate safeguards for data in transit, at rest, backups and third-party processors. Review processor access, contractual terms, location, security posture and data-sharing purpose before enabling an integration.
- Establish a documented incident and personal-data-breach response process: detect, contain, preserve evidence, assess impact, assign responsibility, notify the owner, and meet any legally applicable notification duties and timelines.
- Provide owner-controlled privacy settings for lawful operational choices such as retention configuration, optional analytics and marketing controls. Settings must not disable mandatory security, erase legally required records or reduce customer rights.
- Review privacy controls periodically and when introducing a new data category, feature, provider, AI use or cross-border data flow. Record decisions and approvals.
- Use synthetic or anonymised data in development and staging; do not copy live customer data into non-production environments.

The exact data inventory, retention periods, customer request workflow, breach severity criteria, notification obligations, processor contracts and cross-border transfer controls require detailed design and review against Nepalese law and any other applicable law before launch. This decision records the required governance direction; it is not a legal compliance certification and does not authorise any live data processing changes.



## 7.31 Saved delivery addresses and map-pin locations (DB-031)

**Business Owner selection: Option 4 plus a customer-selected location pin on a map.**

Customers should be able to save and manage multiple delivery addresses with clear labels such as Home, Office and Family. They should be able to select a default address, edit or remove saved addresses where legally and operationally permitted, and add or choose an address during checkout.

The selected direction is:
- Support multiple saved addresses per customer, each with a customer-defined or suggested label and an optional default designation. A customer may change the default at any time.
- Provide a map interface where the customer can place, move and confirm a location pin for the exact delivery point.
- Where the customer chooses to use device location, request permission at that moment and explain why it is needed. Do not access or continuously track device location in the background.
- Allow manual map movement, map search and ordinary address entry as alternatives when location permission is declined, unavailable or inaccurate.
- Store the confirmed coordinates together with a human-readable address and useful delivery details such as recipient name, phone number, ward/locality, street, house/building description, nearby landmark and delivery instructions, where applicable.
- Show the selected pin and address back to the customer for confirmation before saving and before placing an order. Make it easy to correct an inaccurate pin.
- Treat map coordinates as delivery guidance, not proof that a location is serviceable. Validate delivery coverage and any delivery charge using NollyJolly's configured service-area rules; route uncertain locations for staff confirmation.
- Preserve an order-time snapshot of the selected delivery address, coordinates and instructions so later edits to a saved address do not alter an existing order.
- Restrict access to precise delivery coordinates and contact details to staff and service providers who need them to fulfil the order. Do not expose customer address pins publicly or use them for unrelated analytics/marketing.
- Select and verify a suitable map/geocoding provider, Nepal coverage, terms, privacy implications, availability, usage limits and costs before implementation. Provide a usable manual-entry fallback if the map provider is unavailable.
- Test pin placement and correction, GPS permission denied, inaccurate GPS, address search, duplicate addresses, delivery-zone boundaries, checkout snapshots and mobile/browser compatibility.

The exact address fields, coordinate precision, map/geocoding provider, delivery-zone rules, validation and retention controls remain for detailed design and provider/legal review. A map pin is optional customer-supplied delivery information; it does not authorise background location tracking or collection of more location data than necessary.



## 7.32 Customer phone-number verification and sensitive-action checks (DB-032)

**Business Owner selection: Option 4 — verify phone numbers when added, before the first COD order, when changed and for other appropriate sensitive account activities.**

NollyJolly should verify that a customer can receive messages at a phone number before treating that number as verified or relying on it for important order and account workflows.

The selected direction is:
- Require OTP verification when a customer adds a phone number or registers with a phone number.
- Require a verified phone number before the customer's first cash-on-delivery (COD) order. If the number is already verified for the account, do not ask for unnecessary repeat verification unless risk signals or a policy rule justify it.
- Require verification of a new number when a customer changes their phone number. Keep the existing verified number active until the new number is successfully verified, with a secure recovery path if the old number is inaccessible.
- Require step-up verification for other sensitive account activities where proportionate, based on risk and owner-approved security rules. Do not use OTP as the sole safeguard for every high-risk action.
- Generate short-lived, single-use OTP challenges; enforce attempt limits, resend cooldowns, rate limits, abuse detection and safe expiry. Never log or store OTP values in plaintext application logs or expose them to staff.
- Bind each challenge to its intended account, phone number and purpose so an OTP for one action cannot be replayed for another action or account.
- Record verification status, verified timestamp, masked destination, purpose and provider delivery outcome. Store only the minimum challenge metadata needed for security, support and audit.
- Handle delivery failures and provider outages with clear retry limits and a safe alternative support path. Do not mark a number verified when delivery or verification is uncertain.
- Keep transactional OTP messages separate from promotional messages and marketing consent. Explain any applicable SMS charges or delivery limitations.
- Protect against account enumeration, SIM-swap/social-engineering risks and repeated OTP abuse. Staff must not be able to bypass verification informally; exceptional recovery requires an authorised, audited process.
- Test OTP expiry, replay prevention, wrong-code attempts, resend limits, number changes, first-COD gating, provider outage, duplicate numbers and recovery flows across supported devices.

The OTP delivery provider, supported countries/numbers, Nepal delivery reliability, per-message costs, retry thresholds and detailed risk rules remain open for provider verification and detailed design. This decision does not authorise live SMS provider activation or guarantee that OTP delivery is instantaneous or available on every network.



## 7.33 Customer password reset and account recovery (DB-033)

**Business Owner selection: Options 3 and 4 — support both verified email and verified phone OTP, with secure recovery safeguards and staff-assisted handling for exceptional cases. Option 4 includes the recovery channels in Option 3.**

Customers should have practical ways to regain access without weakening account security. The selected direction is:
- Allow password reset through a verified email address and, where the authentication provider supports it securely, through a verified phone-number OTP flow.
- Do not treat an unverified email address or phone number as a valid recovery channel.
- Require the recovery flow to prove control of the relevant verified channel and apply rate limits, short-lived single-use challenges, abuse detection and replay protection.
- Notify the customer through existing verified channels when a password is reset, recovery details are changed or an unusual recovery attempt is detected, where delivery is available.
- Apply additional risk checks when recovery is initiated from an unusual device/location, follows repeated failures, or attempts to change recovery details. Avoid exposing whether an account exists to unauthenticated users.
- Revoke or offer revocation of existing sessions after a successful password reset or account recovery, with stronger session invalidation for suspicious or high-risk cases.
- Provide a controlled staff-assisted recovery path only for exceptional cases where the customer cannot access either verified channel. Staff must follow documented identity checks, least-privilege permissions, separation of duties where appropriate and a complete audit trail.
- Support staff must not be able to view customer passwords, OTP values or authentication secrets, nor bypass verification informally. Any exceptional recovery must be approved by an appropriately authorised role and recorded with the reason, evidence type, actor and outcome.
- Keep recovery messages transactional and separate from marketing consent. Provide clear guidance to customers on keeping their recovery email and phone number current.
- Test email and phone recovery, expired/invalid codes, repeated attempts, channel loss, session revocation, suspicious recovery alerts, duplicate-account risks and staff-assisted exceptions.

The exact recovery factors, authentication-provider capabilities, risk thresholds, notification fallbacks and staff approval matrix remain for detailed design and provider verification. The recovery process must not rely on knowledge-based questions or information easily obtained from public/customer profile data. This decision does not authorise live authentication configuration changes.



## 7.34 Guest checkout and post-purchase account linking (DB-034)

**Business Owner selection: Option 4 — allow guest checkout, optional account creation before or after ordering, and secure linking of eligible guest orders to a customer account later.**

NollyJolly should make purchasing accessible without forcing account creation, while offering customers the benefits of an account when they want them.

The selected direction is:
- Allow customers to place orders as guests without creating a password or full customer account.
- Collect only the contact and delivery information necessary to validate and fulfil the guest order. Verify phone contact according to the approved phone-verification rules, including before the first COD order.
- Offer optional account creation before checkout or after a successful order. Do not make account creation a condition for placing an otherwise eligible order.
- If a customer chooses to create an account during checkout, use the approved sign-in and verification methods and clearly explain what account creation does.
- After ordering, provide a secure way for a guest to create an account and link eligible previous guest orders. Require proof of control of the contact channel associated with the order and any additional verification appropriate to the risk.
- Never link orders solely because a person enters an email address or phone number that appears on an order. Prevent account takeover and cross-customer order disclosure.
- When an order is securely linked, preserve its original guest checkout details and immutable order-time address/contact snapshots. Linking must not rewrite order history, payment records, fulfilment events or audit records.
- Provide customers with access to linked order history while ensuring that unlinked guest orders remain private. Staff-assisted linking must be exceptional, permission-controlled and audited.
- Avoid duplicate customer profiles where a verified guest later creates an account. Define deterministic matching and conflict-resolution rules; uncertain matches must require customer verification or staff review.
- Apply the same pricing, stock reservation, payment, COD, cancellation, return, warranty and consumer-rights rules to guest and registered orders. Guest status must not reduce statutory rights or change the published terms.
- Provide a secure guest order lookup/status path using an unpredictable order reference plus an additional verification factor; do not expose order details through guessable IDs.
- Test guest purchase, interrupted checkout, optional account creation, post-order linking, wrong-contact attempts, duplicate profiles, shared family contact details, privacy isolation and account recovery.

The exact guest identity model, temporary checkout data retention, order lookup verification, account matching rules and link/unlink procedures remain for detailed schema and security design. Guest checkout must not create a weaker security route into customer accounts or order records.


## 7.35 Order invoices and receipts delivery (DB-035)

**Selected business requirement: Option 4 — email plus downloadable invoice/receipt, with WhatsApp delivery where the customer has provided consent and the service is available.**

- Generate an order-specific invoice/receipt after the relevant business event, using the correct document type and verified Nepal legal/accounting requirements. The exact trigger (order placement, payment confirmation, dispatch or another legally appropriate point) and invoice numbering/required fields must be confirmed during accounting and legal design.
- Make the document available to the customer through the relevant order page for secure viewing or download, subject to customer/guest order verification and authorization. Do not expose documents through guessable public URLs.
- Send the invoice/receipt by email to the verified or order-confirmed address where available. Record the document version, recipient, timestamp, provider response and delivery state.
- Offer WhatsApp delivery only where the customer has provided the required consent, the number is eligible/verified as appropriate, and a supported provider/service is available. WhatsApp is an additional channel, not a condition for receiving the document.
- Keep transactional invoice/receipt delivery separate from promotional marketing consent. Consent must be recorded with its purpose, channel, timestamp and applicable notice/version; withdrawal must stop future optional WhatsApp delivery without removing the customer's ability to access required order documents.
- Track channel outcomes accurately (queued, accepted/sent, delivered where provider confirms, failed or unknown). Never describe a message as delivered merely because it was submitted to a provider. Apply bounded retries, fallback rules and staff-visible failure handling without duplicate documents or uncontrolled message costs.
- Preserve the authoritative invoice/receipt and its version in the system. Corrections must follow applicable accounting rules (for example, issuing a credit note or corrected document where required), not silently overwriting an already-issued financial document.
- Enforce role-based access, audit document generation/reissue and delivery events, protect personal and transaction data, and use secure, appropriately expiring document links where links are sent.
- The exact document types, legal invoice fields, tax treatment, numbering, issue/correction rules, retention period, email/WhatsApp providers, consent wording and event triggers remain subject to Nepal-qualified accounting/legal review and provider verification before launch.

This decision specifies delivery channels and customer access; it does not by itself determine when a tax invoice must legally be issued or replace statutory accounting and record-retention obligations.


## 7.36 Multi-shipment invoicing and fulfilment documents (DB-036)

**Selected business requirement: Option 4 — follow verified Nepal accounting requirements and the actual fulfilment arrangement, keeping all documents linked to the original customer order.**

- An order may be fulfilled in one shipment or multiple partial shipments. The system must preserve one parent customer order and record each shipment, its items and quantities, dispatch/delivery events, courier references, and any shipment-specific charges or adjustments.
- The system must determine the appropriate customer-facing financial document(s) from the legally verified invoicing and accounting rules and the actual commercial arrangement. Do not assume that every shipment requires a separate tax invoice, or that one invoice is always sufficient.
- Where a single order-level invoice is legally and commercially appropriate, issue it once and link all relevant shipment records to it. Where separate invoices or other financial documents are required or appropriate for separate supplies, dispatches or transactions, issue them with correct numbering, amounts, tax treatment and references, and link them to the same parent order.
- Distinguish financial invoices/receipts from non-financial fulfilment documents such as packing slips, dispatch notes and delivery confirmations. A shipment document must not be presented as a tax invoice unless it meets the applicable requirements.
- Support partial dispatches and deliveries without marking the whole order delivered prematurely. Reconcile ordered, allocated, shipped, delivered, cancelled and outstanding quantities at order-item level; prevent duplicate shipment quantities and inconsistent fulfilment states.
- Keep document versions and issue history. Corrections, cancellations, credit notes or replacement documents must follow verified accounting rules; never silently overwrite an issued financial document. Ensure totals across documents reconcile to the order and any authorised adjustments without double-charging the customer.
- Make relevant documents securely available to the customer and deliver them through the approved channels from DB-035, respecting consent for optional WhatsApp delivery. Keep document access and delivery status auditable.
- Apply the same controls to refunds, returns, exchanges, COD reconciliation and payment settlement so partial shipments do not cause incorrect payment or refund amounts. Any financial adjustment remains subject to the approved human-approval controls.
- Before launch, obtain Nepal-qualified accounting/legal confirmation of invoice timing, document type, numbering, tax treatment, partial-supply rules, credit/debit note handling, retention and any required customer disclosures. The implementation must reflect those verified rules rather than hard-code an assumed universal rule.

Detailed shipment state transitions, quantity allocation, invoice grouping rules, accounting entries, tax handling, courier event mapping and document templates remain open for detailed design and legal/accounting/provider verification. This decision records the business requirement and design direction only; it does not authorise implementation.


## 7.37 Partial availability and unavailable order items (DB-037)

**Selected business requirement: Option 4 — automatically separate available and unavailable order items, notify the customer, and let the customer decide how to proceed with unavailable items.**

- At order validation and again before fulfilment, check stock and availability at the product-variant level. The server/database remains the source of truth; displayed availability is informational and stock must be atomically reserved according to the approved reservation design.
- When an order contains a mix of available and unavailable items, preserve the parent order and identify each affected order item and quantity. Show the customer which items can proceed and which are unavailable, without silently deleting, substituting or changing any item.
- Where the business rules and stock state permit, allow available items to continue through fulfilment while the unavailable items remain pending the customer's decision. The system must not promise a split shipment date or delivery cost until it can be supported operationally.
- Notify the customer through eligible transactional channels and provide clear actions to wait for restock, remove the affected item/quantity, or cancel the affected item/quantity. The available choices and response window may depend on item type, supplier/preorder terms, order state, payment status and fulfilment stage, but must be disclosed and legally reviewed.
- Ask for and record the customer's explicit confirmation before changing quantities, removing items, cancelling item lines, changing shipment plans or applying any financial adjustment. If the customer does not respond within a configured window, follow a clearly disclosed, legally reviewed default or escalate to staff; do not silently choose a customer-unfavourable outcome.
- Revalidate stock, price, discounts, delivery eligibility and all order totals after the customer's choice. Preserve the original accepted order terms and record subsequent changes as auditable amendments rather than overwriting the history.
- Recalculate shipping charges, free-delivery eligibility, discounts, taxes and payment due/refund amounts using server-side rules. Explain any material change to the customer and obtain confirmation where required before proceeding.
- For prepaid orders, calculate any amount due or refundable and route refunds through the authorised human-approval workflow. For COD orders, update the amount due and courier/COD instructions only after validation and confirmation. Never mark a payment settled or refunded solely because an order item was removed.
- Maintain correct order, order-item, reservation, stock-ledger, shipment, payment and refund relationships. Release reservations idempotently when an item is removed or cancelled; prevent duplicate release, overselling, duplicate refunds or fulfilment of cancelled quantities.
- Track restock estimates as estimates with source and last-updated time. Do not invent or guarantee a restock date when supplier information is missing or uncertain. Provide a staff exception queue for supplier delays, repeated unavailability, customer non-response and fulfilment constraints.
- Keep customers informed of each confirmed change and its effect on the remaining order. Preserve a complete audit trail of availability checks, notifications, customer selections, rule versions, staff interventions, stock movements, shipment changes and financial approvals.
- Apply applicable consumer/e-commerce rights and the approved returns/cancellation policy. Automation must not remove statutory rights or force a customer to accept a substitute, wait indefinitely or pay an undisclosed additional charge.

Detailed availability states, reservation timing, customer response windows, default handling, split-shipment feasibility, shipping/discount recalculation rules, payment/refund transitions and staff permissions remain open for detailed schema/workflow design and legal/provider verification. This decision records the business requirement and direction only; it does not authorise implementation.


## 7.38 Product becomes unavailable after customer payment (DB-038)

**Selected business requirement: Option 4 — offer refund, waiting for restock or a customer-approved alternative, with clear deadlines, price-difference handling and authorised refund approval.**

- Recheck product-variant availability during order processing and before allocation/dispatch. If an item becomes unavailable after payment has been received or confirmed, create an explicit exception against the affected order item and immediately prevent further allocation or dispatch of unavailable quantity.
- Notify the customer promptly through eligible transactional channels. Explain which item and quantity are affected, what is known about the cause, the available choices, any response deadline and the effect on the rest of the order.
- Offer the customer the choice to (a) receive a refund for the affected item, (b) wait for restock where a credible estimate or supplier update is available, or (c) select an alternative product. Do not present an uncertain restock date as a guarantee.
- A substitute must never be selected or dispatched without the customer's explicit informed approval. Show its material attributes, availability, delivery impact and full price difference before confirmation. If the substitute costs more, obtain agreement to the additional amount and an approved payment method before charging. If it costs less, calculate the difference due back to the customer and process it through the authorised refund/credit workflow.
- If the customer chooses to wait, record the choice, date, disclosed estimate/source, agreed terms and any applicable legal or policy limit. Provide updates when the estimate changes materially. Do not leave the customer waiting indefinitely; apply a clear, legally reviewed deadline and offer a refund or other lawful resolution when the deadline is reached or supply becomes impossible.
- If the customer chooses a refund, calculate the affected amount using the original order-item price and applicable discounts, taxes, delivery charges and other legally relevant adjustments. Do not arbitrarily refund less than the amount lawfully due. Refunds and material financial adjustments require the authorised human approval already defined in the security and financial controls.
- Keep the unaffected items moving through fulfilment where operationally and legally appropriate. Recalculate any order-level discount, free-delivery threshold, shipping charge or tax only under disclosed, validated rules; explain material changes and obtain customer confirmation where required. Do not impose an undisclosed penalty or charge because NollyJolly could not supply an item.
- For COD orders, revise the amount collectible and courier instructions only after validation and customer confirmation. For prepaid orders, distinguish the original payment, amount retained for supplied items, amount pending refund and refund completion. Never mark a refund complete until confirmed by the payment provider or reconciled through the approved manual process.
- Maintain consistent order-item, stock reservation, inventory ledger, shipment, payment, refund and accounting records. Release reservations idempotently, prevent duplicate refunds or charges, and ensure an unavailable item cannot be picked, dispatched or counted as fulfilled.
- Record every availability event, customer notification, choice, response deadline, substitute proposal and approval, price calculation, staff intervention, refund approval/provider result, stock movement and state transition in an auditable history.
- Escalate supplier uncertainty, customer non-response, disputed price differences, failed refunds, legal complaints and any case where a lawful remedy is unclear. Automation must not remove statutory consumer rights or automatically reject a valid claim.

Detailed exception triggers, customer response deadlines, restock limits, refund calculation rules, tax/accounting treatment, alternative-product matching, payment-provider refund handling and escalation permissions remain open for detailed design and Nepal legal/accounting/provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.39 Failed COD delivery and customer risk review (DB-039)

**Selected business requirement: Option 4 — assess failed COD deliveries using configurable risk rules, customer notification, an appeal route and human review before restricting COD.**

- Record each COD delivery attempt with the order, shipment, courier/provider event, attempt time, outcome, reason code and available supporting evidence. Distinguish customer refusal or unavailability from courier failure, incorrect address, unreachable contact, operational delay and other causes; do not assume every failed delivery was caused by the customer.
- Assess patterns using relevant delivery history, customer confirmation and recorded reasons. Risk indicators and thresholds must be configurable, proportionate, explainable to authorised staff and periodically reviewed. Avoid treating a single failed delivery as proof of misuse.
- Where appropriate, send the customer a neutral notification explaining the failed attempt and provide a practical way to confirm details, reschedule or explain the circumstances. Keep transactional communications separate from promotional consent.
- If a restriction is being considered, notify the customer of the proposed COD limitation and the reason at an appropriate level of detail, and provide a clear route to explain or appeal. Do not disclose fraud-detection details that would undermine legitimate safeguards.
- A human reviewer with the appropriate permission must approve any restriction of COD access. Support staff may record evidence or recommend review but must not independently impose a restriction unless explicitly authorised under the approved permission model. Record the reviewer, reason, evidence considered, decision, rule/version and effective period.
- Make restrictions proportionate and reviewable. Where appropriate, use a temporary or order-specific control rather than a permanent account-wide block. Provide a route for reconsideration when the customer supplies new information or the underlying delivery issue is corrected.
- Do not restrict prepaid payment methods or customer account access merely because COD is restricted. Any other account or payment restriction requires its own lawful, proportionate basis and authorised review.
- Preserve order, shipment, courier-event, customer-contact, complaint/appeal and audit records with appropriate access controls and retention. Protect customer privacy and do not retain unnecessary sensitive evidence.
- Ensure COD risk controls do not override consumer rights, accessibility needs, courier obligations or a customer's right to raise a complaint. Escalate disputed, ambiguous or potentially discriminatory cases for further review.

Detailed risk signals, thresholds, retention periods, restriction duration, customer messaging, appeal service levels and courier evidence quality remain open for schema/workflow design and Nepal legal/privacy review. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.40 Customer delivery-address changes after order placement (DB-040)

**Selected business requirement: Option 4 — customer self-service address changes before dispatch, with server-side checks and staff escalation for exceptions.**

- Provide a customer-facing way to request and confirm a delivery-address change while the order remains eligible and has not been dispatched. The order's original address and any previously confirmed address must remain in its history; store the newly confirmed address as a versioned change rather than silently overwriting the order-time snapshot.
- Revalidate the new address using the delivery-area rules and available courier/service coverage. A saved address or map pin is not proof that a location is serviceable. Use the confirmed human-readable address, coordinates where available, delivery instructions and customer confirmation; allow manual correction where map/geocoding data is incomplete.
- Recalculate delivery charges, free-delivery eligibility, delivery estimates and any applicable order totals using server-side rules. If the change creates an additional amount due or a refund/credit, explain it and obtain customer confirmation. Any refund or material financial adjustment follows the authorised approval process; never charge an additional amount without explicit customer agreement and a valid payment method.
- Update courier instructions or booking details only after the change is validated and confirmed. If a courier booking already exists, verify whether the provider supports amendment or cancellation/rebooking; do not assume an API capability. Keep the order and courier records consistent and process provider events idempotently.
- Escalate to staff when the new address is outside the service area, courier coverage or pricing cannot be confirmed, the order is being picked/packed or dispatched, the courier booking cannot be amended safely, or the change creates an unresolved payment/fulfilment issue. Staff decisions must follow role permissions and be audit-logged.
- Once a shipment is dispatched, do not permit a silent customer-side overwrite. Provide a separate request workflow for courier/staff review, subject to courier capability, safety, cost and customer confirmation. Clearly communicate that a post-dispatch request is not guaranteed until confirmed by the courier or authorised staff.
- Notify the customer of the accepted change or the reason it requires staff/courier handling. Preserve the original and revised address snapshots, actor, timestamps, validation results, customer confirmation, rule version, courier response, charge/refund calculation and staff interventions in the audit history.
- Restrict access to precise address and location data to staff and providers who need it for fulfilment. Do not enable background location tracking. Apply the approved privacy, retention and customer-data access controls.

Detailed eligibility cut-offs, address validation/geocoding provider, courier amendment capabilities, pricing rules, payment adjustments and staff permissions remain open for schema/workflow design and provider/legal verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.41 Customer delivery date and time-slot changes (DB-041)

**Selected business requirement: Option 4 — customer self-service selection of an available delivery date or time slot before dispatch, with automatic capacity, courier, location and charge validation and staff escalation for exceptions.**

- Allow customers to request and confirm a different delivery date or time slot while the order/shipment remains eligible and has not been dispatched. Show only dates and slots that the system can currently offer based on configured operating days, cut-off times, fulfilment capacity, delivery area and available courier/service information.
- Treat a displayed slot as provisional until the server validates and reserves the relevant capacity. Use an atomic, time-limited reservation or equivalent concurrency-safe mechanism so simultaneous customers cannot overbook the same constrained capacity. Expire or release unused slot reservations idempotently.
- Revalidate the order's delivery address and service area, courier coverage, shipment readiness, current capacity and any applicable delivery charge before confirming the change. Do not promise a courier time window unless the courier/provider actually supports and confirms it; distinguish NollyJolly's requested/preferred slot from a courier-confirmed appointment.
- Explain any delivery fee, surcharge, discount or other amount change before confirmation. Obtain explicit customer agreement before collecting an additional charge; any refund or material financial adjustment must follow the authorised approval workflow. Recalculate all amounts server-side.
- Update courier bookings or instructions only after validation and customer confirmation. Verify the selected provider's ability to amend or rebook; do not assume API support. Process courier events idempotently and retain the provider's confirmation or failure response.
- Escalate to staff when the requested date/slot is full or unavailable, courier coverage or timing cannot be confirmed, the order is already being picked/packed or dispatched, the provider cannot amend an existing booking, or payment/fulfilment consequences are unresolved. Staff actions must follow role permissions and be audit-logged.
- After dispatch, provide a separate courier/staff request process rather than allowing a customer-side overwrite. A post-dispatch change is not confirmed until accepted by the courier or authorised staff.
- Notify the customer when a change is confirmed, rejected or awaiting staff/courier review. Preserve the original promised date/slot, revised request, confirmed slot, capacity reservation/release, validation results, customer confirmation, charges, courier response, rule version and staff interventions in the order/shipment history.
- Apply the same controls to split shipments independently where separate parcels have different readiness, routes or delivery capacity. Do not imply that all items will arrive together unless the fulfilment plan confirms it.

Detailed slot granularity, operating calendars, cut-off rules, capacity definitions, reservation expiry, courier appointment capability, fees, customer change limits and exception service levels remain open for schema/workflow design and provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.42 Delivery-delay detection, customer updates and resolution tracking (DB-042)

**Selected business requirement: Option 4 — automatically detect delivery delays, notify customers, provide updated estimates where reliable, escalate serious cases to staff and track resolution through delivery.**

- Monitor order and shipment progress using recorded fulfilment milestones, courier/provider events and configured delivery commitments. Detect potential delays using the promised delivery date/time, last verified tracking event, missed milestones and provider/service-specific rules. Distinguish a confirmed delay from a risk or stale tracking feed.
- Send eligible transactional notifications when a delay is detected, explaining what is known, the last verified status and the next expected update. Do not present an inferred or stale estimate as a confirmed delivery promise. Show the source and last-updated time for courier-derived status where useful.
- Provide a revised delivery estimate only when supported by current, sufficiently reliable fulfilment or courier information. If no reliable estimate exists, say that the timing is being checked and provide a next-update expectation rather than inventing a date.
- Escalate serious, repeated or unresolved delays to the staff exception queue according to owner-configurable rules, including missed delivery commitments, stalled tracking, failed delivery attempts, lost/damaged parcel indicators, courier service incidents and customer complaints. Staff must be able to record contact with the courier and customer, investigation notes, next action and accountable owner.
- Keep the customer informed when the status materially changes and when the issue is resolved. Support authorised staff updates where a courier has no integration or tracking is incomplete; clearly distinguish manually verified information from automated provider events.
- Track each delay case from detection through investigation, customer/courier communication, revised estimate or other agreed resolution, delivery confirmation or escalation/closure. Do not automatically mark an order delivered based only on an unverified event or close a case merely because a notification was sent.
- A delay event must not automatically trigger a refund, cancellation, compensation, COD restriction or other material financial/customer-account action. Apply the approved cancellation, returns/refunds and complaint workflows, preserve statutory rights, and require authorised human approval for financial remedies.
- Process courier events idempotently and protect against out-of-order, duplicated or contradictory events. Preserve raw provider event references/payloads under appropriate access and retention controls, normalised event history, detection rule/version, notification attempts and delivery status, revised estimates, staff actions and resolution evidence.
- Apply monitoring and escalation independently to each shipment in a split order. Give customers a clear view of which parcel is delayed and which parcels remain on schedule; do not treat partial delivery as completion of the whole order.
- Use owner-configurable thresholds and notification templates with sensible safeguards against excessive alerts. Respect transactional communication channel availability, customer contact preferences and applicable consent requirements; failed notifications should be visible to staff when important.

Detailed delay thresholds, promised-date calculation, stale-feed rules, estimate confidence, notification cadence, courier event mappings, escalation service levels, case closure criteria and compensation policy remain open for schema/workflow design and provider/legal verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.43 Delivery confirmation and proof of delivery (DB-043)

**Selected business requirement: Option 4 — use courier delivery evidence, such as OTP or authorised proof of delivery where supported; notify the customer, allow problem reports and escalate missing or disputed confirmations to staff.**

- Treat delivery confirmation as a shipment-level event. For split orders, confirm each parcel independently and mark the overall order delivered only when all required shipments have reached an appropriately verified terminal state or an authorised exception has been recorded.
- Use the courier's authenticated delivery event and available proof of delivery where the provider supports it. Possible evidence includes a provider-verified delivery OTP, recipient acknowledgement, timestamp, delivery location or authorised proof document/photo, but collect only evidence that is necessary, lawful, proportionate and actually supported by the selected courier and contract. Do not assume every courier provides every evidence type.
- Where a delivery OTP is used, generate or obtain it through a secure, purpose-bound process; keep it short-lived and single-use, rate-limit attempts, avoid exposing it in public tracking pages or ordinary staff notes, and store only a protected verification result or appropriately protected representation. Define a safe fallback for customers who cannot receive or use an OTP, with authorised alternative proof and staff review rather than automatic failure.
- Notify the customer when delivery is reported as complete, identifying the relevant shipment and providing a simple way to report non-receipt, damage, missing items or delivery to the wrong person/location. Distinguish courier-reported delivery from independently verified customer acknowledgement; do not claim the customer personally received the parcel unless the evidence supports that statement.
- Provide a clear reporting window and accessible support route, but do not use an internal reporting deadline to remove statutory consumer rights or prevent a customer from raising a legitimate later-discovered issue. Preserve the applicable returns, warranty, complaint and legal processes.
- If courier evidence is missing, contradictory, unverifiable or disputed, or the customer reports non-receipt, create a staff exception case. Staff must investigate with the courier and customer, record evidence and outcome, and follow role permissions. Do not automatically close a dispute, deny a claim or issue a refund solely from a courier status flag.
- Do not automatically trigger a refund, replacement, COD settlement, customer penalty or account restriction from a delivery event alone. Financial remedies and material adjustments follow the authorised approval process; COD reconciliation must use verified courier/remittance records and the approved reconciliation workflow.
- Protect proof-of-delivery data, especially photographs, signatures, OTPs and precise location information. Restrict access to staff with a fulfilment or dispute-resolution need, protect customer access, apply retention/deletion rules reviewed for legal requirements, and avoid unnecessary collection of bystander images or sensitive information.
- Process provider events idempotently and defend against duplicate, delayed, out-of-order, forged or contradictory callbacks. Verify provider authenticity/signatures where available; preserve provider event identifiers, verification outcome, evidence references, timestamps, notification status, customer reports, staff investigation and final resolution in an auditable history.
- Where a courier does not provide reliable electronic evidence or an integration is unavailable, support a controlled manual confirmation workflow with the source, staff identity, time, evidence reference and review status clearly recorded. Manual entry must not be presented as a provider-verified event.

Detailed OTP delivery and fallback methods, evidence types, customer reporting windows, retention periods, courier event authentication, manual verification permissions and COD reconciliation rules remain open for schema/workflow design and courier/legal/privacy verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.44 Incomplete orders and missing-item reports (DB-044)

**Selected business requirement: Option 4 — customer online missing-item report with optional evidence, automatic order/shipment checks, staff investigation and an authorised replacement or refund process.**

- Provide a customer-facing report flow linked to the relevant order, shipment and order items. Allow the customer to identify the missing product/variant and quantity, describe the issue and submit optional supporting evidence such as packaging or parcel photographs. Do not make a photograph mandatory where it is unavailable or inappropriate.
- Validate the report against the order and shipment records, item quantities, split-shipment plan, dispatch/packing records and available courier/proof-of-delivery events. Detect duplicate reports and prevent the same missing quantity from receiving duplicate remedies. Automated checks may prioritise or flag inconsistencies but must not automatically reject a plausible customer report solely because a system or courier record says the parcel was complete.
- Distinguish an item omitted during packing, a parcel or shipment not yet delivered, a partial shipment, a courier-reported complete delivery, a damaged parcel and an item allegedly delivered to the wrong recipient/location. If other parcels remain in transit, explain that clearly and keep the report associated with the affected shipment/item without treating undelivered goods as delivered.
- Acknowledge the report with a case reference and status. Route it to a staff investigation queue using configurable priority and escalation rules. Staff should be able to review packing/dispatch records, parcel weight or scan data where available, courier evidence, customer-provided evidence and relevant communications; record findings, contact the courier/customer and request proportionate additional information where necessary.
- Keep customer-submitted evidence private and access-controlled. Limit collection to relevant material, avoid requesting unnecessary personal or bystander information, apply file type/size and malware checks, and define retention and deletion rules subject to legal and dispute requirements. Do not expose internal investigation notes or another customer's data.
- Resolve the case using an authorised outcome such as locating/dispatching the missing item, sending an approved replacement, issuing an authorised refund/credit or explaining a substantiated finding. Never send a replacement or issue a refund automatically merely because a form was submitted; financial remedies require the established human approval and payment controls. Any replacement must be available, correctly priced and linked to the original order/case without duplicate payment.
- Preserve customer statutory rights and the approved returns, complaint and dispute processes. Internal evidence requirements, response windows or automated risk scores must not be used as an absolute barrier to a legitimate claim. Escalate ambiguous, disputed, repeated, high-value, safety-related or potentially fraudulent cases to an appropriately authorised reviewer.
- Notify the customer of meaningful status changes and the outcome, with a clear route to request review or reopen where new evidence or a continuing issue exists. Do not describe a courier event as proof that the customer personally received every item unless the evidence supports that conclusion.
- Maintain an auditable history of the report, affected item/quantity, shipment links, evidence references, automated checks and rule versions, staff access/actions, courier enquiries, decisions, approvals, replacement/refund links and customer notifications. Process retries and remedy actions idempotently; maintain consistency across order items, inventory, shipments, payments and accounting.
- For split orders, assess missing quantities at the individual shipment and item level. A parcel's successful delivery must not close a report concerning a different parcel, and partial delivery must not be treated as fulfilment of the entire order.

Detailed reporting windows, evidence standards, investigation service levels, courier data availability, duplicate-claim controls, remedy choices, retention periods and legal escalation rules remain open for schema/workflow design and Nepal legal/privacy/provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.45 Products damaged during delivery (DB-045)

**Selected business requirement: Option 4 — customer-facing damage report with optional photographs, shipment evidence checks, staff investigation and an authorised replacement or refund process.**

- Provide a simple customer report flow linked to the relevant order, shipment and affected order item(s). Let the customer describe the damage, identify affected quantities and submit optional photographs or other relevant evidence. Evidence should help the investigation but must not be an absolute prerequisite where the customer cannot reasonably provide it.
- Record when the customer received or discovered the damage, the shipment and item concerned, the reported condition, packaging condition where relevant, and the customer's requested resolution. Preserve the order-time product description, disclosed condition, warranty/return terms and applicable policy version so the claim can be assessed against what was actually sold and promised.
- Check available fulfilment and courier evidence, including packing/dispatch records, parcel scans, delivery events, proof-of-delivery material and any recorded packaging or parcel-condition evidence. Distinguish damage that may have occurred before dispatch, during transit, at delivery or after receipt; do not assume the cause from a courier status alone.
- Acknowledge the report with a case reference and status, then route it to a staff investigation queue using configurable priority and escalation rules. Staff may request proportionate additional information, contact the courier or supplier, inspect returned goods where appropriate and record the evidence and reasoning. Do not demand irrelevant or excessive information.
- Support item- and quantity-level outcomes, including repair where appropriate, replacement, return/collection, refund or a reasoned explanation after investigation. A damaged item must not be silently treated as an ordinary change-of-mind return. Preserve statutory rights for defective, damaged, misdescribed or otherwise non-conforming goods; store policy and automation must not narrow legal remedies.
- Do not automatically reject a claim solely because the customer did not report it immediately, lacks photographs, or the courier marked the shipment delivered. Use legally reviewed reporting guidance and escalation for late-discovered, disputed, ambiguous, high-value, safety-related or potentially fraudulent claims. Any legal time limits and the treatment of latent damage require Nepal-qualified legal review.
- Require authorised human approval for refunds, financial adjustments and material replacement commitments under the established permission and audit model. A submitted report alone must not trigger a refund or replacement. Check replacement availability and link any replacement shipment to the original order and case without duplicate charging or duplicate remedy.
- Protect uploaded photographs and other evidence with file validation, malware scanning, access controls, secure storage and retention/deletion rules. Collect only relevant images; avoid unnecessary capture of people, homes, precise location or other sensitive information. Restrict evidence access to staff who need it for fulfilment, claims or dispute resolution.
- Keep customer-facing updates separate from internal investigation notes. Notify the customer of meaningful status changes and the outcome, provide a clear route to ask for review or raise a complaint, and preserve a complete timeline of reports, evidence references, courier/supplier enquiries, staff actions, decisions, approvals, remedy links and notifications.
- Handle split shipments and partial damage at shipment, item and quantity level. Damage to one parcel must not incorrectly mark unaffected parcels or items as damaged, and a resolution for one item must not silently close another item's claim. Make claim creation, evidence processing and remedy execution idempotent and consistent with inventory, returns, shipments, payments and accounting records.

Detailed reporting guidance, investigation service levels, courier evidence availability, inspection/collection rules, remedy workflows, evidence retention and legal time limits remain open for schema/workflow design and Nepal legal/privacy/provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.46 Wrong product, colour, size or variant received (DB-046)

**Selected business requirement: Option 4 — online report with optional photographs, automatic comparison of ordered and dispatched items, staff investigation and an authorised correct-item replacement or refund process.**

- Provide a customer-facing report flow linked to the order, shipment and affected order item. Let the customer identify what was received and what is wrong (wrong product, colour, size, model, specification or other variant), describe the issue and attach optional photographs of the item, label, packaging or barcode where useful. Do not make photographs mandatory in every case.
- Compare the immutable order-item snapshot with the product variant actually picked, packed and dispatched. Where available, use SKU/barcode scans, warehouse pick/pack records, parcel contents records, shipment assignment and courier evidence. Check whether the customer ordered the correct variant and whether the catalogue description, image, size chart or variant mapping may itself have been inaccurate. Do not rely on the current catalogue alone; preserve what the customer saw and purchased at order time.
- Distinguish a warehouse picking/packing error, supplier substitution, catalogue or variant-data error, customer ordering selection, courier parcel mix-up and an unclear or disputed case. Automated comparisons may identify likely discrepancies and prioritise investigation, but must not automatically reject a plausible customer report when scan or dispatch records are missing, unreliable or contradictory.
- Acknowledge the report with a case reference and status. Route it to staff for review using configurable priority and escalation rules. Staff should be able to compare order and dispatch records, review relevant evidence, contact the customer/supplier/courier and record findings and reasons. Request only proportionate additional information.
- Support appropriate item-level outcomes, including sending the correct item, arranging return or collection of the incorrect item where appropriate, exchange, refund or another lawful resolution. Confirm the correct replacement variant and availability with the customer before dispatch; do not silently substitute another colour, size, model or specification. Avoid charging the customer again for correcting a NollyJolly fulfilment error. Any price difference or customer-requested alternative must be clearly explained and confirmed before changing the order or taking payment.
- Preserve statutory consumer rights where goods do not match the description, order or agreement. Do not classify a wrong-item claim as an ordinary change-of-mind return or apply a restocking fee by default. Store policy and automation must not narrow statutory remedies. Escalate ambiguous, disputed, high-value, repeated or legally sensitive cases for authorised review rather than automatic rejection.
- Require authorised human approval for refunds, financial adjustments and material replacement commitments under the established permission and audit model. A submitted report or automated mismatch alone must not trigger a refund or replacement dispatch. Link any replacement shipment, return authorisation, inventory movement, refund and accounting entry to the original order item and case, preventing duplicate remedies or charges.
- Keep incorrect goods in an appropriate return/quarantine workflow when return is necessary; do not restock or resell them until inspection and condition checks are completed. Record return condition, serial/IMEI or batch identifiers where relevant and lawful, supplier recovery/claim status, and the final inventory disposition. Do not require a return where the approved legal or operational resolution does not require one.
- Protect customer-submitted images and product/parcel evidence with file validation, malware scanning, secure storage, access controls and appropriate retention/deletion rules. Keep internal investigation notes separate from customer-facing updates. Notify the customer of status and outcome, provide a clear review/complaint route and retain a complete audit trail of reports, comparisons, evidence, staff decisions, approvals, return/replacement/refund links and notifications.
- Assess split shipments and multiple order items independently. A correct item in one parcel must not close a claim about a wrong item in another parcel. Make report intake, inventory changes, replacement dispatch and financial remedies idempotent and consistent across orders, shipments, returns, stock, payments and accounting.

Detailed evidence standards, scan coverage, return/collection arrangements, response times, replacement rules and legal treatment remain open for schema/workflow design and Nepal legal/privacy/provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.47 Quantity shortage in a delivered order (DB-047)

**Selected business requirement: Option 4 — online quantity-shortage report, automatic ordered-versus-dispatched quantity checks, staff investigation and an authorised delivery of the missing quantity or refund.**

- Provide a customer-facing shortage report linked to the order, shipment and affected order item. Let the customer specify the ordered quantity, quantity received and quantity missing, with an optional explanation and optional supporting photographs of the parcel, packaging, contents or labels. Do not make photographs mandatory in every case.
- Compare the immutable order-item quantity with pick/pack records, dispatch scans, parcel/shipment contents, split-shipment allocation, delivery events and any available parcel weight or courier evidence. Calculate the reported outstanding quantity without relying only on the current product catalogue or a single courier status. Where fulfilment records are incomplete, contradictory or unavailable, flag the case for investigation rather than automatically rejecting it.
- Distinguish a genuine packing shortage, an item or quantity allocated to another parcel still in transit, a split shipment, a supplier short-supply before dispatch, a courier parcel loss or partial delivery, and a customer report that remains unclear or disputed. Clearly show customers when the remaining quantity is recorded as part of another shipment and provide its tracking/status where available. Do not treat an undelivered parcel as a delivered shortage or mark the whole order complete while required shipments remain outstanding.
- Acknowledge the report with a case reference and status. Route it to a staff investigation queue using configurable priority and escalation rules. Staff can review order quantities, packing/dispatch records, scan data, parcel weights where available, courier evidence and customer evidence; contact the customer or courier; and record findings and reasons. Request only proportionate additional information.
- Resolve verified shortages through an appropriate outcome: dispatch the missing quantity without charging the customer again where the shortage resulted from NollyJolly fulfilment, arrange an authorised refund for the missing quantity, or explain a substantiated finding and provide a review/complaint route. Confirm availability and delivery arrangements before promising a replacement shipment. If the item is unavailable, explain the options and obtain customer agreement where a choice is required; do not silently substitute another product or variant.
- Ensure partial refunds or credits are calculated against the correct order-item quantity and original transaction, with appropriate treatment of discounts, tax, delivery charges and accounting records as verified for Nepal. Do not refund more than the amount attributable to the missing quantity or create duplicate remedies. Any refund, financial adjustment or material replacement commitment requires authorised human approval under the existing permission model; report submission alone must not trigger payment or dispatch.
- Preserve statutory consumer rights and applicable delivery, non-conformity, cancellation, return and complaint remedies. Internal reporting windows, evidence requirements or automated risk scores must not become an absolute barrier to a legitimate claim. Escalate ambiguous, disputed, high-value, repeated, safety-related or potentially fraudulent cases for authorised review, without assuming that one discrepancy proves customer misuse.
- For split shipments, assess each shipment and item quantity independently. A successfully delivered parcel must not close a shortage report relating to another parcel. Prevent duplicate reports or remedies for the same missing units while allowing a customer to report a separate shortage in a different shipment or item.
- Protect optional customer evidence using file validation, malware scanning, secure storage, least-privilege access and retention/deletion rules subject to legal and dispute requirements. Keep internal notes separate from customer-facing messages. Notify customers of meaningful status changes and retain an auditable history of reported quantities, dispatch comparisons, evidence references, rule versions, staff actions, courier enquiries, decisions, approvals, replacement shipments, refunds and notifications.
- Make report intake, quantity reconciliation, replacement dispatch and refund processing idempotent and consistent across orders, order items, inventory, shipments, payments and accounting. Correct quantity records through controlled, auditable adjustments; do not silently overwrite historical order or dispatch records.

Detailed evidence standards, packing-scan coverage, parcel-weight availability, reporting guidance, investigation service levels, partial-refund allocation, courier procedures, retention periods and legal requirements remain open for schema/workflow design and Nepal legal/privacy/provider verification. This decision records the business requirement and safeguards only; it does not authorise implementation.


## 7.48 Extra item received that was not ordered (DB-048)

**Selected business requirement: Option 4 — online extra-item report, automatic order-versus-dispatch checks, staff investigation and a fair, legally compliant return or other resolution.**

- Provide a customer-facing report flow linked to the order and shipment. Let the customer identify the extra product/variant and quantity, describe what arrived and optionally attach photographs of the item, parcel, packaging or labels. Do not require photographs in every case.
- Compare the immutable order-item snapshot and ordered quantities with pick/pack records, dispatch scans, parcel contents, shipment allocation and available courier evidence. Check whether the item was intentionally included as a disclosed promotion, free gift, bundle component or approved substitution before treating it as an error. Do not rely only on current catalogue data; preserve the offer and order terms shown at checkout.
- Distinguish an accidental packing error, a documented free gift/promotion, a supplier or warehouse labelling error, a parcel mix-up, an item belonging to another customer, and an unclear or disputed case. Automated checks may identify likely causes and route the case, but must not automatically accuse the customer of wrongdoing or impose a penalty.
- Acknowledge the report with a case reference and route it to staff for investigation using configurable priority and escalation rules. Staff may review order, promotion, packing and dispatch records, contact the customer, courier or supplier, and record the evidence and findings. Request only proportionate information.
- If the extra item belongs to another customer or contains another person's information, treat it as a privacy and fulfilment incident: restrict access, avoid revealing the other customer's identity or order details, and arrange a secure, practical recovery through authorised staff/courier. Escalate suspected data exposure or serious security concerns through the incident process.
- If the item was an accidental extra, determine a fair and lawful resolution with the customer. Where return is appropriate and legally permitted, arrange a convenient, documented collection or return at NollyJolly's expense when the error was NollyJolly's; do not require the customer to pay return costs or make unreasonable efforts to correct the business's mistake. Where collection is disproportionate, impossible or not legally appropriate, an authorised alternative may be recorded. Do not automatically charge the customer, deduct money from another refund, or treat silence as consent to purchase the item.
- If the item was clearly disclosed as a free gift or promotion and correctly supplied under the agreed offer, explain this politely and close the report with the supporting order/promotion record. If the customer wishes to keep an accidental extra item, any sale or payment arrangement must be transparent, voluntary and separately agreed; do not create a charge without explicit customer consent.
- Preserve applicable Nepal consumer, contract and privacy rights. Do not make the customer responsible for another customer's parcel or use a blanket policy to demand return of unsolicited goods without legal review. Ambiguous ownership, disputed requests, potential customer harm, or uncertain legal treatment must be escalated for authorised review rather than automatically rejected or charged.
- Record the item and quantity, report, order and shipment comparisons, promotion checks, evidence references, investigation, customer communications, collection/return arrangements, inventory disposition, approvals and outcome in an auditable history. Keep internal notes separate from customer-facing messages and protect uploaded evidence through validation, malware scanning, least-privilege access and retention controls.
- Make report intake, collection scheduling, inventory quarantine/return and any approved financial action idempotent. Do not restock an extra item until its identity, condition, ownership and disposition are verified. Keep the original order and shipment history intact; use controlled adjustments rather than silently rewriting records.

Detailed legal treatment of unsolicited/extra goods, collection obligations, customer cost allocation, reporting guidance, evidence retention, incident escalation and courier procedures remain open for Nepal-qualified legal/privacy/provider verification and detailed workflow design. This decision records the business requirement and safeguards only; it does not authorise implementation.


## Customer reports an order not received despite courier delivery status

**Business Owner selection: Option 4 — online non-receipt report, automated delivery-evidence checks, staff investigation and authorised resolution.**

- Allow a customer to report through the order page that an order or shipment was not received even though the courier reports it as delivered. Link the report to the relevant order and individual shipment; support split shipments independently.
- Check available courier events and proof-of-delivery records, including delivery timestamp, recorded recipient or handover details, OTP/proof status, delivery location evidence where lawfully available, and whether the evidence is missing, stale, contradictory or unverified. Record the source and verification status; do not present courier-reported delivery as independently confirmed customer receipt.
- Notify staff and create an investigation case. Staff may contact the customer and courier, review dispatch and delivery records, and request proportionate additional information where appropriate. Protect recipient and third-party personal information.
- Do not automatically reject a non-receipt claim solely because tracking says delivered, an OTP event exists, or a courier uploaded proof. Equally, do not automatically issue a refund or replacement solely because a customer submitted a claim. Assess the available evidence fairly and escalate disputed, inconsistent, suspicious, high-value or legally uncertain cases for authorised review.
- Record investigation findings and the reasoned outcome. Depending on the facts and applicable law/policy, authorised staff may arrange redelivery/replacement, refund, courier claim or another appropriate remedy. Financial remedies require the established approval controls; prevent duplicate remedies and reconcile any later courier recovery separately.
- Provide the customer with a case reference, status updates and a way to provide relevant information or request review. Preserve customer rights and a complaint/escalation route.
- Make intake, evidence capture, courier enquiries, notifications and approved remedies idempotent. Keep the original order, shipment and courier event history immutable; log staff actions, evidence references, decisions and approvals. Apply least-privilege access, secure evidence storage, retention limits and privacy controls.
- If the courier has no reliable integration or proof capability, provide a controlled manual verification workflow with named staff responsibility and audit history. Do not invent delivery evidence or claim that a check succeeded when the provider did not supply it.

Courier proof types, evidence standards, investigation targets, customer response windows, retention, courier claim procedures and legal treatment remain subject to provider verification and Nepal-qualified legal/privacy review. This decision records the business requirement and safeguards only; it does not authorise implementation.

## Customer reports of counterfeit or suspected counterfeit products

**Business Owner selection: Option 4 — online authenticity report, traceability checks, staff investigation, proportionate sales controls and authorised customer remedy.**

- Allow customers to report a product they believe may be counterfeit or unauthorised through the order page. Support reports before purchase through a separate product-report route where appropriate. Link post-purchase reports to the relevant order, product, variant and supplier/batch/serial identifiers when available.
- Accept optional photographs and relevant details such as packaging, labels, serial or batch markings, seller/manufacturer claims and observed differences. Do not require a customer to expose unnecessary personal information or retain original identity documents.
- Check available product provenance and traceability records, including supplier identity and invoices, import/clearing documentation, batch/serial details, authenticity statements and previous related complaints. Record which checks were actually completed and any gaps; do not treat missing records alone as conclusive proof of counterfeiting.
- Route reports to trained, authorised staff for investigation and supplier/manufacturer verification. Escalate credible, repeated, high-risk or legally uncertain allegations to the owner and appropriate professional or regulatory advice.
- Where credible evidence indicates a material authenticity or safety risk, an authorised person may temporarily pause the affected listing, quarantine identifiable stock and stop fulfilment of affected units while investigating. Scope controls to the affected product, batch or supplier where traceability allows; record the reason, evidence, decision-maker and review point. Do not automatically label a supplier or product counterfeit based only on an unverified allegation.
- If the product is confirmed counterfeit, materially misrepresented or otherwise unlawful, apply the legally appropriate customer remedy, which may include return/collection, replacement or refund, with authorised approval for financial actions. Preserve statutory rights; do not force the customer to resolve the matter directly with the supplier.
- Notify affected customers where a verified issue or recall requires it, coordinate supplier/manufacturer investigation and any required regulator notification through an authorised process, and track stock disposition and corrective actions.
- Maintain an auditable case history: report, evidence references, traceability checks, communications, supplier response, sales/stock controls, findings, approvals, customer remedy and closure rationale. Keep internal investigation notes separate from customer-facing updates and restrict evidence access.
- Make report intake, listing/stock holds, notifications and approved remedies idempotent. Preserve original order, supplier and stock records; correct errors through traceable adjustments rather than silent edits.

Authenticity verification standards, supplier warranties/indemnities, evidence handling, listing suspension criteria, customer notification duties, regulatory reporting, remedies and retention must be reviewed against applicable Nepal law and verified with suppliers/manufacturers and qualified legal advice before launch. This decision records the business requirement and safeguards only; it does not authorise implementation.

## Post-sale product recall and affected-customer management

**Business Owner selection: Option 4 — full recall management covering traceability, sales/dispatch controls, customer notification, safety actions and monitored resolution.**

This decision adds explicit post-sale customer and order handling to the broader product recall and safety-warning requirements in DB-025; it does not create a separate or conflicting recall system.

- Record a recall or safety notice with its issuing source, reference, date, reason, severity, affected product/variant and, where known, batch, serial number, manufacture/import range and effective dates. Preserve the original notice and subsequent updates.
- Match affected identifiers against current stock, reservations, purchase receipts, supplier records, orders, shipments and customer purchase history. Clearly identify incomplete traceability and possible false negatives; do not claim that every affected unit/customer has been found if records are insufficient.
- Apply authorised, appropriately scoped controls to pause affected listings, prevent reservation/picking/dispatch and quarantine identifiable stock. Where a serious and credible safety risk requires urgent action, provide an expedited authorised hold process with immediate owner alert and recorded review.
- Identify customers who may have received affected units, including customers with split or partially fulfilled orders. Create a traceable affected-customer list with the minimum personal data necessary and restrict access to staff handling the recall.
- Send clear, actionable safety notifications through available, appropriate transactional channels (such as email, SMS or WhatsApp), subject to provider availability and lawful contact rules. Explain the product/identifiers, risk, what the customer should do, how to stop using or isolate the product if instructed by the authoritative recall notice, and how to contact NollyJolly. Track queued, accepted, delivered where confirmed, failed and unknown outcomes; escalate failed or unconfirmed critical notices for staff follow-up. Do not claim a message was delivered without confirmation.
- Coordinate customer responses, return/collection, inspection, repair, replacement, refund, safe disposal or other remedy specified by the recall authority/manufacturer and applicable law. Do not invent safety instructions or substitute a less protective remedy for an authoritative recall requirement.
- Track each affected unit/customer case through notification, acknowledgement where needed, action, receipt/inspection, remedy and closure. Record non-response and follow-up attempts without treating silence as proof that the customer is safe or the issue resolved.
- Keep supplier/manufacturer and any required regulator communications, evidence, decisions, deadlines and corrective actions in the recall case. Escalate serious, urgent or legally uncertain recalls to the owner and qualified legal/regulatory advice.
- Releasing quarantined stock, closing a recall or marking an affected-customer case resolved requires an authorised, documented decision. Preserve an audit trail and make bulk notifications, stock holds and remedies idempotent.

Recall classification, mandatory notification timelines and channels, regulator reporting, customer remedy, safety wording, evidence retention and closure requirements must be verified against the actual recall notice and applicable Nepal law with qualified advice before launch. This decision records the business requirement and safeguards only; it does not authorise implementation.

## Customer product-safety incident reporting and response

**Business Owner selection: Option 4 — dedicated safety reporting, risk classification, urgent escalation, affected-product checks, proportionate controls and customer follow-up.**

This decision complements DB-025 and DB-051. It covers individual safety incident reports and routes incidents into the existing recall/safety case process when a broader product or batch risk is identified.

- Provide a dedicated customer-facing safety report route accessible from the order/product page and support area. Accept reports even when the customer cannot find an order record, where a product may have been gifted or purchased elsewhere; collect only the information needed to assess the report.
- Allow optional photographs, video or other supporting details where safe and appropriate, plus product/variant, order reference if available, batch/serial/label details, incident date, description, and whether injury, property damage or ongoing danger is reported. Do not ask customers to recreate a dangerous event or handle/use a potentially unsafe product to obtain evidence.
- Display clear emergency guidance: if someone is in immediate danger or needs urgent medical/fire/electrical assistance, contact the appropriate local emergency service or qualified professional first. NollyJolly support is not an emergency response service and must not delay urgent help.
- Automatically assign a preliminary severity/urgency using conservative rules and available signals, but label it as a triage aid, not a diagnosis or definitive safety assessment. Allow staff to raise severity; uncertain or potentially serious incidents must be escalated promptly to the owner and designated safety lead.
- Check relevant product, variant, supplier, batch/serial, purchase, stock, shipment, warranty, complaint and prior incident records. Identify potential related reports and affected customers, while clearly showing gaps in traceability and avoiding unsupported conclusions.
- Where credible evidence indicates an ongoing or serious risk, an authorised person may immediately pause the affected listing, reservation, picking and dispatch, and quarantine identifiable stock. Record scope, rationale, evidence, decision-maker, timestamp and review status. Urgent temporary holds must trigger immediate owner notification and prompt review; do not automatically impose broad supplier/product bans solely on an unverified isolated allegation.
- Assign a trained staff member to investigate, preserve relevant evidence, contact the customer safely, coordinate with the supplier/manufacturer and determine whether DB-025/DB-051 recall handling or legal/regulatory escalation is required. Keep customer-facing updates separate from internal notes and restrict sensitive incident evidence.
- Track actions and outcomes, including safety advice approved from authoritative sources, return/collection, inspection, repair, replacement, refund, supplier corrective action and any required external notification. Do not generate medical, electrical or other technical safety instructions using AI without qualified verification.
- Keep the reporter informed of case status and provide a complaint/escalation route. Protect personal and potentially sensitive injury information with strict access, minimisation, retention and audit controls.
- Record every triage change, notification, evidence access, investigation, stock/listing control, approval and resolution. Make intake, alerts, holds and approved remedies idempotent. Do not automatically close a serious incident because a customer has not replied.

Incident severity criteria, emergency wording, response targets, reporting obligations, safety instructions, evidence retention and regulator/manufacturer escalation must be verified with qualified Nepal legal and relevant product-safety professionals before launch. This decision records the business requirement and safeguards only; it does not authorise implementation.

## Customer reports of missing accessories or product components

**Business Owner selection: Option 4 — online missing-component report, package-content and packing checks, staff investigation and authorised fulfilment remedy.**

- Allow customers to report missing accessories, parts or required components through the order page, linked to the relevant order line, product, variant and shipment. Examples include a charger or cable disclosed as included, required furniture fittings, appliance parts or other components listed as supplied.
- Compare the product's versioned/listed package contents and any disclosed exclusions against the applicable supplier specification, packing checklist, warehouse scan/weight records where available, and shipment/parcel records. Preserve the product-description/package-content version shown at purchase so later catalogue edits do not rewrite the customer's original purchase terms.
- Accept optional photographs of the received package, contents, labels and relevant product details. Do not require photographs where they are unavailable or unreasonable; use proportionate evidence and staff investigation.
- Distinguish an item that was expressly not included or sold separately from a component that was promised, required for ordinary intended use, or necessary for safe assembly/operation. Do not use an undisclosed exclusion or later catalogue edit to defeat the customer's purchase rights.
- Route uncertain, safety-related or disputed cases to staff. Coordinate with warehouse and supplier to determine whether the component was omitted, separately packaged, shipped in another parcel, or not part of the agreed package.
- Where NollyJolly is responsible, arrange delivery of the missing component without an improper extra charge, or offer another legally appropriate remedy such as replacement, return or refund where the missing part materially affects use or the issue cannot reasonably be corrected. Obtain customer agreement where a proposed alternative changes the agreed product or price; refunds require authorised approval.
- Provide case tracking and customer updates. For a component needed for safe operation, warn the customer not to use or assemble the product until the safety issue has been assessed, using only verified manufacturer or qualified safety guidance.
- Record the package-content snapshot, report, evidence references, warehouse/supplier checks, decision, approvals, replacement-part shipment and outcome. Keep original order and catalogue history intact; make reports, shipments and financial remedies idempotent and auditable.

Package-content disclosure standards, implied/essential components, remedies, safety wording, evidence and retention must be reviewed against applicable Nepal consumer/e-commerce law and verified supplier/manufacturer specifications before launch. This decision records the business requirement and safeguards only; it does not authorise implementation.

## Customer reports of missing or incorrect product documentation

**Business Owner selection: Option 4 — online documentation report, automatic checks against promised documents, staff/supplier investigation and an authorised remedy.**

- Allow customers to report missing, incomplete, incorrect or inaccessible documents linked to the relevant order line, product, variant and shipment. Examples include a user manual, safety/installation instructions, warranty certificate or other document expressly promised or legally required to accompany the product.
- Compare the report against the versioned product listing, package-content disclosure, manufacturer/supplier documentation and applicable order-time promises. Preserve the exact document requirements and product information disclosed when the customer purchased; later catalogue edits must not rewrite those terms.
- Support secure document delivery through the customer order page and, where appropriate, an approved notification channel. Record document version, language, source, upload/review status and delivery status. Do not mark a document as delivered merely because a notification was queued or accepted.
- Check whether the document is genuinely missing, was supplied digitally, is available through a verified manufacturer source, or is incorrect/incomplete. Do not substitute unofficial or unverified instructions, especially for electrical, mechanical, medical or other safety-sensitive products.
- Permit optional photographs or other evidence, but do not make them mandatory where the issue can be checked from product, order or supplier records. Staff investigate uncertain cases and may request a corrected document from the supplier or manufacturer.
- Where NollyJolly promised the document or is otherwise responsible, provide the correct, complete and accessible document promptly without improper additional charge. If the missing or incorrect documentation materially affects safe or intended use, warranty rights or the customer's purchase decision, escalate for an appropriate remedy under applicable law and the order terms. Refunds and other material financial remedies require authorised human approval.
- Warn customers not to install or use a product where verified safety instructions are necessary and unavailable; use only approved manufacturer or qualified safety guidance. Escalate urgent safety concerns through the product-safety workflow.
- Keep the original listing/document snapshot, customer report, evidence references, supplier checks, approved document version, delivery record, decisions and remedy history. Use access controls for private documents, malware/file validation, audit logging and idempotent notifications/remedy processing.

Document requirements by product category, legally required disclosures, warranty-document obligations, language/accessibility expectations, acceptable digital delivery, safety escalation and retention must be verified with Nepal-qualified legal advice and reliable supplier/manufacturer sources before launch. This records the business requirement only and does not authorise implementation.

## Customer reports of expired, invalid or unfulfilled warranty promises

**Business Owner selection: Option 4 — online warranty complaint, purchase-time warranty checks, supplier/manufacturer verification, staff investigation and an authorised remedy.**

- Allow customers to report a warranty that appears expired, invalid, incorrectly denied, unavailable in practice, or not honoured by the stated seller, supplier, manufacturer or service centre. Link each complaint to the order line, product, variant, serial/batch identifier where available, warranty provider and relevant claim.
- Preserve the exact warranty terms, duration, start/end basis, exclusions, provider identity, service route and document version disclosed at the time of purchase. Later changes to a listing or supplier terms must not silently alter an existing customer's recorded promise.
- Check the purchase date, delivery date, disclosed warranty commencement rule, claim date, product/serial details and warranty version. Clearly distinguish a seller/manufacturer commercial warranty from statutory consumer rights; an expired commercial warranty must not automatically close a claim involving a possible statutory right, latent defect, misdescription, safety issue or other legal obligation.
- Verify provider identity, coverage and service-centre details against reliable supplier/manufacturer records. Record verification source and date; do not represent an unverified provider or service centre as authorised.
- Accept relevant documents, receipts, photographs, serial details and service-centre communications as evidence where available. Do not make evidence impossible or unreasonable to provide a condition for opening a complaint. Protect personal data and restrict access to uploaded documents.
- Route disputed, denied, unclear or potentially legally protected claims to trained staff and, where appropriate, legal review. Staff should record the provider's stated reason, evidence considered, customer response and escalation outcome.
- Where NollyJolly or its supplier is responsible for a warranty promise that is invalid or not honoured, coordinate a practical resolution such as a verified repair, replacement, service arrangement or other legally appropriate remedy. Do not promise a remedy that the supplier cannot actually deliver. Refunds and material financial adjustments require authorised human approval.
- Provide case status, clear reasons and customer updates. Preserve the original warranty promise, checks, evidence references, supplier communications, decisions, approvals, service actions and final outcome in an auditable history.
- Link warranty complaints to product-safety, recall, complaint/dispute and return/refund workflows where relevant. A potential safety incident must be escalated promptly and must not be rejected merely because a commercial warranty appears expired.

Warranty duration and commencement rules, statutory rights after commercial warranty expiry, provider obligations, claim timelines, service-centre representations, remedies and evidence/retention rules require verification under applicable Nepal law and qualified legal advice before launch. Supplier/manufacturer capability must also be confirmed. This records the business requirement only and does not authorise implementation.

## Customer reports of products not matching advertised specifications

**Business Owner selection: Option 4 — online complaint, comparison with the purchase-time listing, staff/supplier investigation and an authorised remedy.**

- Allow customers to report a product that materially differs from its advertised or agreed specifications, including capacity, storage, dimensions, material, model, compatibility, performance claims, included features, colour or other stated attributes. Link each report to the order line, product, variant and shipment.
- Preserve an immutable purchase-time snapshot of the product listing, selected variant, specifications, images and material disclosures, including language and version. Later catalogue edits must not change the evidence of what the customer was shown and agreed to buy.
- Compare the complaint with the order-time snapshot, SKU/variant, supplier/manufacturer specification, batch or serial information where available, and warehouse dispatch records. Identify whether the difference is a listing error, supplier substitution, fulfilment mistake, counterfeit concern, normal disclosed variation or a genuinely different product.
- Accept optional photographs, videos, labels, packaging, serial/model details and other reasonable evidence. Do not make evidence impossible or unreasonable to provide a condition for reporting a mismatch. Protect uploaded evidence and personal information.
- Prevent undisclosed substitutions. If a material change is proposed before dispatch, obtain the customer's informed agreement and clearly disclose any price, feature or delivery change. A customer's silence must not be treated as consent.
- Route uncertain, disputed, safety-sensitive or potentially systemic mismatches to staff. Where necessary, pause sale or dispatch of the affected SKU/batch under authorised controls and investigate other affected orders.
- Where the product does not conform to the purchase agreement or applicable legal requirements, offer an appropriate remedy such as delivery of the correctly described product, exchange, return or refund, consistent with applicable Nepal law. Do not impose an improper fee or rely on a disclaimer to remove statutory rights. Refunds and material financial adjustments require authorised human approval.
- Give the customer a case reference, status, clear decision reasons and updates. Preserve the purchase-time listing snapshot, evidence, investigation, supplier response, decision, approvals, return/replacement shipment and final outcome in an auditable record. Make remedy processing idempotent.
- Link serious or repeated specification mismatches to supplier quality, counterfeit, product-safety, recall, complaint and return/refund workflows. Use aggregated mismatch trends to identify inaccurate listings and suppliers requiring corrective action.

The legal test for conformity, materiality, acceptable variation, burden and standard of proof, remedies, refund timing, exceptions and customer complaint rights must be reviewed against current Nepal consumer and e-commerce law by qualified counsel before launch. This records the business requirement only and does not authorise implementation.

## Customer reports of missing or incorrect product safety information

**Business Owner selection: Option 4 — online safety-information report, verified-source checks, immediate risk escalation, proportionate sales/dispatch controls and authorised corrective action.**

- Provide a prominent customer route to report missing, incorrect, unclear or contradictory safety information for a product, including warnings, voltage/electrical ratings, safe-use instructions, installation guidance, chemical or material hazards, age restrictions and other category-specific precautions.
- Link each report to the order line, product, variant, supplier, batch/serial identifier where available and the exact purchase-time listing and document versions. Preserve what the customer was shown at purchase.
- Compare reported information with reliable manufacturer documentation, verified supplier records and applicable Nepal product-safety requirements. Record the source, version and verification date. Do not treat AI-generated text, an unverified supplier statement or an unrelated product document as authoritative safety evidence.
- Allow optional photographs, packaging/label images, videos and document uploads. Do not require evidence that is unavailable or unreasonable to obtain before accepting a report. Protect evidence and customer personal information.
- Immediately route credible or uncertain safety risks to trained staff and the designated product-safety workflow. For a potentially serious risk, authorised staff must be able to place a temporary hold on the affected product, variant, batch or serial range to prevent new sales, reservations, picking and dispatch while the issue is assessed. The hold must be proportionate, traceable and reviewable; urgent safety action must not wait for routine complaint processing.
- Notify affected customers where warranted using verified, clear safety instructions and appropriate channels. Do not invent precautions or provide unverified technical advice. Where safe use cannot be confirmed, advise customers not to use or install the affected product until reliable guidance is available.
- Investigate supplier/manufacturer records, other reports and potentially affected orders. Record risk assessment, decision owner, rationale, affected stock/customers, communications, corrective documents or labels, supplier action and any recall/regulatory escalation.
- Release a safety hold only after an authorised person records verified corrective evidence and approval. Where a product is unsafe, non-compliant or cannot be made safe, arrange an appropriate legally compliant remedy, which may include return, replacement or refund. Refunds and material financial adjustments require authorised approval.
- Preserve a complete, append-only audit history and link reports to product recalls, customer safety incidents, complaints, warranty and return/refund workflows. Ensure actions and notifications are idempotent and access to safety cases is restricted to appropriate roles.

Applicable product standards, mandatory warnings and labels, import/sale obligations, regulator notification, recall duties, customer notification and evidence-retention requirements must be verified for each relevant product category under current Nepal law and qualified legal/product-safety advice before launch. This records the business requirement only and does not authorise implementation.

## Manufacturer or regulatory product recall management

**Business Owner selection: Option 4 — managed recall workflow with verified notices, affected-product/customer identification, immediate protective controls, customer notification, coordinated remedies and human oversight.**

- Support recall notices originating from manufacturers, suppliers, competent government or regulatory authorities, and other credible sources. Record the issuing organisation, source document or notice reference, publication/received date, affected market, reason, risk description, required actions and any stated deadlines.
- Verify the notice and its applicability before treating it as a confirmed recall. Preserve the original notice and verification evidence. Unverified alerts must be flagged for urgent investigation and must not be presented to customers as confirmed official recalls.
- Match affected products using reliable identifiers such as manufacturer/model, SKU, variant, batch/lot, serial-number range, production date and supplier records. Record match confidence and explicitly flag gaps where NollyJolly cannot identify affected units precisely. Do not assume every unit of a product is affected if the notice defines a narrower scope.
- On a credible urgent risk, authorised staff can immediately place a precautionary hold on matching stock and prevent sale, reservation, picking and dispatch while verification continues. For a confirmed applicable recall, enforce the required sales/dispatch block. Record who imposed the hold, its scope, reason, time and subsequent review. No automated process may silently release recalled stock.
- Identify affected purchase orders, receipts, inventory locations, shipments and customer order lines. Where traceability is incomplete, flag the uncertainty and escalate rather than claim that all affected customers have been found.
- Prepare customer notifications using verified recall instructions, affected-product identifiers, clear risk information and safe next steps. Require human review and approval before external recall communications, except where a separately approved emergency procedure is legally necessary. Track notification attempts and confirmed delivery separately.
- Coordinate supplier/manufacturer returns, customer collection, inspection, repair, replacement, refund or other remedy required by the recall and applicable law. Do not charge customers an improper fee or make statutory remedies conditional on supplier reimbursement. Refunds and material financial actions require authorised human approval.
- Track recall milestones, deadlines, stock quarantine, customer responses, returned units, corrective actions, regulator/supplier communications and closure evidence. A recall may be closed, or stock released, only by an authorised person after verified evidence that the relevant actions are complete and release is legally and technically appropriate.
- Link recalls to product safety incidents, complaints, warranties, returns/refunds and supplier quality records. Maintain a complete append-only audit trail, role-restricted evidence access, idempotent event processing and reporting for overdue or unresolved actions.

Recall triggers, regulator reporting and deadlines, customer notification requirements, remedies, disposal/return rules, evidence retention and authority to release affected products must be verified against current Nepal law and qualified legal/product-safety advice before launch. This records the business requirement only and does not authorise implementation.

## Suspected counterfeit product risk management

**Business Owner selection: Option 4 — complete counterfeit-risk management with supplier verification, authenticity checks, customer reporting, precautionary controls, investigation, lawful remedies and authorised human decisions.**

- Maintain supplier identity, onboarding and verification records, invoices, import/chain-of-custody documents, brand authorisations where relevant, product identifiers, batch/serial details and supporting authenticity evidence. A supplier's assertion alone must not be treated as proof that branded goods are genuine.
- Support customer and staff reports of suspected counterfeit, imitation, unauthorised branded or materially misrepresented products. Accept optional photographs, packaging details, serial/model identifiers, purchase context and other proportionate evidence. Provide a case reference and protect reporter/customer information.
- Run documented risk checks against supplier records, product claims, brand/manufacturer verification channels where available, invoices, import documents, product identifiers and previous incidents. Record source, date, reviewer, evidence, confidence and unresolved gaps. Automated checks may flag risk but must not declare a product authentic or counterfeit without a reliable basis.
- Where credible evidence indicates a material counterfeit or consumer-safety risk, authorised staff may immediately apply a precautionary hold to affected listings, inventory, reservations, picking and dispatch while investigation proceeds. Define the hold scope using product, supplier, batch, lot or serial identifiers where possible; record reason, authoriser, time and review status. Do not silently release a held item.
- Escalate suspected serious fraud, unsafe goods, repeated supplier concerns, brand-rights complaints and regulatory/legal issues to the owner and qualified advisers or competent authorities as appropriate. Preserve relevant records and evidence; restrict access to sensitive investigation material.
- Investigate supplier explanations and, where appropriate, seek confirmation from the brand owner, manufacturer, importer or relevant authority. Record findings and distinguish confirmed counterfeit, substantiated concern, inconclusive evidence and false/mistaken report. Do not make unsupported public accusations.
- If goods are confirmed counterfeit or unlawfully represented, stop sale/dispatch, quarantine affected stock, assess traceability to other batches and customers, take supplier corrective action and provide customer remedies required by Nepal law and the purchase agreement. Remedies may include return, replacement or refund as appropriate; refunds and material financial actions require authorised human approval.
- Record supplier corrective actions, suspension/reinstatement decisions, affected customer notifications, inventory disposition and case closure. Repeated or systemic concerns must inform supplier risk review and purchasing controls. Preserve audit history; no deletion or alteration of original evidence to conceal an incident.
- Keep controls proportionate and fair: a report alone is not proof of counterfeiting, and a customer must not be penalised for raising a good-faith concern. Avoid automatic customer charges, public allegations or irreversible supplier sanctions based only on an unverified automated score.
- Maintain a legal/compliance review checklist for trademark, import, consumer protection, product safety, evidence handling, regulator/rights-holder notification and retention obligations. Obtain Nepal-qualified legal advice and verify current authority procedures before launch.

This is a business and system requirement, not a legal finding or proof of authenticity. Exact evidence standards, escalation timelines, authority/rights-holder contacts, supplier contractual protections, stock disposition and customer remedies must be verified under current Nepal law and qualified legal advice before launch.

## Country-of-origin declarations and discrepancy management

**Business Owner selection: Option 4 — documented country-of-origin verification, comparison with advertised claims and received goods, discrepancy escalation, proportionate sales controls and lawful customer remedies.**

- Capture country-of-origin information at product and, where origin may vary, batch/variant level. Distinguish country of manufacture from country of dispatch, supplier location, exporter location and country of import; never present one as another.
- Record the supplier/manufacturer declaration, the person or organisation making it, date, supporting documents and their source. Retain relevant purchase-order, invoice, import/clearing and batch/lot records where available. Record document validity and review status; a declaration alone is not conclusive proof.
- Preserve the exact country-of-origin claim and supporting disclosure shown to the customer at the time of purchase. Later edits must not overwrite historical order-time product information.
- Compare declarations and available supporting evidence with the listing, packaging, labels, product markings and received-goods inspection. Record discrepancies, reviewer, evidence, confidence and resolution. Do not infer origin solely from shipping route, seller address, barcode prefix or language on packaging.
- Support customer reports where the received product's origin appears inconsistent with the listing or required disclosure. Link the report to the order line, product, supplier and relevant batch/receipt; accept proportionate optional evidence and provide a case reference.
- Where a credible discrepancy could mean a materially misleading claim, unlawful import/sale or product-safety/compliance issue, escalate promptly. Authorised staff may apply a proportionate precautionary hold to the affected listing or traceable stock while the facts are checked. Record scope, reason, authoriser and review; do not automatically accuse a supplier or classify goods as illegal based only on an unexplained discrepancy.
- Investigate with the supplier, manufacturer, importer/clearing agent and relevant competent authority where appropriate. Correct inaccurate listings before further sale. If a material mismatch is confirmed, assess affected customers and provide remedies required by applicable Nepal law and the purchase agreement, including return, replacement or refund where appropriate; financial remedies require authorised approval.
- If origin genuinely varies between batches or sourcing changes, disclose this clearly before purchase and preserve the actual batch-level information linked to the fulfilled order. Do not make unsupported claims such as "Made in Japan", "Made in Nepal" or "country of origin certified".
- Restrict access to commercial/import documents and customer reports by role. Maintain an auditable history of declarations, document review, listing changes, stock holds, supplier follow-up, customer communications and case closure.

Country-of-origin declarations, labelling, customs/import documents, mandatory disclosure, acceptable evidence, competent authorities, record-retention periods and remedies must be verified against current Nepal customs, consumer-protection, e-commerce and product-specific requirements with a qualified Nepal customs/legal adviser before launch. This records the business requirement only; it is not a legal determination that a particular product's origin is established.

## Supplier compliance document management

**Business Owner selection: Option 4 — secure supplier compliance records, verification and expiry monitoring, renewal alerts, approval workflows, supplier risk history and proportionate purchasing controls.**

- Maintain a supplier compliance profile linked to the legal supplier identity and relevant supplier contacts. Record document type, issuing authority, document/reference number, issue and expiry dates where applicable, named holder, covered business/entity, product/category or activity scope, verification status, reviewer, review date and supporting evidence.
- Support relevant documents according to supplier role and goods supplied. Examples may include business registration, PAN/VAT or tax records, import/export or customs-related documents, brand/distribution authorisation, product-specific certificates or test reports, insurance where required, signed supplier terms and other category-specific approvals. Do not assume every supplier needs every document; maintain a configurable requirement matrix based on applicable law, supplier activity and product risk.
- Store uploaded files securely with encryption/access controls, malware scanning where supported, file type/size validation, audit history and retention rules. Keep sensitive supplier and personal information visible only to authorised roles. Do not expose private documents in public product pages or customer APIs.
- Track document states distinctly: not requested, requested, received, under review, verified, rejected, expired, superseded or not applicable, with reasons and evidence. Uploading a document must not automatically mark it verified. Verification must record who checked it, how it was checked and when; higher-risk documents may require a second reviewer or independent confirmation.
- Monitor expiry dates and renewal windows using owner-configurable advance reminders and escalation. Notify responsible staff and supplier contacts where appropriate, record delivery outcomes and follow up overdue renewals. Handle documents without formal expiry dates through periodic review dates where justified.
- Require authorised approval before a supplier is activated for purchasing or before a new product/category is sourced from them, according to the compliance requirement matrix. Re-check relevant documents when supplier identity, ownership, authorisation, product scope or legal requirements change.
- Where a mandatory, relevant document is missing, invalid, rejected or expired, block or hold the affected supplier onboarding, purchase order approval or affected product/category sourcing as appropriate. Apply the narrowest safe control: an expired document unrelated to a particular product must not automatically disable unrelated lawful trading. Do not silently bypass a required hold; exceptions require documented authorised approval, a reason, scope and review/expiry date, and must never override law or regulator restrictions.
- Maintain supplier risk and performance history, including document discrepancies, authenticity concerns, recalls, counterfeit reports, safety incidents, delivery/quality problems and corrective actions. Use this information to support human review and purchasing decisions; automated scores are advisory and must not make unsupported allegations or irreversible decisions.
- Preserve historical document versions and decision/audit trails. Replacing a file must not erase the earlier evidence or verification decision. Link relevant supplier compliance records to purchase orders, receipts, products, batches and incidents so the business can identify which goods were sourced under which approvals.
- Provide a simple owner-facing dashboard showing suppliers needing review, documents approaching expiry, overdue renewals, blocked/held suppliers and pending exceptions. Avoid exposing database-level complexity to the business owner.

The exact mandatory documents, issuing authorities, verification methods, retention periods, import/customs requirements, tax treatment and supplier eligibility rules must be checked against current Nepal law and the specific goods/supplier activity with qualified Nepal legal, tax and customs advisers before launch. This is a system requirement, not legal confirmation that any uploaded document is genuine or sufficient.

## Supplier performance management

**Business Owner selection: Option 4 — automatically measure supplier performance, provide transparent reports and improvement/alternative-supplier recommendations, while reserving significant supplier decisions for authorised people.**

- Track supplier performance using reliable records linked to purchase orders, receipts, inventory inspections, product batches, customer orders, returns, complaints and supplier compliance cases. Metrics may include on-time/in-full delivery, actual lead time against confirmed lead time, quantity and packing accuracy, damage/defect rates, product conformity, repeat quality issues, price/quote consistency, document compliance, responsiveness and corrective-action completion.
- Define each metric clearly, including its numerator, denominator, measurement period, data source, exclusions and minimum sample size. Distinguish supplier-caused failures from courier delays, NollyJolly handling errors, customer changes and other causes outside the supplier's control. Do not unfairly attribute every return or complaint to a supplier.
- Preserve the underlying events and allow authorised staff to record a reasoned attribution with supporting evidence. Correct errors through auditable amendments; do not silently rewrite historical performance data.
- Generate supplier reports and trend views over configurable periods, with category/product context, sample sizes, missing-data indicators and explanations. Show raw counts alongside rates so a small number of transactions does not create misleading scores.
- Use transparent, configurable weighting only where justified. Display the contributing factors and calculation method; avoid unexplained single ratings. Treat automated scores and AI-generated insights as advisory, identify uncertainty and allow authorised staff to challenge or correct source data.
- Identify recurring delivery, quality, pricing, documentation or communication problems. Recommend proportionate actions such as supplier feedback, corrective-action plans, additional inspection, trial orders, renegotiation, closer monitoring or evaluating alternative suppliers. Recommendations must explain the evidence and likely business impact.
- Link corrective-action plans to an owner, due date, evidence, follow-up review and outcome. Track whether performance improves after the intervention.
- Supplier suspension, removal, material contract changes, major purchasing shifts and other consequential decisions require authorised human review and approval. Apply immediate temporary purchasing/stock controls only where credible safety, legal, counterfeit or compliance risk requires protection, following the relevant approved incident workflows.
- Provide a simple owner-facing overview of supplier status, trends, unresolved issues, document compliance and recommended next actions. Restrict sensitive supplier pricing, contracts, reports and investigation details by role.
- Do not use supplier performance scores as proof of fraud, counterfeit activity or legal non-compliance. Those matters require evidence-based investigation under the relevant compliance and incident processes.

Metric definitions, attribution rules, review frequency, data retention, supplier contract terms and any legally relevant supplier qualification requirements must be reviewed before launch. Performance reporting is decision support, not an automatic supplier blacklisting mechanism.

## DB-063 — Supplier invoices, accounts payable and payment reconciliation

**Decision:** Option 4 selected — complete supplier account management.

NollyJolly shall support a controlled supplier accounts-payable workflow covering:

- Supplier invoice capture and verification, including supplier identity, invoice number/date, currency, line items, taxes/charges where applicable, due date and supporting documents.
- Matching supplier invoices against the relevant purchase order and goods-received records, including partial receipts, shortages, damaged goods, substitutions and price/quantity discrepancies.
- Exception queues for duplicate invoices, unmatched items, price differences, missing receipts, disputed charges and suspected errors. Unresolved discrepancies must not be silently approved for payment.
- Supplier payment schedules, due-date reminders, partial payments, payment allocations across invoices, outstanding balances, credit notes and supplier disputes.
- Supplier account statements and reports showing invoices, credits, payments, ageing and outstanding balances.
- Separation of purchase-order approval, goods receipt, invoice verification, payment preparation and payment approval according to configurable roles and limits. No person or automated process may bypass required approval controls.
- Actual payments require explicit approval by an authorised human and must be reconciled against verified bank or payment-provider records. Recording a planned or submitted payment must not falsely mark an invoice as paid.
- Idempotent payment-event processing, immutable financial audit history and correction by reversal/adjustment rather than silent deletion or rewriting of posted records.
- Clear links between supplier, purchase order, receipt, invoice, credit note, payment and accounting records, with exact monetary values and explicit currency codes.

**Controls and boundaries:** The system may calculate due amounts, prepare payment batches and issue reminders, but it must not autonomously transfer funds or approve its own payment proposals. Supplier statements and invoices are evidence to verify, not proof that goods were received or that a payment occurred. Tax treatment, required invoice fields, record-retention periods and accounting treatment must be confirmed with a Nepal-qualified accountant before launch.

**Open design work:** Detailed invoice/payment schemas, matching tolerances, approval limits, payment methods, multi-currency treatment, credit-note handling, reconciliation rules and reports remain to be specified in the Phase 3 design.

## DB-064 — Financial records and accounting management

**Decision:** Option 4 selected — complete accounting management.

NollyJolly shall provide an integrated accounting capability designed around double-entry bookkeeping and a controlled, auditable financial record. The design shall cover:

- A configurable chart of accounts suitable for the business and reviewed for Nepal accounting requirements.
- Balanced journal entries, with debits and credits validated before posting.
- Sales, sales returns, discounts, refunds, purchase invoices, supplier credit notes, operating expenses, inventory-related accounting, payment fees and other supported business transactions.
- Reconciliation of recorded payments and receipts against verified bank, payment-provider and courier/COD settlement records.
- Tax-related records and reports, with tax calculations and classifications driven only by verified, accountant-approved rules.
- Financial statements and management reports, including profit and loss, balance sheet, cash flow, trial balance, general ledger, receivables/payables and relevant reconciliation reports.
- Accountant-ready exports and controlled access for an accountant or authorised finance role.
- Period controls, source-document links, transaction references, audit history and traceability from financial entries back to orders, supplier invoices, receipts, refunds and payments.
- Exact monetary representation, explicit currency codes and documented currency-conversion rates/sources where multi-currency transactions are recorded.
- Corrections to posted entries through authorised reversal and replacement/adjustment entries; posted financial history must not be silently overwritten or deleted.

**Approval and access controls:** The system may prepare draft entries and accounting suggestions from operational events, but posting, material adjustments, period closing and other sensitive financial actions must follow authorised human approval and role limits. Automated processes must not bypass approval requirements. The owner interface should present clear business summaries and exception tasks rather than exposing unnecessary accounting complexity.

**Compliance boundary:** Nepal-specific accounting standards, tax registrations, tax rates, invoice requirements, fiscal-year rules, statutory reports, retention periods and filing obligations must be verified with a Nepal-qualified accountant and, where necessary, legal counsel before launch. The system must not present unverified tax calculations or reports as legally compliant.

**Open design work:** Detailed account codes, journal-generation rules, inventory costing method, tax treatment, fiscal periods, closing/reopening controls, multi-currency accounting, report layouts, accountant access and approval thresholds remain to be specified in Phase 3.

## DB-065 — Tax management and compliance records

**Decision:** Option 4 selected — complete tax management with accountant review.

NollyJolly shall support a controlled tax-management capability covering:

- Configurable tax rules and effective dates, maintained only from verified, accountant-approved Nepal requirements.
- Product/category tax classifications and the ability to handle approved exceptions where legally applicable.
- Tax-inclusive and tax-exclusive price handling, with clear customer-facing price presentation.
- Sales and purchase tax records linked to orders, invoices, supplier invoices, credit notes, refunds and accounting entries.
- Tax invoice and supporting-document generation, numbering and version/correction history, subject to verified statutory requirements.
- Tax adjustments, credit/debit notes where applicable, tax-period organisation and filing-period reports.
- Supporting evidence and source-document retention, traceability and audit history.
- Accountant-review workflows, exception reporting and export of records needed for statutory preparation and filing.
- Clear separation between draft calculations, reviewed records, approved postings and submitted/acknowledged filings where submission status is recorded.

**Approval and compliance boundaries:** The system may calculate and prepare tax records using approved rules, but must not invent tax rates, classifications, invoice requirements or filing deadlines. Tax rules and material changes require authorised review. Tax returns or filings must not be submitted automatically; a qualified, authorised human must review and approve them through the applicable official process. The system must not claim a filing was submitted or accepted without verifiable confirmation.

**Open design work:** Current Nepal tax registrations and obligations, product classifications, rates, exemptions, invoice formats and numbering, filing periods, correction procedures, record-retention requirements and any permitted electronic filing integration must be verified with a Nepal-qualified accountant and, where needed, legal counsel before launch.

## DB-066 — Business expense management

**Decision:** Option 4 selected — advanced expense management.

NollyJolly shall support an auditable expense workflow covering:

- Expense capture by authorised owner and staff, with category, business purpose, supplier/payee, date, amount, currency, payment method and related business reference.
- Receipt and supporting-document uploads, with document access controls and links to the relevant expense record.
- Verification checks for required information, arithmetic consistency, duplicate or near-duplicate submissions and potential policy violations. Automated flags are advisory and must be reviewable by an authorised person.
- Recurring expenses and scheduled reminders, without automatically authorising or making payments.
- Staff and supplier reimbursements, including submitted, reviewed, approved, rejected, paid and reconciled states as appropriate.
- Configurable expense categories, budgets, spending limits and approval thresholds by role, category, project or period.
- Budget-versus-actual reports, monthly summaries, cash-flow impact and expense trends.
- Integration with the approved accounting ledger, chart of accounts, tax records and payment reconciliation process.
- Clear separation between expense submission, verification, approval, payment execution and reconciliation. Users must not approve their own expenses where segregation of duties is required.
- Audit history for submissions, edits, document changes, approvals, rejections, postings, payments and reversals. Posted financial records must be corrected through controlled adjustment or reversal, not silent deletion.

**Approval and safety boundaries:** Staff may submit expenses and supporting evidence within their permissions. Approval and payment authority must be separately configurable and restricted. The system may flag suspicious or incomplete claims, but must not make unsupported accusations or automatically reject a legitimate claim solely from an automated score. Actual payments require authorised human approval and verified payment reconciliation.

**Open design work:** Expense categories, approval limits, budget periods, reimbursement rules, document-retention controls, tax deductibility treatment and reporting formats remain to be defined. Nepal accounting and tax treatment must be validated by a qualified accountant before launch.

## DB-067 — Cash-flow management and forecasting

**Decision:** Option 4 selected — complete cash-flow management.

NollyJolly shall provide an owner-focused cash-flow capability covering:

- Recorded cash and bank balances based on verified opening balances and reconciled transactions, with clear distinction between actual, pending, expected and forecast amounts.
- Cash inflows and outflows from sales, COD collections, payment-provider settlements, refunds, supplier invoices, operating expenses, payroll or reimbursements where applicable, taxes and other recorded obligations.
- Cash-flow forecasts using expected order receipts, settlement delays, supplier due dates, recurring expenses, refunds, inventory purchases and other known commitments.
- Forecast horizons and configurable assumptions, with clear source data, last-updated time and confidence/uncertainty indicators. Forecasts must not be presented as guaranteed balances.
- Upcoming payment obligations, expected settlements, overdue receivables and potential cash shortages, with configurable alerts and owner dashboards.
- Scenario planning such as lower sales, delayed courier remittance, increased returns, supplier prepayments or unexpected expenses, without changing live accounting records.
- Cash-flow reports by period, account, currency and relevant business category, with drill-down to supporting transactions.
- AI-assisted explanations and recommendations that disclose assumptions, supporting data and uncertainty, and remain advisory.
- Reconciliation with the accounting ledger and verified bank, payment-provider and courier/COD records. Unreconciled amounts must be clearly labelled and excluded from claims of confirmed available cash.
- Audit history for forecast assumptions, manual adjustments, scenario versions and approvals.

**Approval and safety boundaries:** Forecasts and alerts may be generated automatically, but AI or automation must not initiate transfers, approve payments, commit the business to supplier purchases or credit, or make other financial commitments. Those actions require explicit approval by an authorised human under the relevant controls. The dashboard must distinguish actual cash, restricted/reserved funds, pending settlements and forecast cash to avoid overstating spendable money.

**Open design work:** Bank/account feeds and availability, settlement import methods, forecast horizons, assumptions, alert thresholds, currencies, treatment of restricted funds and report formats remain to be defined. Forecast quality depends on complete and reconciled source records; the system must disclose missing or stale inputs.

## DB-068 — Complete profitability management

**Business decision:** Selected — Option 4.

NollyJolly will provide profitability intelligence at product, variant where cost data permits, category and whole-business levels. The system will:
- Calculate revenue and gross contribution using recorded sales, discounts, refunds, returns, purchase costs and allocated landed costs.
- Include relevant operating expenses, payment fees, delivery subsidies, packaging, warranty/return costs and other recorded cost components in profitability reporting, with transparent allocation methods.
- Distinguish revenue, gross profit, contribution, operating profit and net profit; distinguish margin from markup and disclose the calculation basis.
- Provide historical trends, product/category comparisons, break-even analysis and configurable reports by period and channel where reliable data exists.
- Show the effects of discounts, returns, tax treatment and cost changes without silently rewriting historical results. Preserve source transactions, cost versions, calculation methods and reporting snapshots as needed.
- Offer AI-assisted explanations and improvement recommendations with supporting data, assumptions and uncertainty disclosed. AI output remains advisory and must not invent missing costs or present estimates as confirmed profit.
- Reconcile reports to approved accounting records and flag incomplete, stale or unreconciled inputs; label estimates separately from verified accounting results.

**Approval and safety boundaries:** Pricing changes, discount activation, supplier commitments, spending and other material business changes require approval by the owner or an authorised human under configured permissions. AI may not autonomously change prices, commit funds, post sensitive accounting adjustments or submit tax/accounting filings.

**Open design work:** Exact profitability formulas, overhead allocation, treatment of taxes and returns, cost attribution, reporting periods, break-even assumptions and accountant-approved financial statement mappings remain to be specified and validated with a Nepal-qualified accountant before launch.

## DB-069 — Financial year-end and accounting period management

**Business decision:** Selected — Option 4.

NollyJolly will provide controlled accounting-period management, including:
- Configurable financial-year start/end dates and monthly, quarterly and annual accounting periods, subject to accountant-confirmed Nepal requirements.
- Period-end checklists covering bank/payment/courier reconciliation, supplier/customer balances, inventory valuation, returns/refunds, expenses, tax records, accruals and other required closing tasks.
- Alerts for missing, pending, stale or unreconciled transactions and supporting documents before a period can be closed.
- Review and approval workflow with clear status, responsible reviewer, timestamps and supporting evidence.
- Authorised period locking after close to prevent ordinary backdated edits or postings into a closed period.
- Controlled reopening only by appropriately authorised personnel, with reason, approval, scope, notifications and immutable audit history.
- Corrections to closed periods through documented adjustment/reversal journal entries in an open period or another accountant-approved treatment; never silently rewrite or delete posted history.
- Period-close reports and exportable accountant-ready records, including a record of outstanding exceptions and approved adjustments.

**Approval and safety boundaries:** Only the Business Owner may approve period close/reopening and financial adjustments; an independent Nepal-qualified accountant must review material or periodic financial controls where engaged. AI may identify possible issues and prepare explanations/checklists, but cannot close/reopen periods, post sensitive adjustments or submit statutory filings autonomously.

**Open design work:** Financial-year dates, mandatory close checklist, materiality thresholds, locking permissions, reopening procedure, accounting treatment of prior-period corrections and statutory record-retention requirements must be confirmed with a Nepal-qualified accountant and legal/tax advisers before launch.

## DB-070 — Financial fraud and suspicious-transaction management

**Business decision:** Selected — Option 4.

NollyJolly will provide layered financial fraud monitoring and investigation support, including:
- Configurable risk checks for payments, refunds, chargebacks/disputes, COD patterns, account access and sensitive account changes.
- Detection signals for duplicate or inconsistent transactions, unusual refund patterns, abnormal order/payment behaviour, repeated failed attempts and potential account takeover.
- Risk scoring and rule explanations showing the signals and evidence that contributed; scores are indicators for review, not proof of fraud.
- Real-time or near-real-time alerts where provider events and system capabilities support them, with clear distinction between confirmed provider outcomes, internal risk signals and delayed/unknown events.
- Staff investigation queues, case notes, supporting evidence, assignment, escalation and documented outcomes.
- Owner alerts for high-risk or repeated patterns, with configurable thresholds and controls to limit false positives and alert fatigue.
- Audit history for rule changes, alerts, investigations, staff actions, customer communications and approvals.
- Privacy-conscious monitoring, data minimisation, access restrictions and retention limits; use only lawful, relevant signals and avoid discriminatory or unsupported profiling.

**Approval and safety boundaries:** Automated checks may flag, step up verification or temporarily hold an operation only under explicit, proportionate, owner-approved rules and applicable provider/legal requirements. Permanent restrictions, customer accusations, material financial decisions, refunds, reversals and release of held funds require authorised human review and a recorded reason. Customers must have an appropriate route to challenge mistaken restrictions. AI recommendations remain advisory and cannot autonomously transfer funds, approve refunds or impose permanent account restrictions.

**Open design work:** Provider fraud tools and webhook capabilities, risk indicators and thresholds, false-positive review, evidence standards, chargeback handling, customer appeal procedures, privacy/legal basis, retention and staff permissions require detailed design and verification before launch.

## DB-071 — Financial dashboards and reporting

**Business decision:** Selected — Option 4.

NollyJolly will provide an owner-focused financial intelligence dashboard and reporting capability, including:
- A clear overview of sales, revenue, gross profit, operating expenses, estimated/posted profit, inventory value, supplier balances, tax-related figures and cash position.
- Daily, weekly, monthly, quarterly and annual views, with comparisons to prior periods and clearly labelled reporting dates and time zones.
- Customisable reports and filters, with drill-down from summary indicators to authorised underlying transactions and supporting records.
- Live or near-real-time recorded indicators only where source updates support them; show last-updated time and distinguish actual, pending, estimated, forecast and unreconciled figures.
- Forecasts and trends with visible assumptions and uncertainty; forecasts must not be represented as guaranteed results or confirmed available cash.
- AI-assisted explanations, anomaly summaries and recommendations grounded in accessible records, with citations/links to supporting business records where practical; AI remains advisory and must disclose missing or stale data.
- Downloadable accountant-ready reports and exports, with role-based access, privacy controls and audit history for report generation and sensitive data access.
- A simple owner dashboard that prioritises key decisions and alerts rather than exposing database tables or overwhelming the owner with technical detail.

**Approval and safety boundaries:** Dashboard figures must respect role permissions and reconcile to the accounting source of truth. AI cannot alter accounting records, approve payments/refunds, submit tax filings or make financial commitments. Sensitive exports and reports containing personal or financial information require appropriate access controls.

**Open design work:** Exact KPI definitions, report layouts, refresh intervals, export formats, role visibility, forecast methodology, retention and accountant-approved financial statement mappings remain to be specified and tested before launch.

## DB-072 — Business budget management

**Business decision:** Selected — Option 4.

NollyJolly will provide integrated budget planning and control, including:
- Annual and monthly budgets with configurable categories, departments, projects and expense types appropriate to the business's actual operating structure.
- Budget planning linked to sales forecasts, inventory purchasing, supplier obligations, payroll/operating costs, marketing, delivery subsidies, refunds and other expected commitments.
- Actual-versus-budget tracking, committed-but-not-yet-paid amounts, available budget and clear variance explanations.
- Cash-flow-aware spending visibility so a budget allocation is not mistaken for cash available to spend.
- Configurable thresholds and alerts for approaching or exceeding budgets, with owner dashboards and drill-down to source transactions.
- Controlled budget creation, approval, revision and version history, including documented reasons and effective dates.
- Scenario planning and revised forecasts for changes in sales, costs, supplier terms or other assumptions.
- AI-assisted recommendations to identify overspending, savings opportunities and budget risks, with evidence and assumptions disclosed; recommendations remain advisory.
- Integration with accounting and cash-flow reports so approved budgets can be compared with posted and reconciled actuals.

**Approval and safety boundaries:** A budget is a planning/control limit, not authority to spend. Purchase orders, expenses, supplier commitments, transfers and other financial commitments require separate human approval under authorised permissions. Any override or budget revision affecting approval limits must be authorised and audited. AI cannot approve spending or commit funds.

**Open design work:** Budget hierarchy, fiscal periods, carry-forward rules, commitment recognition, variance thresholds, approval limits, scenario assumptions and links to Nepal accounting/tax treatment remain to be designed and validated before launch.

## DB-073 — Business asset and equipment lifecycle management

**Business decision:** Selected — Option 4.

NollyJolly will provide controlled asset lifecycle management for business-owned equipment and other capital assets, including:
- Asset registration with unique internal asset identifiers, category, description, purchase date/cost/currency, supplier, invoice and ownership/supporting documents.
- Serial numbers, make/model, warranty and insurance details where applicable, current condition, physical location and responsible staff member.
- Assignment, handover, transfer, return and custody history, with acknowledgement and audit records.
- Depreciation schedules and asset book values using accountant-approved methods, useful lives, residual values and effective dates; preserve historical calculations and adjustments.
- Maintenance schedules, service history, repair costs, warranty claims and reminders.
- Physical verification and reconciliation, including missing, damaged, lost or stolen asset reports and authorised investigation.
- Controlled disposal, sale, write-off or retirement with approval, supporting evidence and accounting entries.
- Integration with expense, purchasing, supplier, inventory and accounting records while distinguishing consumable inventory from capital assets.

**Approval and safety boundaries:** Asset purchases, transfers involving custody, write-offs, disposals and material accounting adjustments require approval by appropriately authorised personnel. AI may help identify maintenance needs or missing records but cannot approve purchases, disposal or financial postings. Access to documents and staff assignment information must follow role-based permissions and privacy controls.

**Open design work:** Capitalisation thresholds, asset classes, depreciation methods, useful lives, residual values, tax treatment, physical verification frequency, insurance requirements and disposal approvals must be confirmed with a Nepal-qualified accountant and relevant advisers before launch.

## DB-074 — Employee and staff lifecycle management

**Business decision:** Selected — Option 4.

NollyJolly will provide controlled staff lifecycle management, including:
- Recruitment records and candidate details with restricted access and retention controls.
- Onboarding, identity/contact details, employment agreements, joining dates, job titles, departments and employment status.
- Employment documents, acknowledgements, renewals and expiry reminders.
- Role and permission assignment/change history, keeping HR records separate from application authorisation; access rights must be granted through the approved RBAC process and revoked promptly when roles change or employment ends.
- Attendance, shift schedules, leave requests, balances and approvals, subject to applicable Nepal labour requirements.
- Payroll-related records, salary components, deductions, payslips and payment reconciliation, integrated with accounting but not treated as a substitute for a compliant payroll process.
- Staff reimbursements and expense claims linked to the expense approval workflow.
- Performance reviews, training, qualifications and completion records.
- Restricted disciplinary and grievance records with due-process controls and narrowly limited access.
- Resignation, termination, exit clearance, return of business assets, final settlement records and timely access/session revocation.
- Audit history for sensitive record access, changes, approvals and exports.

**Approval and safety boundaries:** Hiring, pay changes, disciplinary outcomes, termination, payroll approval and other material employment decisions require authorised human review. AI may assist with administrative summaries or reminders but must not make employment decisions, infer sensitive traits or autonomously change staff access. Staff personal data must be minimised, protected by least-privilege access and retained only as legally and operationally justified.

**Open design work:** Nepal labour-law requirements, employment classifications, working-time and leave rules, payroll/social-security/tax obligations, record-retention periods, candidate-data handling, disciplinary due process and final-settlement requirements must be verified with Nepal-qualified HR, legal and accounting advisers before launch.

## DB-075 — Staff attendance and working-hours management

**Business decision:** Selected — Option 4.

NollyJolly will provide configurable attendance and working-hours management, including:
- Mobile and web check-in/check-out with reliable timestamps and clear correction history.
- Optional location verification only where justified, disclosed, proportionate, consented to where required, and legally reviewed; provide a non-location alternative for staff where appropriate. No continuous/background location tracking.
- Configurable shifts, work schedules, breaks, holidays and assigned work locations.
- Attendance exceptions such as lateness, absence, missed punches and early departure, with staff correction requests and manager review.
- Overtime and working-hours calculations using approved policies and applicable Nepal labour rules; system calculations remain reviewable and cannot silently override statutory entitlements.
- Leave integration so approved leave and holidays are reflected correctly without treating them as unauthorised absence.
- Configurable alerts, manager approvals, attendance summaries and exportable reports.
- Payroll integration using approved attendance records, with a traceable link from calculated hours to payroll inputs and corrections.
- Audit history for check-ins, edits, location-verification events, approvals, policy changes and report exports.

**Approval and safety boundaries:** Attendance corrections, overtime approvals and payroll-impacting changes require authorised review. Staff must be able to see their own records and raise corrections. Location data must be minimised, access-restricted and retained only for a documented lawful purpose. No covert tracking or automatic disciplinary action based solely on an attendance alert.

**Open design work:** Nepal statutory working hours, overtime, rest breaks, weekly rest, holidays, leave entitlements, permitted location processing, retention periods, shift rules, rounding and payroll calculation methods must be verified with Nepal-qualified HR/legal/accounting advisers before launch.

## DB-076 — Employee salary and payroll management

**Business decision:** Selected — Option 4.

NollyJolly will provide controlled payroll management, including:
- Configurable employee salary structures, effective dates, pay frequency, allowances, bonuses and other approved compensation components.
- Attendance- and approved-overtime-linked payroll inputs, with traceability to the underlying attendance records and authorised corrections.
- Configurable deductions and adjustments, with each item classified, explained and supported by the appropriate approval and evidence.
- Payroll calculations and records for applicable Nepal income-tax withholding, social-security contributions and other statutory obligations, using accountant/HR-approved rules and effective dates.
- Payroll review and approval workflows, separation of preparation from approval where practicable, and controlled handling of corrections and off-cycle payments.
- Employee payslips and payroll statements with restricted access and clear breakdowns of earnings, deductions and net pay.
- Payment preparation, payment status tracking and reconciliation against verified bank/payment records; the system must not claim payment succeeded until confirmed.
- Final salary and settlement records for resignation or termination, linked to approved leave, outstanding advances, reimbursements, asset clearance and applicable legal requirements.
- Payroll reports, accounting integration, versioned calculation rules and audit history for changes, approvals, exports and payment reconciliation.

**Approval and safety boundaries:** Payroll calculations are preparatory until reviewed and approved by authorised personnel. Actual salary transfers require explicit human approval and verified payment execution. AI cannot independently change compensation, determine disciplinary deductions, approve payroll or initiate transfers. Employee payroll data is highly restricted and must be protected by least-privilege access.

**Open design work:** Current Nepal minimum wage and labour rules, overtime and leave treatment, tax brackets/withholding, social-security obligations, filing/reporting duties, permitted deductions, payslip requirements, final settlement and retention periods must be verified with Nepal-qualified HR, legal and accounting advisers before implementation and periodically thereafter.

## DB-077 — Employee leave and holiday management

**Business decision:** Selected — Option 4.

NollyJolly will provide configurable leave and holiday management, including:
- Leave categories and policies for statutory and additional company-provided leave, with separate rules and balances.
- Accrual, eligibility, pro-rating, carry-forward, expiry and encashment settings only where permitted by applicable law and approved policy.
- Public holidays and business-specific holidays by applicable location, with effective-dated calendars.
- Staff leave requests, amendments and cancellations, with optional supporting documents only where necessary and lawful.
- Configurable approval levels, delegation and escalation, with a recorded decision, reason and timestamp.
- Team calendars and staffing-coverage alerts to help managers plan operations without disclosing unnecessary personal or medical details.
- Balance calculations and clear employee visibility into accrued, used, pending and remaining leave.
- Integration with attendance and payroll so approved leave is reflected consistently and is not incorrectly treated as unauthorised absence.
- Audit history for policy changes, balances, requests, approvals, corrections and payroll-impacting adjustments.

**Approval and safety boundaries:** Leave settings cannot reduce statutory entitlements or override applicable Nepal labour law. Sensitive health or family documents must be minimised, access-restricted and retained only as legally necessary. AI may assist with scheduling or summaries but cannot autonomously reject statutory leave, make employment decisions or alter balances without authorised review.

**Open design work:** Nepal statutory leave types and minimum entitlements, public holiday obligations, accrual and carry-forward rules, leave encashment, documentation requirements, privacy/retention and approval arrangements must be confirmed with Nepal-qualified HR/legal/accounting advisers before launch.

## DB-078 — Employee performance and development management

**Business decision:** Selected — Option 4.

NollyJolly will provide employee performance and development management, including:
- Role-based goals and measurable, job-relevant KPIs with clear definitions and review periods.
- Regular review cycles and documented manager reviews, with employee self-assessment and two-way feedback.
- Skills and training-needs assessments tied to role requirements and development goals.
- Training plans, completion records, qualifications and certification records, including expiry reminders where relevant.
- Career-development plans and progress tracking, without promising promotion or continued employment.
- Structured performance-improvement plans with clear expectations, reasonable support, timelines and review records.
- Recognition and achievement records, subject to fair and consistent criteria.
- Review history, employee comments or acknowledgement, correction/dispute routes and management reports.
- Role-restricted access, audit history and retention controls for sensitive employment records.

**Approval and safety boundaries:** Performance decisions must be human-reviewed, evidence-based, relevant to the employee's role and handled consistently. Employees should be able to see appropriate review outcomes and provide comments or raise factual corrections. AI may help organise evidence or draft review summaries, but must not independently assign consequential ratings, recommend or execute discipline, promotion, pay changes or termination. Protected or sensitive personal information must not be used as an improper performance criterion.

**Open design work:** Review frequency, KPI frameworks by role, employee access and appeal procedures, record retention, lawful monitoring boundaries, improvement-plan processes and links to compensation or disciplinary procedures require HR/legal review under applicable Nepal labour and privacy requirements before launch.

### DB-079 — Employee Training and Compliance Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support comprehensive employee training and compliance management, including:

- Role-based training requirements and onboarding programmes.
- Mandatory training, policy acknowledgements and learning materials.
- Assessments, competency tracking and training completion records.
- Certificates, qualification evidence and expiry/renewal reminders.
- Refresher training, training plans, development links and training costs.
- Completion, overdue-training and compliance reports.
- Versioned records and audit history for assignments, acknowledgements, assessments and approvals.

**Controls and safeguards:**
- Training requirements must be linked to genuine role responsibilities and verified legal or business requirements.
- The system may alert managers to overdue or expired qualifications, but must not independently make employment, disciplinary, promotion or termination decisions.
- Access to employee records must be role-restricted, with appropriate retention and privacy controls.
- Training records must distinguish employee completion, assessment outcomes, certificate verification and manager acknowledgement.
- Nepal-specific labour, occupational safety, qualification, privacy and record-retention requirements must be professionally validated before launch.

**Implementation status:** Design decision approved; detailed training catalogue, assessment model, evidence rules, reminders, permissions and legal validation remain pending.

### DB-080 — Workplace Health and Safety Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support comprehensive workplace health and safety management, including:

- Workplace and task risk assessments with review dates and responsible persons.
- Hazard reporting, near-miss reporting and workplace safety inspections.
- Incident reporting, investigation, evidence and follow-up actions.
- Corrective and preventive action assignment, deadlines and verification of completion.
- Emergency procedures, contacts, drills and relevant employee acknowledgements.
- Safety equipment and protective equipment records, inspections and replacement reminders.
- Role-appropriate safety training and competency records.
- Regulatory and internal safety records, reminders, reports and audit history.

**Controls and safeguards:**
- The system must prioritise prevention and timely escalation of serious or imminent risks.
- Employees must have a clear way to report hazards and incidents without retaliation; urgent reports must not wait for routine approval.
- Access to sensitive health or injury information must be strictly limited to authorised roles and only the information necessary for their duties.
- Automated alerts and risk flags support human action; they do not replace competent safety assessment, emergency response or legally required reporting.
- Applicable Nepal occupational safety, labour, insurance, privacy and incident-reporting requirements must be professionally validated before launch.

**Implementation status:** Design decision approved; detailed risk scoring, reporting thresholds, retention, responsible roles and legal requirements remain pending validation.

### DB-081 — Employee Communication and Internal Announcements

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support comprehensive internal employee communication, including:

- Company-wide announcements and targeted notices by team, department or role.
- Internal team messages and discussion threads with appropriate access controls.
- Policy and procedure updates with versioning and required employee acknowledgements.
- Controlled internal document sharing and searchable communication history.
- Read acknowledgements and completion tracking for important notices.
- Urgent alerts and scheduled announcements with delivery/status records.
- Employee feedback channels and routing to appropriate managers.
- Audit history for publication, edits, targeting, acknowledgements and administrative actions.

**Controls and safeguards:**
- Internal employee communications must remain separate from customer-facing support and marketing communications.
- Confidential HR, payroll, disciplinary, health and other sensitive records must not be exposed through general announcements or team channels.
- Access must be role- and audience-restricted; acknowledgement proves receipt, not necessarily agreement or understanding.
- Urgent safety alerts must use appropriate escalation and must not depend solely on an in-app read receipt.
- Retention, employee monitoring, privacy and workplace communication rules must be validated against applicable Nepal law before launch.

**Implementation status:** Design decision approved; channel model, notification delivery, moderation, retention, attachments and permissions remain to be specified.

### DB-082 — Employee Work Schedules and Shift Planning

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support advanced workforce scheduling, including:

- Configurable shifts, working patterns, breaks and team calendars.
- Employee availability, approved leave and holiday integration.
- Workload and staffing-demand forecasting with schedule suggestions.
- Shift swaps and changes subject to authorised approval.
- Absence coverage and understaffing alerts.
- Working-hour, rest-period and overtime alerts.
- Attendance and payroll synchronisation with clear handling of corrections.
- Schedule publication, employee notifications, change history and audit records.

**Controls and safeguards:**
- Scheduling rules must be configurable only within professionally verified Nepal labour-law limits; statutory rights cannot be overridden by business settings.
- Suggested schedules are advisory until approved and published by an authorised manager.
- The system must detect conflicts involving leave, availability, overlapping shifts, required rest and applicable working-hour limits.
- Attendance records and planned schedules must remain distinct; a schedule must not be treated as proof that an employee worked.
- Employee location or availability data must be collected proportionately, with restricted access and defined retention.

**Implementation status:** Design decision approved; scheduling rules, demand model, approval roles, shift templates and Nepal labour-law calculations remain pending professional validation.

### DB-083 — Employee Recruitment Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support advanced recruitment management, including:

- Job descriptions, vacancy requests and authorised vacancy approvals.
- Online applications and controlled CV/document storage.
- Applicant tracking with clear recruitment stages and status history.
- Consistent, job-related screening criteria and shortlisting records.
- Interview scheduling, evaluation forms and interviewer feedback.
- Candidate communications and application status history.
- Offer preparation and approval workflows.
- Reference or background checks only where lawful, relevant, proportionate and appropriately disclosed.
- Recruitment analytics, records retention controls and audit history.

**Controls and safeguards:**
- AI may assist with administrative organisation and summarisation, but must not independently reject, rank as a final decision, shortlist, or hire candidates.
- Hiring decisions must remain with authorised humans and use fair, job-related criteria.
- Sensitive applicant information must be access-restricted, protected and retained only for a justified period consistent with applicable law.
- Candidate consent, notices, reasonable accommodations, non-discrimination and lawful verification requirements must be professionally validated under Nepal law before launch.

**Implementation status:** Design decision approved; recruitment stages, evaluation templates, retention periods, access roles and Nepal employment/privacy requirements remain pending professional validation.

### DB-084 — Employee Resignation and Separation Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support complete employee separation management, including:

- Employee resignation requests, notice dates and acknowledgement records.
- Employer-initiated separation workflows with documented reasons and required review.
- Notice-period tracking, lawful waivers and handover planning.
- HR/legal review checkpoints and authorised approval controls.
- Exit interviews and structured feedback records.
- Knowledge, task and responsibility handovers.
- Company asset return, condition checks and outstanding access/device reconciliation.
- Timely access revocation or adjustment coordinated with the effective separation date and security needs.
- Outstanding salary, leave balances, lawful deductions, benefits and final settlement calculations.
- Required employment/separation documents, employee copies, retention controls and audit history.

**Controls and safeguards:**
- No resignation acceptance, dismissal, disciplinary outcome or termination may be decided or executed solely by automation or AI.
- Employer-initiated termination requires documented human review, authorised approval and verification of applicable Nepal labour-law grounds, procedures, notice, dues and employee rights.
- System access changes must be planned and authorised, preserve required business records and avoid inappropriate access to personal employee data.
- Final settlement calculations must be reviewable, traceable and approved by authorised personnel; unlawful deductions or waiver of statutory entitlements must not be enabled.
- Disputed or legally uncertain cases must be escalated for qualified HR/legal advice.

**Implementation status:** Design decision approved; separation reason taxonomy, notice rules, approval roles, final-settlement formulas, document templates and Nepal legal requirements remain pending professional validation.

### DB-085 — Employee Travel and Business Expense Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support complete business travel management, including:

- Employee travel requests with business purpose, destination, dates and supporting details.
- Configurable approval levels, spending limits and travel budgets.
- Transport and accommodation arrangements, with booking details and supplier records where applicable.
- Travel advances, expense claims and itemised expense records.
- Receipt/document uploads, verification and duplicate-claim detection.
- Policy checks, exceptions and approval history.
- Reimbursement tracking, cancellation records and reconciliation of advances.
- Accounting, budget and payroll/reimbursement integration where appropriate.
- Reports and audit history for requests, approvals, commitments, claims and payments.

**Controls and safeguards:**
- Travel bookings and spending commitments must not be made without the required authorised approval.
- The system must distinguish requested, approved, booked, incurred, claimed, reimbursed and reconciled amounts/statuses.
- Expense claims require appropriate evidence and human review; automated checks may flag anomalies but must not independently reject legitimate claims or make payments.
- Employee travel and location information must be limited to a legitimate business purpose, with role-restricted access and retention controls.
- Nepal tax, labour, reimbursement, accounting and record-retention requirements must be professionally validated before launch.

**Implementation status:** Design decision approved; travel policy, approval limits, eligible expense categories, evidence rules, reimbursement timelines and legal/accounting treatment remain pending validation.

### DB-086 — Employee Loans and Salary Advance Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support employee loan and salary advance administration, including:

- Employee applications with purpose, requested amount and supporting information.
- Configurable eligibility criteria, affordability checks and approval limits.
- Human review and authorised approval workflows.
- Agreed repayment schedules, outstanding balances and employee statements.
- Payroll integration for approved, lawful deductions only.
- Early repayment, schedule changes and balance reconciliation.
- Hardship requests and documented exception handling.
- Settlement review when employment ends.
- Complete application, consent, decision, repayment and audit history.

**Controls and safeguards:**
- The system must not autonomously approve or deny loans, set individual terms, or initiate disbursements.
- No interest, fee, payroll deduction, set-off or recovery may be applied unless its legal basis, limits, disclosure and required employee consent have been verified under applicable Nepal law.
- Payroll deductions must be separately authorised, transparent to the employee and subject to statutory protections; business settings cannot override legal limits.
- Loan balances and repayments must reconcile to payroll and accounting records; corrections must preserve an auditable history.
- Employee financial information must be strictly access-restricted and retained only as legally and operationally necessary.

**Implementation status:** Design decision approved; loan types, eligibility, affordability methodology, approval limits, interest/fee treatment, deduction rules, hardship handling and Nepal labour/financial/legal requirements remain pending professional validation.

### DB-087 — Employee Benefits and Welfare Management

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support complete employee benefits and welfare administration, including:

- Configurable benefit policies and eligibility rules.
- Employee enrolment, changes, dependants where genuinely necessary and benefit history.
- Allowances and employer-provided benefits.
- Insurance policy and coverage records, renewal dates and claim status.
- Statutory benefits clearly distinguished from optional company benefits.
- Employee welfare assistance requests, supporting records and approval workflows.
- Benefit claims, supporting evidence, decisions and payment/reimbursement tracking.
- Renewal and eligibility reminders.
- Payroll and accounting integration with traceable records.
- Reports, access controls and audit history.

**Controls and safeguards:**
- Statutory entitlements must not be reduced, replaced or treated as optional through configurable company policies.
- Benefit eligibility and calculations must be reviewed against applicable Nepal labour, tax, social-security and insurance requirements.
- Sensitive health, insurance and family/dependent information must be minimised and restricted to authorised roles.
- Welfare requests must be handled confidentially and fairly; automated tools may assist administration but cannot independently make adverse employment decisions.
- Employer commitments, claim approvals and payments must follow documented authority limits and human approval.

**Implementation status:** Design decision approved; benefit catalogue, eligibility rules, claim evidence, accounting/tax treatment, privacy and Nepal legal requirements remain pending professional validation.

### DB-088 — Employee Suggestions, Grievances and Whistleblowing

**Decision:** Option 4 approved by the Business Owner.

NollyJolly will support comprehensive employee voice and grievance management, including:

- Confidential employee suggestions, complaints and grievance submissions.
- Anonymous reporting where technically and operationally practical, with clear disclosure of any limits to anonymity.
- A protected whistleblowing channel for serious misconduct, safety, fraud or legal concerns.
- Case classification, priority, assignment and strictly restricted investigator access.
- Evidence and document management with appropriate confidentiality safeguards.
- Response targets, reminders, escalation and case-status tracking.
- Investigation records, findings, resolution actions and documented closure.
- Appeal or independent review routes, including conflict-of-interest handling.
- Aggregated trend reports that avoid exposing complainant identities unnecessarily.
- Immutable or protected audit history for access and case actions.

**Controls and safeguards:**
- Anti-retaliation protections and need-to-know access must be built into the workflow.
- A person named in a complaint must not control access to, investigate, or approve closure of that complaint where a conflict exists.
- Anonymous reporting must not promise absolute anonymity if technical metadata, external channels or legal obligations may reveal identity; limitations must be explained clearly.
- AI may assist with routing or summarisation only under strict access controls; it must not decide whether allegations are true, identify anonymous reporters, or impose disciplinary outcomes.
- Serious safety, criminal, regulatory or legally sensitive matters require prompt human escalation and qualified advice.
- Nepal labour, whistleblower, privacy, evidence-retention and reporting requirements must be professionally validated before launch.

**Implementation status:** Design decision approved; case taxonomy, investigator independence, anonymity model, escalation deadlines, appeal process and Nepal legal requirements remain pending validation.

## 7.85 Employee document and personnel-file management (DB-089)

**Decision: Option 4 approved.**

NollyJolly will support complete, secure digital personnel files for employees. The design will cover:

- Secure employee document uploads, downloads and previews, with individual access permissions and least-privilege defaults.
- Document categories including employment contracts and amendments, identity and qualification documents, licences, certificates, training records, policy acknowledgements and other employment records.
- Document metadata: employee, category, issuer, issue date, expiry date, status, source, verification status, sensitivity classification and applicable retention rule.
- Expiry alerts and renewal workflows for documents that expire; reminders are operational prompts, not proof that a document remains valid.
- Version history and traceability. Replacing a document must not silently erase the prior version or its audit history.
- Electronic signature workflows only where the selected provider, identity checks, evidence and signature method are legally valid for the document and transaction in Nepal. Otherwise use a documented physical-signature or other approved process.
- Controlled sharing with authorised internal users and, where justified, external parties; access should be time-limited where practical and logged.
- Retention schedules, legal holds, lawful disposal and documented disposal evidence. Employee departure alone is not a reason to delete records that must legally be retained.
- Append-only audit events for upload, view, download, edit, verification, sharing, signature, retention changes, legal holds and disposal.
- Separate, stricter permissions for sensitive identity, financial, health, family/dependant and disciplinary documents. General managers or supervisors must not automatically receive access to every personnel document.
- Secure storage using private buckets or equivalent private object access, short-lived authorised download links, server-side permission checks and malware/file-type/size validation. No public document URLs or exposure of storage credentials.
- Employee access and correction requests handled under the approved privacy and legal process, without overriding lawful retention duties or legal holds.

The detailed schema, role/permission matrix, storage-bucket design, upload validation, retention periods, legal-hold workflow and audit events remain to be specified in the database/backend design. Nepal employment, privacy, electronic-signature, identity-document, statutory retention and record-disposal requirements must be validated by qualified local professionals before launch. This decision approves the business capability, not unverified legal retention periods or a particular signature provider.

## 7.86 Employee self-service portal (DB-090)

**Decision: Option 4 approved.**

NollyJolly will provide a secure employee self-service portal so employees can complete routine tasks without needing HR or the business owner for every request. The portal will support:

- Viewing and requesting corrections to personal profile information, with changes to sensitive or verified fields subject to appropriate checks and approval.
- Secure access to permitted employment documents, certificates, policy versions and acknowledgements; confidential personnel records remain restricted.
- Submitting leave, attendance corrections, shift-related requests and other employee-service requests, with clear status tracking and authorised approvals.
- Viewing assigned schedules, approved leave balances, payslips and permitted benefits information.
- Accessing assigned training, completing learning or acknowledgement tasks, and viewing certificates and completion status.
- Reading company announcements and role/team communications, with acknowledgement tracking where required.
- Submitting confidential employee voice, grievance or whistleblowing reports through the separately restricted case workflow. Anonymous reporting must not be undermined by portal identity logging or routine manager access.
- Tracking requests and receiving status notifications, reminders and decisions, with a clear route to raise an issue or request review.
- Accessible mobile-first web experience with individual authentication, session controls, least-privilege access, audit history and privacy-conscious notifications.

Self-service submission does not itself approve a request or change an authoritative HR, payroll, attendance or access-control record. The system must show whether a request is submitted, under review, approved, rejected or completed. Approval authority remains with the configured authorised role; sensitive actions may require fresh authentication or additional approval. Employees must not see another employee's records, internal HR notes, investigation evidence or restricted management information.

The detailed portal permissions, request types and state transitions, profile-field approval rules, notification settings, accessibility requirements and audit events remain to be specified. Nepal labour, privacy, payroll, grievance, employee-record access and retention requirements must be validated by qualified local professionals before launch. The portal must not reduce statutory employee rights or replace required human review.

**Implementation status:** Business capability approved; detailed data model, access matrix, workflow contracts and legal validation remain pending.

## 7.87 Company vehicles and fleet management (DB-091)

**Decision: Option 4 approved.**

NollyJolly will support complete fleet management for vehicles owned, leased or otherwise lawfully operated by the business. The design will cover:

- Vehicle master records: registration and plate details, make/model, vehicle class, VIN/chassis and engine identifiers where appropriate, ownership or lease status, acquisition/lease dates, assigned location, operational status and responsible custodian.
- Secure vehicle documents: registration, insurance, roadworthiness/inspection certificates, permits, lease agreements and related records, with expiry alerts, version history, restricted access and retention controls.
- Driver records and eligibility checks, including licence class, validity and expiry, authorised vehicle assignments, training/competency records where relevant, and access restrictions for sensitive personal information.
- Vehicle assignment and handover records, including who had custody, assignment dates, condition checks, odometer readings and return status.
- Trip and usage logs recording business purpose, vehicle, authorised driver, start/end times, odometer readings, route or destination where justified, and exceptions. Location collection must be proportionate and disclosed; continuous tracking is not assumed.
- Fuel and charging records, consumption trends, receipts, approved fuel-card or payment references, and anomaly flags for human review.
- Preventive maintenance schedules, inspections, service history, repairs, spare parts, downtime, warranty and supplier records, with reminders and approval workflows.
- Accident, damage, breakdown and incident reporting, evidence, investigation, insurer/repairer coordination, corrective actions and case history.
- Traffic fines, tolls, parking charges and other vehicle-related liabilities, with responsible-party review, dispute status and lawful payment/settlement tracking. No automatic wage deduction or employee penalty.
- Fleet expenses, budgets, cost allocation, utilisation, availability, operating-cost and maintenance reports, with clear distinction between actual, estimated and forecast values.
- Vehicle reservation and dispatch planning, authorised use, handover/return checks and escalation for overdue or unavailable vehicles.
- Human approval for vehicle acquisition, lease commitments, major repairs, insurance changes, disposal and payments; all material actions must be authorised and audited.

Fleet records must integrate with the approved business asset, employee, accounting, expense, supplier and travel designs without duplicating authoritative records. The system must support manual operation where telematics, fuel-card, insurer or workshop integrations are unavailable. GPS/telematics integrations are optional and require a separate provider, cost, security and privacy assessment.

The detailed schema, driver eligibility rules, trip fields, maintenance intervals, approval thresholds, integrations, reporting and retention periods remain to be specified. Nepal vehicle, transport, insurance, employment, tax, privacy, driver-monitoring and record-retention requirements must be validated by qualified local professionals before launch. Any fleet operation must use appropriately licensed drivers and legally compliant vehicles.

**Implementation status:** Business capability approved; detailed data model, workflows, legal validation and provider decisions remain pending.

## 7.88 Business locations, offices and warehouses (DB-092)

**Decision: Option 4 approved.**

NollyJolly will support complete management of its physical business locations, including offices, warehouses, stores and other operational sites. The design will cover:

- A location register with location type, legal/business name, address, map coordinates where justified, contact details, operating status, responsible manager and effective dates.
- A hierarchy of business sites, buildings, floors, rooms, storage areas, shelves, bins and other zones where operationally useful. The hierarchy must remain simple for a small business and must not force unnecessary levels.
- Warehouse and storage-zone capacity, permitted product/storage types, occupancy, restrictions and utilisation reporting. Capacity units must be explicit and suitable for the relevant goods.
- Inventory allocation and movement between locations and zones, linked to the append-only stock ledger, transfer approvals, dispatch/receipt confirmation, discrepancy handling and audit history. A transfer must not create or destroy stock.
- Staff assignments and location-specific access permissions, including authorised opening/closing responsibilities and separation of duties for sensitive stock or records.
- Physical access and key/card custody registers where required, with restricted access to security-sensitive information and an audit trail for material changes.
- Lease, rent, landlord, deposit, renewal, notice-period and occupancy records, including reminders and supporting documents.
- Utilities and service accounts, meter readings where useful, bills, consumption trends, service providers and payment status.
- Building and equipment maintenance, inspections, repairs, cleaning, pest control, safety checks, incident reporting, corrective actions and scheduled reminders.
- Location-specific safety and compliance documents, permits, inspection reports, insurance and expiry alerts, with controlled document access and retention.
- Location expenses and budgets, including rent, utilities, maintenance, security, internet and other operating costs, linked to accounting and expense records without duplicate posting.
- Location transfers, opening/closure checklists, inventory counts, staff reassignment, utility/lease closure and controlled archival of historical records.
- Reports on stock by location, storage capacity, occupancy, operating costs, incidents, maintenance, service status and location-level performance.

Location records must integrate with inventory, purchasing, employee, fleet, asset, supplier, expense, accounting and delivery designs. The system must distinguish a business location from a customer delivery address and from a supplier address. Customer map pins and delivery instructions must not automatically become internal business locations.

Location creation, closure, lease commitments, major works, security-sensitive access grants and material expenses require configured human approval. Small-business users must be able to operate the system without maintaining unnecessary building/facility detail when a simple address and storage-zone record is sufficient.

The detailed schema, location hierarchy, capacity units, access matrix, transfer workflow, inspections, cost allocation, integrations and retention periods remain to be specified. Nepal business registration, municipal permissions, building/fire safety, warehouse/storage, lease, employment, tax, privacy and record-retention requirements must be validated by qualified local professionals before launch. Requirements may differ by location and activity.

**Implementation status:** Business capability approved; detailed data model, workflows, legal validation and location-specific requirements remain pending.

## 7.89 Business contracts and agreement lifecycle (DB-093)

**Decision: Option 4 approved.**

NollyJolly will support complete lifecycle management for business contracts and agreements. The design will cover:

- A central register for supplier agreements, employment contracts, leases, courier and logistics agreements, service-provider contracts, payment-provider agreements, confidentiality agreements, customer terms and other business arrangements.
- Contract parties and authorised representatives, contract type, purpose, owner/responsible team, effective date, start/end dates, renewal/notice deadlines, status, governing law and related business records.
- Secure document storage with private access, sensitivity classifications, role-based permissions, version history, metadata, upload/download/view audit events and retention controls.
- Drafting and review workflows, including business-owner, finance, HR, operations and qualified legal review where appropriate. Review responsibility must be configurable by contract risk and value.
- Approval controls and delegation limits. A draft, review or signature request must not be treated as an executed agreement. Material commitments require authorised human approval.
- Electronic signature workflows only where the selected provider, identity checks, evidence, document type and signature method are legally valid in Nepal and relevant counterpart jurisdictions. Otherwise retain a documented physical-signature or other legally approved process.
- Obligation and milestone tracking, including payment dates, service levels, delivery commitments, insurance requirements, reporting duties, notice periods, compliance documents and responsible persons.
- Renewal, expiry, notice and review alerts with configurable lead times and escalation. Alerts do not renew or amend a contract automatically.
- Amendments, addenda, renewals, extensions, novations and replacement agreements linked to the prior executed version, preserving historical records and effective dates.
- Contract-linked supplier, employee, location, fleet, purchase order, invoice, payment and service records, with clear links to authoritative records rather than duplicated financial or operational data.
- Disputes, breaches, non-performance, claims, notices, corrective actions, settlement discussions and legal-case references with tightly restricted access and evidence history.
- Suspension, termination, completion and archival workflows, including approval, notice evidence, outstanding obligations, final payments, asset/document return and retention/legal-hold checks.
- Contract risk and performance reporting, upcoming obligations, renewals, expiry exposure, value commitments and unresolved disputes. AI may summarise or flag clauses for human review but must not provide definitive legal conclusions, negotiate binding terms or approve commitments.
- Audit history for creation, edits, reviews, approvals, signatures, amendments, sharing, obligation changes, disputes, termination, access and disposal.

Executed contracts and their signed versions must be preserved as authoritative records. Corrections and amendments must create traceable new versions rather than silently overwriting signed documents. Contract access must be limited to people with a genuine business need; HR, identity, financial, legal and dispute documents require stricter permissions.

The detailed schema, contract taxonomy, approval thresholds, obligation templates, notification rules, signature-provider selection, legal-review criteria and retention periods remain to be specified. Nepal contract, labour, electronic-signature, consumer, tax, data-protection and sector-specific legal requirements, as well as governing-law and cross-border enforceability questions, must be reviewed by qualified legal/accounting professionals before launch. This decision approves the capability, not the validity of any particular template or signature provider.

**Implementation status:** Business capability approved; detailed data model, workflows, legal validation and provider selection remain pending.

## 7.90 Business insurance and claims management (DB-094)

**Decision: Option 4 approved.**

NollyJolly will support complete business insurance management for policies relevant to its actual operations. The design will cover:

- A central insurance register for business property, inventory/stock, vehicles, employee-related coverage, public/product/professional liability where applicable, cyber risks, transit/cargo and other relevant policy types.
- Insurer, broker/intermediary and service-provider records, authorised contacts, policy numbers, insured parties, policy owner, coverage territory, currency, start/end dates, renewal and notice deadlines.
- Coverage details including insured assets or activities, limits, sub-limits, deductibles/excess, exclusions, conditions, warranties, waiting periods, endorsements and special notification duties. Store the insurer-issued wording and schedule as authoritative evidence; summaries must not replace the actual policy.
- Insured-value and asset/inventory links, including declared values, valuation basis, location, vehicle or shipment references and effective dates. The system must distinguish replacement value, market value, declared value and policy limit.
- Premiums, taxes/fees, instalments, due dates, payment status, receipts, commissions where disclosed, and accounting reconciliation. Payments and policy purchases require authorised human approval.
- Renewal and expiry reminders, coverage-gap alerts, insurer requests and renewal review tasks. The system must not claim that a policy is active or adequate merely because a document exists or a premium is recorded.
- Claims intake for incidents such as theft, fire, stock loss, vehicle accidents, transit damage, liability events, employee incidents and cyber events, as applicable to the policy.
- Claim records with incident date/time, location, affected assets/orders/shipments/persons, description, evidence, witnesses where appropriate, notification deadlines, insurer reference, adjuster, submitted documents, correspondence, status, reserve/settlement and outcome.
- Evidence handling with private storage, restricted access, timestamps, provenance, version history, audit logs and retention/legal holds. Sensitive employee, health, customer and security evidence must have stricter access permissions.
- Claim workflow states for draft, internal review, authorised notification/submission, insurer assessment, information requested, accepted, partially accepted, denied, settled, withdrawn or closed, with configurable insurer-specific variations.
- Follow-up tasks and deadline escalation, including prompt human review where late notification could prejudice cover. The system must not make unsupported coverage or claim-acceptance promises.
- Policy comparison and renewal review using comparable coverage, exclusions, limits, deductibles, premium, insurer service and operational needs. AI may summarise policy wording and identify questions for a qualified broker/lawyer, but must not decide that coverage is sufficient or bind insurance.
- Risk registers and mitigation actions linked to locations, vehicles, inventory, suppliers, employees and cyber/security controls; distinguish identified risks from insured risks.
- Reporting for coverage schedules, upcoming renewals, premiums, claims, unresolved evidence requests, insurer performance and known coverage gaps.
- Approval controls and audit history for purchasing, changing, renewing, cancelling or claiming under a policy, including authorised sign-off and relevant supporting records.

Insurance records must link to assets, inventory, fleet, locations, employees, incidents, contracts, expenses and accounting without duplicating authoritative data. Insurance does not replace statutory safety duties, product-safety obligations, employment obligations or other legal responsibilities. The system must allow a business to record that a risk is uninsured or self-retained rather than implying that every risk is covered.

The detailed schema, coverage taxonomy, claim workflows, approval limits, document access rules, retention periods and provider integrations remain to be specified. Nepal insurance regulation, compulsory vehicle and employee-related cover, employer liability, property/stock, transit, cyber and other policy requirements must be assessed with a qualified Nepal-licensed insurer/broker and legal/accounting professionals before launch. Cross-border imports and shipments may require separate cargo/transit cover and jurisdiction-specific review.

**Implementation status:** Business capability approved; detailed data model, policy taxonomy, legal/regulatory validation and insurer/broker integrations remain pending.

## 7.91 Business compliance and regulatory obligations (DB-095)

**Decision: Option 4 approved.**

NollyJolly will support complete compliance and regulatory-obligation management for the business activities and jurisdictions in which it operates. The design will cover:

- A central register of applicable legal, regulatory, licence, registration, permit, tax, contractual and industry obligations, each with jurisdiction, topic, source/reference, applicability rationale, effective date, review date, owner and status.
- Compliance areas relevant to NollyJolly, including business registration and municipal requirements, tax and accounting, e-commerce and consumer protection, privacy and personal data, employment and social security, imports/customs, product safety and labelling, advertising, payments, cybersecurity, premises/warehouse, transport and environmental or other requirements where applicable.
- A licence, registration and permit register with issuing authority, holder, scope, conditions, covered location/activity, issue/expiry dates, renewal lead times, evidence and responsible person.
- Compliance tasks, recurring calendars, filing/reporting deadlines, inspections, declarations, required submissions and reminders, with escalation for overdue or high-risk obligations.
- Evidence registers for policies, filings, returns, receipts, certificates, inspection results, training, acknowledgements, supplier declarations, product records and correspondence, using private storage, version history, access controls and retention/legal holds.
- Risk and applicability assessments recording why an obligation applies or does not apply, assumptions, business activities affected, risk rating, evidence, reviewer and next review date. Uncertain applicability must be flagged for qualified professional review rather than silently treated as compliant.
- Assigned responsible owners and accountable approvers, separation of duties, review schedules, completion attestations and management oversight.
- Compliance checks and audit preparation, including evidence completeness, upcoming deadlines, unresolved findings, exceptions and history of prior reviews.
- Non-compliance, incident and regulatory inquiry workflows, including intake, severity, containment, notification assessment, investigation, corrective/preventive actions, response deadlines, professional advice and closure approval.
- Change monitoring and controlled updates when laws, official guidance, business activities, products, locations or operating jurisdictions change. AI may summarise official materials and suggest potential impacts, but a qualified human must verify legal interpretation, applicability and required action.
- Professional review records for lawyers, accountants, customs brokers, insurers, safety specialists and other qualified advisers, including scope, date, advice reference, open actions and next review.
- Owner dashboards and reports showing obligations by area, responsible person, jurisdiction, due date, risk, evidence status, overdue tasks, findings and corrective actions.
- Audit history for obligation creation/updates, applicability decisions, evidence uploads, reviews, attestations, submissions, exceptions, incidents, corrective actions and closure.

The system must distinguish a reminder or internal checklist from an official filing, licence approval, tax payment or regulatory acceptance. It must never mark an obligation as legally satisfied merely because a task was checked off or a document was uploaded. Official submission/acceptance references and payment confirmations should be recorded where available. No autonomous legal conclusions, tax filings, regulatory declarations or representations to authorities are permitted.

The detailed obligation catalogue, applicability rules, authority/source register, filing integrations, review intervals, evidence retention and approval matrix remain to be specified. Qualified Nepal legal, tax/accounting, customs and relevant sector professionals must validate requirements before launch and when activities or laws change. Requirements for any later foreign operation must be assessed separately for that jurisdiction.

**Implementation status:** Business capability approved; obligation catalogue, detailed data model, workflow contracts, official-source monitoring and professional legal/tax validation remain pending.

## 7.92 Enterprise risk and business continuity management (DB-096)

**Decision: Option 4 approved.**

NollyJolly will support an integrated risk-management and business-continuity capability proportionate to the size and maturity of the business. The design will cover:

- A central risk register across financial, operational, supplier, inventory, legal, regulatory, cyber, privacy, infrastructure, fraud, product safety, workforce, reputation, premises, logistics and external/environmental risks.
- Risk records with description, category, affected business process/assets, cause, likelihood, impact, inherent and residual risk, owner, reviewer, status, review date, evidence and linked controls/incidents.
- Configurable scoring definitions and escalation thresholds. Scores are prioritisation aids, not proof of safety or compliance; critical risks require human assessment.
- Preventive, detective and corrective controls with accountable owners, evidence, test frequency, control effectiveness, exceptions and remediation deadlines.
- Risk treatment plans: avoid, mitigate, transfer/insure or consciously accept, with documented rationale, residual exposure, authorised acceptance and review date. Material risk acceptance requires owner/management approval.
- Third-party and supplier risk assessments covering financial and operational dependency, product quality/safety, compliance documents, cyber/privacy exposure, logistics alternatives and concentration risk.
- Business impact analysis for critical processes, systems, data, suppliers, premises, payments, fulfilment, customer support and communications. Record dependencies, maximum tolerable disruption, recovery time objectives (RTO), recovery point objectives (RPO), minimum service levels and manual workarounds, with targets clearly distinguished from tested capability.
- Business continuity plans with activation criteria, decision authority, roles, contact/escalation trees, alternate suppliers or locations, manual operating procedures, customer/staff communications, essential records and recovery steps.
- Disaster recovery plans linked to the approved infrastructure and backup architecture, including restoration order, credential recovery, environment isolation, DNS/CDN and application recovery, database/object recovery, integrity checks, monitoring and return-to-service approval.
- Incident management for outages, data loss, cyber events, fraud, supplier failure, stock loss, premises disruption, safety events and other material incidents; severity, timeline, decisions, evidence, notifications, containment, recovery, post-incident review and corrective actions.
- Backup governance with backup inventory, schedule/status, encryption/access controls, retention, off-site separation, restore-test evidence, recovery duration, data-integrity checks and unresolved gaps. A successful backup job is not proof that restoration works.
- Continuity exercises and disaster-recovery tests, including tabletop scenarios, restore drills and supplier/communication exercises; record objectives, participants, results, failures, lessons and remediation.
- Crisis communication plans for employees, customers, suppliers, payment/courier providers, insurers and authorities as appropriate, with approved templates and authorised spokespeople. Legal notification decisions require qualified review.
- Business continuity and risk dashboards showing critical risks, overdue treatments, control failures, incident status, recovery-test results, dependencies and readiness gaps.
- Audit history for risk scoring, control changes, acceptance, plan activation, incident decisions, tests, evidence, approvals and closure.

The continuity capability must remain practical for a small business: use a concise set of critical processes, clear owners and tested recovery instructions rather than paperwork-heavy enterprise procedures. RTO/RPO targets must not be presented as achieved until supported by actual infrastructure and successful timed recovery tests. AI may help classify risks, summarise incidents and draft plans, but it cannot accept risks, declare an incident legally resolved, make external notifications or approve return to service without authorised human decisions.

The detailed risk taxonomy, scoring matrix, critical-process inventory, RTO/RPO values, recovery dependencies, incident severity rules, communication contacts, test schedule and evidence-retention rules remain to be specified and validated. Nepal legal reporting, privacy/breach notification, insurance, employment, safety and sector-specific obligations must be reviewed by qualified professionals before launch and when the business changes.

**Implementation status:** Business capability approved; detailed risk model, continuity plans, recovery objectives, test procedures and professional validation remain pending.

## 7.93 Business knowledge base and internal procedures (DB-097)

**Decision: Option 4 approved.**

NollyJolly will provide a central, searchable business knowledge base so important operational knowledge is documented, maintained and available to authorised people. The design will cover:

- A structured knowledge library for standard operating procedures (SOPs), process maps, checklists, policies, work instructions, product and supplier guidance, customer-service guidance, troubleshooting, safety instructions, onboarding and training materials.
- Categories, tags, keywords, departments, roles, locations, related systems and process ownership, with simple navigation and search suitable for a small business.
- Document and article metadata: title, purpose, owner, audience, status, version, effective date, review date, approval record, source references, sensitivity and retention classification.
- Draft, review, approval, publication, supersession, withdrawal and archival workflows. Only authorised roles may approve or publish controlled policies and procedures.
- Version history with change summaries, author, reviewer, approval, effective dates and links to superseded versions. Staff must be able to identify the current approved version and must not accidentally rely on withdrawn instructions.
- Scheduled reviews and reminders for policies, procedures, supplier guidance, safety materials and other controlled content, with overdue review escalation.
- Role- and location-based access controls, including restricted HR, finance, legal, security, supplier-confidential and personal information. Search results and AI retrieval must enforce the same permissions as direct document access.
- Employee onboarding and training links, required reading, policy acknowledgements, completion records and refresher reminders. Acknowledgement confirms receipt/attestation only; it does not by itself prove understanding or legal compliance.
- Process checklists and operational templates linked to relevant procedures, with task completion and exception escalation where useful. The knowledge base must not silently replace authoritative transaction records in inventory, orders, accounting, HR or compliance modules.
- Source references and evidence links for factual, technical, legal, tax, product and supplier guidance. External or legal information must identify its source, jurisdiction, effective date and review owner where known.
- AI-assisted search, question answering, summarisation and draft preparation using only documents the requesting user is authorised to access. Answers should cite the exact source document/version and relevant section; if no reliable source is found, the system must say so rather than inventing a policy or instruction.
- AI-generated or AI-modified knowledge content must remain a draft until reviewed and approved by an authorised human. AI must not invent legal requirements, product specifications, supplier commitments or internal policies, and must not change operational records through knowledge search.
- Feedback mechanisms for reporting outdated, unclear, missing or incorrect content, with assigned review tasks and audit history.
- Controlled publication and communication of material changes, including notification to affected roles and acknowledgement where required.
- Audit history for creation, edits, reviews, approvals, publication, access to sensitive material, acknowledgements, feedback, supersession and archival.

The knowledge base must distinguish approved policy from draft notes, informal discussion, AI-generated suggestions and external reference material. Confidential content must not be exposed through search snippets, summaries, embeddings, exports or AI responses to users lacking permission. The owner should be able to maintain the library without needing database-level knowledge.

The detailed taxonomy, metadata model, search/index design, source citation format, AI retrieval safeguards, acknowledgement rules, retention and review schedules remain to be specified. Nepal legal, labour, privacy, copyright, record-retention and sector-specific requirements for controlled documents must be validated by qualified professionals before launch.

**Implementation status:** Business capability approved; detailed data model, publication workflows, permission model, search design and AI governance controls remain pending.

## 7.94 Business project and task management (DB-098)

**Decision: Option 4 approved.**

NollyJolly will support integrated project and task management for business work such as website development, marketing, supplier onboarding, operations, compliance activities, infrastructure work and future expansion. The design will cover:

- Projects and workspaces with name, purpose, sponsor/owner, responsible manager, status, priority, start/target dates, scope, success criteria and participating teams.
- Tasks and subtasks with descriptions, assignees, reviewers, priority, status, due dates, estimates, actual effort where useful, completion evidence and linked project/milestone.
- Milestones, deliverables and dependencies, including blocked-by/blocks relationships, critical dates and impact visibility when upstream work changes.
- Project phases and configurable workflows with clear states such as proposed, planned, active, on hold, completed and cancelled; task completion must not silently mark dependent work complete.
- Workload and capacity planning with staff availability, assignments, leave and shift constraints where appropriate. AI suggestions are advisory and managers remain responsible for fair, realistic assignments.
- Project budgets, approved commitments, expenses and actual-versus-budget reporting linked to the accounting/expense modules. A project budget is not authority to spend or sign a contract.
- Document and knowledge-base links, discussions, decisions, meeting notes, comments, attachments and version history, with role-based access and retention controls.
- Approval workflows for project initiation, scope changes, budget changes, major deliverables, procurement and closure, based on configurable authority limits.
- Recurring tasks, checklists, templates and reminders for routine operational, maintenance, compliance and review activities.
- Progress updates, risks, issues, blockers, change requests, decision logs, lessons learned and closure reports.
- Notifications for assignments, mentions, due dates, overdue work, blockers, approvals and material project changes, with user preferences and sensible notification limits.
- Portfolio and management dashboards for project status, milestone health, overdue work, workload, budget variance, risks, blockers and completion trends.
- AI-assisted project planning, task breakdown, summarisation, schedule-risk identification and draft status reports using only authorised project information. AI must not commit budgets, approve work, sign contracts, alter staff employment decisions or mark material deliverables accepted without authorised human action.
- Audit history for creation, assignments, status changes, due-date changes, approvals, budget revisions, access, attachments, comments, dependencies and closure.

The system should remain practical for a small business: simple personal and team task views for daily work, with project and portfolio features available when needed. Project tasks must not duplicate authoritative records in orders, inventory, accounting, HR, compliance or support; link to those records using stable references and permission checks.

The detailed project/task schema, status transitions, dependency rules, workload calculations, approval matrix, budget integration, notification preferences, reporting and audit events remain to be specified. Employee privacy, labour/time-monitoring, document retention, procurement and financial approval rules must be validated before launch. Time tracking, if enabled, must be transparent, proportionate and not treated as proof of attendance or payroll entitlement without the appropriate validated workflow.

**Implementation status:** Business capability approved; detailed data model, workflows, permission matrix, integrations and legal/privacy validation remain pending.

## 7.95 Business meeting and appointment management (DB-099)

**Decision: Option 4 approved.**

NollyJolly will support complete meeting and appointment management for internal and external business activities. The design will cover:

- Internal meetings, supplier/customer appointments, recruitment interviews, project reviews, compliance reviews, training sessions and other business events.
- Meeting records with purpose, organiser, participants, invited external parties, date/time, duration, time zone, location or secure meeting link, related project/task/contract/supplier/customer case and confidentiality classification.
- Participant availability and scheduling support, with optional calendar integrations after provider permissions, costs and capabilities are verified. Calendar availability must not be assumed when an account is not connected or data is stale.
- Invitations, responses, rescheduling, cancellations, attendance status and reminders, with sensible notification preferences and time-zone handling.
- Agendas, pre-reading, reference documents and preparation checklists, with role-based access and version history.
- Meeting minutes, summaries, decisions, approvals, action items, owners, due dates and follow-up status. Decisions that require formal authority must use the relevant approval workflow; minutes alone do not constitute approval.
- Recurring meetings and templates for regular operational, supplier, project, staff, safety and management reviews, with each occurrence tracked separately.
- Secure attachments and links to knowledge-base documents, project tasks, contracts, purchase orders, support cases and other authoritative records. Sensitive HR, legal, finance and grievance meetings require stricter access.
- Searchable meeting history, filters and reports for upcoming meetings, decisions, unresolved actions, attendance and overdue follow-ups.
- Optional meeting notes and transcription/summarisation only where lawful, disclosed to participants, consent and provider requirements are satisfied. Recording must not be enabled by default; access, retention and deletion must be controlled.
- AI-assisted agenda drafting, notes summarisation and action-item extraction from authorised material. AI-generated minutes and extracted decisions remain drafts until a responsible participant reviews and confirms them. AI must not invent attendance, consent, decisions or approvals.
- Audit history for scheduling, invitations, attendance changes, document access, minutes, decision confirmation, action updates, rescheduling and cancellation.

The system must distinguish invited, accepted, attended, declined and unconfirmed participants. It must also distinguish a proposed decision from a confirmed decision and a recorded action from a completed action. Meeting records must not expose confidential participant lists, notes or attachments to unauthorised users.

The detailed schema, calendar-provider integrations, scheduling rules, attendance evidence, minute approval workflow, recording/transcription policy, retention periods and notification settings remain to be specified. Nepal privacy, employment, recording/consent, evidence, electronic-signature and record-retention requirements must be validated by qualified professionals before enabling recordings, transcripts or legally significant meeting approvals.

**Implementation status:** Business capability approved; detailed data model, workflows, integrations, privacy/consent rules and retention requirements remain pending.

## 7.96 Unified business communication management (DB-100)

**Decision: Option 4 approved.**

NollyJolly will be designed to manage supported business communication channels through a unified communication workspace. The capability will cover:

- A unified inbox for customer, supplier and internal business conversations, with clear separation of audiences, teams and confidentiality levels.
- Supported channels may include business email, phone-call records, WhatsApp, SMS, website chat, Facebook Messenger and Instagram messages. Each channel is subject to provider availability, API eligibility, account ownership, regional support, approval, consent rules and operating cost verification.
- Contact and organisation records with communication preferences, verified contact points, channel identifiers and links to relevant orders, returns, complaints, suppliers, projects, appointments and other authorised business records.
- Conversation assignment, team queues, ownership, priority, status, categories, tags, response targets and escalation rules. Reassignment and handover history must be retained.
- Internal notes and staff-only discussions clearly separated from customer-visible messages. Sensitive HR, finance, legal and grievance conversations must use restricted workspaces and must not appear in ordinary customer-support queues.
- Message templates, approved replies, multilingual content and controlled automation. Automated responses must identify themselves where appropriate and provide a route to a human. High-impact decisions, legal conclusions, refund approvals and financial commitments require authorised human action.
- Attachments and evidence with file validation, malware scanning where supported, size/type limits, access controls, retention and secure links. Do not expose private attachments through public URLs.
- Consent and preference management for channel-specific contact, transactional messages and marketing. Transactional communications must be distinguished from promotional campaigns; opt-outs and legal restrictions must be respected.
- Message delivery and failure status, provider message identifiers, timestamps, retry handling and duplicate prevention. A provider's accepted status must not be represented as proof that a person read a message.
- Call logs and outcomes, with call recording/transcription disabled unless lawful, disclosed and appropriately consented. The system should not assume access to carrier call audio or personal device call history.
- Search, filters, conversation history, response-time and resolution reporting, workload views, channel performance and service-quality analytics.
- AI-assisted classification, translation drafts, suggested replies, summaries and routing using only authorised data. Staff must review AI-generated customer-facing content when risk or uncertainty is material. AI must not autonomously promise refunds, change orders, disclose restricted information or make legal/financial decisions.
- Audit history for access, assignment, status changes, exports, message sending, template changes, consent updates, attachments, automation rules and privileged actions.

The system must preserve the source channel and message identity, distinguish inbound from outbound messages, and maintain a reliable conversation timeline. Where a provider cannot supply message history or reliable delivery events, the interface must clearly show that limitation and support a documented manual workflow. Channel integrations must be modular so that one unavailable provider does not disrupt other channels.

The detailed schema, provider selection, channel-specific webhook contracts, identity matching, inbox routing, service targets, automation limits, consent evidence, retention periods and export controls remain to be specified. Nepal privacy, consumer, telecommunications, marketing, employment, cross-border data-transfer and recording/consent requirements must be reviewed by qualified professionals before launch. Provider terms and platform policies must also be checked before enabling each integration.

**Implementation status:** Business capability approved; channel/provider feasibility, detailed data model, integrations, permissions, consent and retention controls remain pending.

## 7.97 Central business document and digital file management

**Decision: DB-101 — Option 4 approved.**

NollyJolly will provide a central document and digital-file management capability covering:

- A searchable document library with folders, categories, metadata and controlled ownership.
- Version history, draft/review/approved states and controlled document replacement.
- Configurable review and approval workflows with named approvers and recorded decisions.
- Electronic signatures only through verified providers and where the signature method is legally valid for the document and transaction.
- Expiry, renewal and review reminders for contracts, licences, insurance, supplier documents, employee records and other controlled files.
- Role- and purpose-based access, secure sharing, download controls where supported, and access history.
- Search by title, category, owner, related project, supplier, employee, contract or business record.
- Retention schedules, legal holds, authorised disposal and auditable deletion.
- AI-assisted document classification, extraction and search, with source references and human review for consequential outputs.

**Security and governance requirements:** Documents must inherit the access restrictions of their business domain. Employee, financial, identity, legal and other sensitive records require appropriately restricted access. Public links must be time-limited and revocable where supported. Malware scanning, file-type and size limits, encryption, backup and restore testing are required. AI must not bypass permissions, make legal determinations, approve documents, apply signatures or dispose of records autonomously. Retention and deletion must preserve statutory records and active legal holds. The precise electronic-signature, privacy, retention and evidentiary requirements must be validated by qualified Nepalese legal/accounting professionals before launch.

## 7.98 Central business notification and reminder management

**Decision: DB-102 — Option 4 approved.**

NollyJolly will provide a central notification and reminder service supporting:

- Email, SMS, WhatsApp, in-website notifications and mobile push notifications where providers, devices and platform policies support them.
- Customer, staff, supplier and owner notification audiences with role-appropriate content.
- Event-triggered messages for orders, payments, shipments, returns, refunds, complaints, approvals, tasks, supplier activity, compliance deadlines and other approved workflows.
- Scheduled, recurring and time-sensitive reminders, with configurable escalation rules.
- Reusable, versioned templates with Nepali, English and Hindi content and controlled variable substitution.
- Per-channel and per-event preferences, quiet-hour rules where appropriate, and language selection.
- Separate transactional, security and promotional message classifications; promotional delivery requires the appropriate consent and lawful basis.
- Delivery provider references, queued/sent/delivered/failed status where available, retry policies, fallback channels and failed-message review.
- Rate limits, deduplication, idempotency, provider cost monitoring, delivery analytics and audit history.
- A unified notification history linked to the relevant customer, order, shipment, staff task or business record.

**Security and governance requirements:** Notification content must not disclose sensitive personal, financial or business information to an unverified recipient. Verify destination ownership where appropriate, protect OTPs and links, use short-lived single-use tokens for sensitive actions, and never include passwords or secret credentials. Respect channel-specific consent, opt-outs, provider rules and applicable Nepalese law. Retries and fallback must not create duplicate financial actions or misleading status messages. Provider availability, pricing, sender registration, WhatsApp templates, push delivery and regional restrictions must be verified before enabling each channel. Notifications inform users; they do not themselves approve payments, refunds, access changes or other controlled actions.

## 7.99 Central business intelligence, analytics and reporting

**Decision: DB-103 — Option 4 approved (user marked highly recommended).**

NollyJolly will provide a central business intelligence and reporting capability covering:

- Operational dashboards for orders, fulfilment, customer support, returns, inventory, suppliers, staff and projects.
- Sales, revenue, margin and profitability analysis by product, category, channel, period and customer segment.
- Customer behaviour and retention analysis using appropriately minimised and aggregated data.
- Inventory movement, stock ageing, demand forecasting, replenishment and supplier performance analysis.
- Marketing campaign performance, conversion and return-on-advertising-spend analysis where reliable attribution data is available.
- Employee, workload and project progress reporting, subject to role permissions and fair-use safeguards.
- Financial reports, cash-flow analysis, budget-versus-actual comparisons and accounting exports, aligned with the approved accounting model.
- Custom dashboards, filters, drill-downs, date comparisons, scheduled reports and controlled exports.
- AI-assisted summaries, trend explanations, anomaly detection, forecasts and actionable recommendations.
- Data freshness indicators, metric definitions, report ownership, source lineage and audit history.

**Governance and accuracy requirements:** Reports must distinguish actual, estimated and forecast figures; show reporting periods, time zones, currencies, filters and data freshness; and use consistent, documented metric definitions. Financial figures must reconcile to authorised accounting records. AI-generated findings are advisory, cite the underlying data or reports, communicate uncertainty and must not fabricate causes or guarantees. Material decisions—including pricing, staffing, supplier suspension, budgets, refunds and financial commitments—remain subject to authorised human approval. Access to personal, employee, financial and commercially sensitive data must follow least-privilege permissions and applicable retention rules. Analytics must not silently expose restricted records through dashboards, exports or AI summaries. Forecasts and anomaly alerts require validation before operational reliance.

## 7.100 AI-first business automation and human approval governance

**Decision: DB-104 — Option 4 approved (user marked highly recommended).**

**Business direction:** NollyJolly is intended to be AI-first. The target is for AI and automation to handle more than 90% of eligible routine website and business workflows, while staff and the owner retain review, editing, approval and accountable decision-making. This is an ambitious design target, not a guaranteed automation rate. Actual coverage will depend on reliability, legal requirements, provider capabilities, cost, risk and measured performance.

The platform will provide coordinated AI assistance and specialised capabilities across sales, marketing, finance, inventory, supplier operations, customer service, HR, projects, compliance, reporting and business strategy. Capabilities may include natural-language business queries, research, forecasting, anomaly detection, data analysis, knowledge retrieval, workflow orchestration, task preparation, drafts, summaries, alerts and recommendations.

**Human approval boundary:** Staff and/or the owner, according to configurable role permissions and approval limits, retain control of consequential business decisions. This includes product creation and publication, product/specification changes, price and discount changes, economic and financial approvals, supplier commitments, purchase orders, budgets, payments, refunds, privileged access, contracts, employment decisions, compliance/legal determinations and other material business commitments. AI may prepare proposals, validate information, show evidence and route approval requests, but must not bypass the authorised human approval step. Routine low-risk actions may be automated only when explicitly authorised by documented rules and within defined limits.

**AI automation governance requirements:**

- Use a central orchestration layer with specialised agents/tools, explicit scopes, least-privilege service identities and server-side permission checks.
- Treat AI output and external content as untrusted input; validate all data and enforce business rules on the server before any action.
- Separate read, draft, recommend, submit-for-review and execute permissions. Default new capabilities to read/draft until reviewed and authorised.
- Use human approval queues for designated actions, with clear summaries, supporting evidence, expected financial impact, risks, proposed changes and an immutable decision record.
- Require stronger verification for sensitive approvals and preserve maker-checker/two-person controls where the risk policy requires them.
- Record agent identity, model/tool version, inputs or references, proposed action, policy checks, approver, outcome and timestamps in audit history, while minimising sensitive prompt/data retention.
- Apply idempotency, transaction boundaries, rate limits, budget/cost limits, retries, rollback or compensating actions, and safe failure handling.
- Escalate low-confidence, conflicting, unusual, legally sensitive or high-impact cases to staff/owner; never invent facts or silently proceed when required data is missing.
- Provide a manual operational fallback if AI, integrations or automation are unavailable. Staff must be able to inspect and correct outcomes.
- Monitor accuracy, approval/rejection rates, error rates, latency, cost, customer impact and automation coverage. Expand autonomy only after measured testing and explicit policy approval.
- Respect customer consent, privacy, data minimisation, retention, access controls and applicable law. AI must not use restricted records through reports, search, messages or agent tools.

**Non-negotiable restriction:** AI must not independently transfer or disburse money, approve or execute refunds, change privileged access, sign contracts, make legal or tax determinations, terminate employees, commit significant spending, or alter protected prices/products outside an expressly approved and auditable human-controlled workflow.

The system must measure the actual percentage of eligible workflows completed automatically and report exceptions; it must not claim a 90% rate until production evidence supports that figure.

## 7.101 Central AI control, governance and monitoring centre

**Decision: DB-105 — Option 4 approved.**

NollyJolly will provide an owner-controlled AI control centre to manage and monitor the AI-first operating model. It will include:

- AI agent and capability registry, with purpose, owner, status, version and approved scope for each agent.
- Role- and task-specific permissions, tool access, data access boundaries and environment restrictions.
- Central approval queues showing proposed actions, evidence, expected impact, risk, requester/agent and authorised approvers.
- Live and historical task monitoring, including queued, running, awaiting approval, completed, failed, cancelled and escalated states.
- Model/provider configuration and approved model selection, with capability, region, data-handling, availability and cost review before changes.
- Usage, token/compute consumption, provider charges, per-agent and per-workflow budgets, alerts and hard spending limits where provider controls allow.
- Quality and performance evaluation: accuracy, task completion, human edit/rejection rates, false positives, latency, reliability and customer/business impact.
- Automation coverage reporting, including the measured proportion of eligible workflows completed without manual intervention and reasons for exceptions.
- Security and audit monitoring for agent identity, tool calls, data access, policy checks, approvals, execution results and configuration changes.
- Failure handling, retry controls, pause/disable/rollback options, incident escalation and manual fallback procedures.
- Agent testing and evaluation before release, version history, staged rollout, change approvals and rollback to a previously approved configuration.
- Owner-configurable AI policies, risk tiers, approval thresholds, permitted operating hours and prohibited actions.

**Governance requirements:** AI agents must use scoped identities and least-privilege access. The control centre itself must enforce server-side authorisation and MFA for privileged users. Agent logs and monitoring views must not expose secrets or bypass the permissions protecting customer, employee, financial or legal records. Model or provider changes require impact review, testing and authorised approval. Budgets and usage limits must fail safely; no agent may raise its own limits or grant itself permissions. The owner must be able to pause an agent or automation workflow and switch to a documented manual process. Audit records for approvals, policy changes and consequential agent actions must be protected from ordinary editing or deletion.

## 7.102 Multi-provider AI architecture and model selection

**Decision: DB-106 — Option 4 approved.**

**Business direction:** NollyJolly must not depend on a single AI company. The architecture will support multiple AI providers and future providers through a provider-neutral integration layer. The user's named providers are OpenAI/ChatGPT, xAI/Grok, Anthropic/Claude, Perplexity, DeepSeek and Google/Gemini, alongside suitable future AI services.

Provider and model selection will depend on the task and verified criteria, including:

- API availability, reliability, latency, throughput and regional availability.
- Total API cost, usage pricing, rate limits and predictable budget controls.
- Security posture, authentication, data handling, retention, training-use terms, encryption, access controls and incident history.
- Privacy, contractual terms, applicable law, data residency and whether sensitive business/customer information may be sent.
- Model quality for the specific task, language capability (including Nepali, English and Hindi), factuality, structured-output support and tool/function calling.
- Compatibility with required safety controls, auditability, version stability and service-level commitments.

The system will support task-based model routing, approved-model allowlists, provider health monitoring, cost/performance comparison, evaluation before activation, controlled model/version changes, provider switching and fallback when a provider is unavailable or fails quality/health checks. Fallback must use only a provider/model already approved for the data classification and task; it must not silently send restricted data to a less trusted service. Provider-specific adapters will isolate differences in APIs, capabilities and response formats.

**Governance and security requirements:** Maintain a provider/model registry with approval status, permitted tasks and data classifications, current terms/security review date, cost limits and fallback eligibility. Secrets remain server-side in managed secret storage and are never exposed to browsers, prompts, logs or source control. Minimise and redact personal, financial, employee and commercially sensitive data before external processing; use local or self-hosted models where appropriate and justified. Do not assume consumer subscriptions (such as ChatGPT, Claude or Gemini subscriptions) include API access; each provider's API account, billing, terms and capabilities must be verified separately. Do not claim that any provider is secure or suitable without a current assessment. The owner or authorised administrator approves provider onboarding, model changes and material policy changes. Human approval requirements from DB-104 remain in force regardless of which model is selected.

## 7.103 Hybrid external, local and self-hosted AI infrastructure

**Decision: DB-107 — Option 4 approved.**

NollyJolly will use a hybrid AI infrastructure that can combine approved external AI APIs with open-source models hosted on NollyJolly-controlled infrastructure and local inference where practical. The architecture must avoid unnecessary dependence on a single provider while keeping operating costs, security, performance and operational complexity under control.

The design will support:

- External model APIs for tasks where their capability, reliability and total cost justify their use.
- Self-hosted open-source models for suitable privacy-sensitive, repetitive or specialised workloads, subject to licence and security review.
- Local inference for development, testing or operational tasks where available hardware and performance make it practical.
- Task routing based on data classification, model capability, quality evaluation, latency, availability, cost and resource capacity.
- CPU/GPU resource monitoring, queue management, concurrency limits, scaling policies and workload prioritisation.
- Model registry, approved versions, licence tracking, evaluation datasets, deployment approvals, rollback and retirement.
- Cost comparison across API usage and self-hosted total cost of ownership, including compute, storage, bandwidth, maintenance, monitoring and staff time.
- Isolation of model-serving workloads from the production application and sensitive database systems, with controlled network access and scoped credentials.
- Monitoring for model quality drift, latency, failures, resource exhaustion and security issues.
- Human-reviewed testing before a model is authorised for production use.

**Practical deployment rule:** Self-hosting is not automatically cheaper, safer or more capable. The initial platform should use external APIs where they provide better value and run self-hosted models only for workloads that pass documented quality, security, licence, capacity and total-cost tests. Do not assume the initial VPS can efficiently run large models or GPU workloads; hardware suitability must be measured. GPU infrastructure may be a separate service or later phase and must be approved against budget and business value.

**Governance requirements:** Apply DB-104 human approval controls and DB-106 provider/model eligibility rules to every route. Sensitive data must not be sent to an external provider unless that provider and processing purpose are approved for the data classification. Self-hosted models still require access controls, patching, isolation, logging, backup of configuration, incident response and licence compliance. Routing and fallback must never silently downgrade privacy or security protections. Owner-authorised administrators control deployment, model activation, resource budgets and retirement.

## 7.104 Intelligent security, fraud prevention and investigation

**Decision: DB-108 — Option 4 approved.**

NollyJolly will provide a layered security and fraud-prevention capability using deterministic security controls, risk rules, anomaly detection and AI-assisted analysis. It will monitor relevant signals across customer accounts, authentication, orders, payments, refunds, COD, suppliers, staff actions, inventory and administrative activity.

Capabilities include:

- Login and session anomaly detection, account-takeover indicators, credential-stuffing and unusual access patterns.
- Order, payment, COD, refund, promotion and chargeback-abuse signals, with idempotent checks and provider verification.
- Supplier risk indicators, unusual bank/detail changes, suspicious invoices, purchase-order/receipt mismatches and unusual payment requests.
- Inventory and fulfilment anomalies, unusual adjustments, repeated write-offs, unexpected stock movements and suspicious returns.
- Staff and privileged-action monitoring, unusual access patterns, permission changes, bulk exports and attempts to bypass approval controls.
- Configurable risk rules and scoring, explainable alerts, correlation of related events and prioritised investigation queues.
- Case management with evidence references, restricted notes, assignment, escalation, resolution and audit history.
- Owner/security dashboards, alert routing, incident response playbooks and trend reports.
- Safe protective actions such as rate limiting, step-up authentication, temporary session revocation or transaction holds only where pre-approved, proportionate rules permit them.
- AI-assisted investigation summaries and recommendations that cite source events and communicate uncertainty.

**Human review and fairness requirements:** A risk score or AI alert is a signal, not proof of fraud or wrongdoing. Do not automatically accuse, permanently ban, terminate, blacklist or impose a material financial penalty on a customer, supplier or employee based solely on AI output. High-impact account restrictions, payment/refund decisions, supplier suspension and employment actions require authorised human review, a recorded rationale and an appropriate appeal or correction route. False positives must be monitored and rules regularly evaluated for accuracy and unfair impact.

**Security and privacy requirements:** Enforce least privilege, MFA for staff/owner, server-side authorisation, RLS, secure secrets, rate limits, signed and verified provider callbacks, tamper-resistant audit records, monitoring and tested incident recovery. Restrict access to investigation evidence and sensitive employee/customer data. Minimise collected signals, define lawful purposes and retention, and review monitoring against Nepalese privacy, consumer, employment and financial requirements. AI tools must not gain broader access than the investigator's authorised role, and external model routing must follow DB-106/DB-107 data-classification controls. Automated containment must be reversible where practical, logged and designed to avoid blocking legitimate customer activity unnecessarily.

## 7.105 Advanced backup, disaster recovery and business continuity

**Decision: DB-109 — Option 4 approved.**

NollyJolly will have an advanced backup and disaster-recovery capability covering the database, uploaded files, application configuration, deployment artefacts and essential operational documentation.

Requirements include:

- Encrypted, access-controlled backups stored independently from the primary production environment and its credentials.
- Database backups with point-in-time recovery where the selected managed database plan and configuration support it.
- Independent backup of object storage, essential application configuration, infrastructure definitions, migration history and recovery documentation.
- Defined backup schedules, retention periods, integrity checks, backup status monitoring and failure alerts.
- Protection against accidental deletion, compromised credentials and ransomware through isolated or immutable backup copies where practical.
- Regular restore exercises in an isolated environment, with recorded results and remediation of failures.
- Documented recovery runbooks for database corruption, application/VPS failure, storage loss, provider outage, credential compromise, accidental deletion and cyber incidents.
- Recovery sequencing and dependencies for DNS/CDN, application hosting, authentication, database, media storage, payment integrations and communications.
- Owner-controlled recovery approvals, emergency contacts, role assignments and secure break-glass procedures.
- Business continuity procedures for manual order handling, customer communication and essential operations during outages.
- Monitoring of actual recovery performance against approved recovery point objective (RPO) and recovery time objective (RTO).

**Recovery and verification requirements:** RPO/RTO values must be selected only after checking provider capabilities, plan limits, backup frequency, restore duration, data volume and cost. The previously discussed one-hour RPO and eight-hour RTO are planning targets, not guarantees. Point-in-time recovery must not be assumed to include object storage or external integrations. Database and file backups must be coordinated sufficiently to restore consistent references and media. Backups are not considered reliable until a restore test has succeeded. Recovery tests must not overwrite production data or expose live customer information in development/testing.

**Security and operational governance:** Backup credentials and encryption keys must be separated from ordinary application credentials and protected by least privilege and MFA. Backup deletion and retention changes require restricted authorisation and audit logging. Keep at least one recovery copy outside the primary failure domain and periodically test access to it. Document provider-specific limitations, data residency, cross-region costs and legal retention requirements before production launch. The owner must receive clear alerts for missed backups, integrity failures and overdue restore tests.

## 7.106 Multi-currency and international business capability

**Decision: DB-110 — Option 4 approved.**

NollyJolly's data model and workflows will support future international operations while Nepal remains the initial launch market. International capability will be activated progressively, only after the relevant legal, tax, banking, payment, logistics and operational requirements have been verified for each country.

Requirements include:

- NPR as the initial customer-facing and primary operating currency for Nepal.
- Multi-currency product costs, supplier quotations, purchase orders, invoices, expenses, settlements and financial reporting, including NPR, INR and USD initially, with extensible currency support.
- Exact monetary values and explicit ISO currency codes; no floating-point arithmetic for financial calculations.
- Versioned exchange-rate records with source, effective timestamp, retrieval timestamp, rate type and approval/audit history.
- Separate handling of transaction-date exchange rates, settlement rates and accounting-period rates; preserve the original foreign-currency amount and the NPR accounting value used at posting.
- Owner-approved exchange-rate sources, rate freshness limits, manual override controls and clear display of estimated versus final conversion amounts.
- Multi-currency customer pricing and regional price lists when an approved market is activated; customer checkout must clearly disclose the charged currency and any conversion implications.
- Supplier foreign-currency obligations, payment tracking, bank/provider reconciliation, realised and unrealised foreign-exchange gain/loss handling, fees and supporting documents.
- International shipping and order fulfilment workflows, shipment-level customs/export/import documentation, origin and classification evidence, freight, insurance, duties, brokerage, taxes and landed-cost allocation.
- Country-specific tax, consumer protection, privacy, product safety, labelling, import/export, sanctions and record-retention configuration, subject to qualified local professional review.
- Multi-country warehouse and stock-location support, with country, legal entity/branch and ownership context where required; transfers must preserve traceability and customs records.
- Localised languages, addresses, phone formats, time zones, calendars, measurement units, delivery rules and customer communications.
- Country and region activation controls, permitted product/currency/payment/shipping combinations, operational readiness checks and auditable rollout/rollback.
- Consolidated reporting with transparent currency conversion assumptions, reporting currency, rate date and reconciliation to underlying ledgers.

**Financial and accounting safeguards:** Never overwrite original transaction currency or silently recalculate posted historical entries using today's exchange rate. Preserve the rate and accounting basis used at the time of posting. Corrections must use authorised adjustment or reversal entries with audit history. Distinguish quote rates, customer display estimates, payment-provider settlement rates, bank rates and accounting rates. Taxes, duties, customs classifications and statutory reporting must be configured only after professional validation in the relevant jurisdiction.

**Rollout boundary:** Nepal is the only assumed initial operating country. International sales, foreign-currency collection, foreign supplier payments, cross-border data transfers, additional legal entities and overseas warehouses remain disabled until the owner approves a country-specific readiness assessment covering legal authority, registrations, banking/payment access, logistics, tax/accounting, customer support, data protection, product compliance, costs and operational controls. The system must not imply that technical capability alone grants legal permission to trade internationally.

## 7.107 Legal and regulatory document management

**Decision: DB-111 — Option 4 approved.**

NollyJolly will include a dedicated legal and regulatory management centre, separate from the general business document library. It will organise the obligations, official records, approvals and evidence needed to operate lawfully in Nepal and, later, in any separately approved country.

Requirements include:

- A jurisdiction-specific register of applicable laws, regulations, directives, licence conditions, permits and official obligations, with source authority, effective dates, applicability rationale and responsible owner.
- Secure records for business registrations, licences, permits, tax registrations, import/export approvals, product certificates, insurance and other regulatory documents as applicable.
- Renewal, filing, inspection, reporting and payment deadlines with configurable reminders, escalation, accountable staff and owner dashboards.
- Versioned legal documents and regulatory notices, preserving the original source, publication/effective dates, retrieval date and superseded versions.
- Compliance evidence registers linking each obligation to policies, procedures, filings, receipts, inspection reports, approvals, professional advice and corrective actions.
- Legal review workflows recording questions, advice received, reviewer qualifications/organisation, scope, date, assumptions, decisions and follow-up actions.
- AI-assisted monitoring, source discovery, change summaries, impact assessments and draft checklists, with citations and confidence/uncertainty indicators. AI output is informational and must be reviewed by the owner and, where appropriate, a qualified Nepal legal, tax, customs or other professional.
- No AI agent or automated rule may make a final legal interpretation, certify compliance, submit a regulated filing, sign a legal document, or change legal obligations without an authorised human approval.
- Restricted access for confidential legal advice, investigations, employee matters and commercially sensitive records; immutable or append-only access and decision history where appropriate.
- Retention schedules, legal holds, secure sharing, export and authorised disposal aligned with verified legal requirements.
- Country activation gates: no new jurisdiction may be enabled for sales or fulfilment until its registrations, tax, consumer, product, import/export, privacy, payments, logistics and support obligations have been assessed and approved.
- Clear status distinctions between verified obligations, pending professional review, expired documents, unresolved issues and AI-suggested changes. A reminder or uploaded document alone does not prove compliance.

The initial implementation must prioritise Nepal business registration, tax/accounting, consumer/e-commerce, employment, import/customs, product safety and privacy obligations relevant to the approved business model. The exact obligation register, source-monitoring approach, retention periods, responsible roles and filing integrations remain subject to qualified local professional review and ongoing verification.


## 7.107 Legal and regulatory document management

**Decision: DB-111 — Option 4 approved.**

NollyJolly will include a dedicated legal and regulatory document management capability, integrated with but distinct from the general business document library and the compliance management register.

Requirements include:

- A controlled register of legal and regulatory documents, official notices, licences, registrations, permits, filings, certificates, approvals and related evidence.
- Jurisdiction- and business-activity-specific document categories, responsible owners, issuing authorities, reference numbers, issue dates, effective dates, expiry dates and renewal requirements.
- Secure document storage with access restrictions, encryption, version history, source/provenance records, integrity checks and access audit history.
- Compliance calendars, filing and renewal deadlines, reminders, escalation rules and accountable staff assignments.
- Links between documents, legal obligations, compliance controls, suppliers, products, locations, contracts, tax records and relevant business activities.
- Tracking of submissions, acknowledgements, correspondence, inspection findings, corrective actions and professional reviews.
- A record of legal advice/review, reviewer qualifications or firm details where appropriate, review date, scope, jurisdiction, assumptions and outstanding questions.
- AI-assisted discovery, summarisation, comparison and change-impact suggestions using traceable source references and effective dates; AI outputs must be labelled as informational drafts and reviewed by a qualified professional where legal interpretation is material.
- No autonomous legal conclusions, compliance certifications, filings, licence applications, legal notices, contract acceptance or regulatory representations by AI.
- Owner dashboards for upcoming deadlines, missing/expired documents, unresolved findings, overdue actions and jurisdiction-specific readiness.
- Retention schedules, legal holds, controlled disposal and exportable audit evidence, subject to applicable law and professional advice.

For Nepal launch, the system must prioritise the laws, licences, registrations and filings relevant to the actual business model and operating locations. International legal registers remain inactive until the relevant country is approved for operation. Legal sources, applicability, effective dates and interpretations must be verified with qualified Nepal professionals and, for future markets, qualified professionals in those jurisdictions. A stored document or AI-generated summary is not proof of legal compliance.

## 7.108 PostgreSQL schema organisation and module boundaries

**Decision: DB-112 — Option 4 approved.**

NollyJolly will use one PostgreSQL database per environment, organised through domain-specific schemas and a controlled API-facing layer. This preserves the approved modular-monolith architecture while separating business domains and limiting exposure.

Requirements include:

- Define domain schemas around cohesive business capabilities, such as identity/access, catalogue, inventory, orders/fulfilment, payments/refunds, finance/accounting, suppliers/procurement, customer support, workforce, compliance/documents, notifications and AI governance. Final schema names and boundaries will be documented in the detailed domain model.
- Keep internal implementation tables, sensitive records, audit/security data, integration credentials and privileged workflow state in non-exposed schemas wherever possible.
- Expose only deliberately selected tables, views or RPC functions through the Supabase API-facing schema layer. Do not expose every domain schema by default.
- Apply least-privilege database grants independently of RLS. Enable and test RLS on every API-exposed table; do not treat schema separation or hidden API exposure as a substitute for authorization.
- Keep privileged server-only operations behind trusted server code and narrowly scoped database functions where justified. Never expose service-role credentials or other secrets to clients.
- Define explicit ownership of each table and authoritative write paths. Cross-domain relationships must use documented foreign keys or controlled interfaces; avoid circular dependencies and duplicated sources of truth.
- Document permitted cross-schema reads/writes, transaction boundaries, event/outbox patterns and dependency direction. Keep critical consistency operations transactional where possible.
- Treat views, materialized views, functions, triggers and RPCs as security-sensitive objects; review invoker/definer behaviour, grants and RLS interaction before use.
- Maintain schema migration ordering, dependency checks, naming conventions, indexes, constraints, rollback/forward-fix plans and automated tests in version control.
- Use separate non-production and production Supabase projects as already approved. Each environment receives the same reviewed schema structure through controlled migrations, with no production customer data copied into development or staging.
- Validate the final schema boundaries against Supabase platform constraints, generated API behaviour, Auth integration, backup/restore procedures and operational complexity before implementation.

The final schema catalogue, exposed-schema configuration, grants, RLS policies, ownership map and cross-domain dependency diagram remain deliverables of Phase 3. This decision approves the organisational approach, not the creation of database objects or production configuration changes.

## 7.109 Record identity and business reference strategy

**Decision: DB-113 — Option 4 approved.**

NollyJolly will use stable internal UUID identifiers for database records, with separate human-readable business references where people need to recognise, communicate or reconcile a record.

Requirements include:

- Use UUID primary keys for major business entities and records, including customers, products, variants, suppliers, purchase orders, orders, shipments, payments, refunds, invoices, accounting entries, support cases, employees, documents and audit events, unless a documented technical reason justifies another internal key.
- Internal primary keys are immutable and are not intended to be customer-facing identifiers.
- Generate separate human-readable reference numbers for relevant workflows, such as orders, invoices, purchase orders, shipments, returns, support cases and accounting documents.
- Business references must be unique within their defined issuing scope, generated safely under concurrency, and protected by database uniqueness constraints. Do not rely on a read-then-increment application routine that can race.
- Define reference prefixes, issuing entity/location scope, financial-year or calendar-year rules, sequence allocation, reset rules (if any), voided numbers and correction handling in the relevant domain specifications.
- Never reuse an issued business reference, including one belonging to a cancelled or voided record, where numbering rules require traceability.
- Public lookup references must not act as authentication or authorisation secrets. Use separate high-entropy, purpose-limited tokens for guest order access, verification links and other sensitive public actions, with expiry/revocation and rate limiting.
- Avoid exposing sequential internal IDs or sensitive UUIDs unnecessarily in URLs, logs, messages and external integrations. Public APIs should return only the identifiers needed for the workflow.
- Preserve external provider identifiers separately with provider and environment context, uniqueness constraints scoped to the provider/account where appropriate, and idempotency controls.
- Maintain foreign-key integrity, immutable identity and audit history. Corrections change business state through authorised transitions; they do not replace record identity.
- Document identifier formats and migration/retention rules before implementation. Reference generation must be tested for concurrency, retries, imports, multi-location issuance and future multi-country operation.

The final per-entity identifier catalogue, reference formats and numbering scopes remain to be specified in the detailed schema and workflow designs. This decision approves the identity strategy, not any live database changes.

## 7.110 Date, time and time-zone management

**Decision: DB-114 — Option 4 approved.**

NollyJolly will use a consistent global time strategy: store event timestamps as UTC instants, retain the relevant IANA time-zone identifier for local interpretation, and display dates and times according to the customer's, employee's or business location's approved context.

Requirements include:

- Store event timestamps using PostgreSQL `timestamptz` semantics and generate authoritative timestamps server-side. Do not store local wall-clock timestamps as though they were UTC.
- Use IANA time-zone identifiers (for example, `Asia/Kathmandu`) rather than fixed UTC offsets. Nepal's initial operating time zone is `Asia/Kathmandu`; other locations use their verified IANA zone.
- Keep date-only business concepts (such as a birthday, statutory holiday, accounting date or all-day leave date) in date fields rather than converting them into midnight UTC timestamps.
- Store local scheduled times and the applicable time-zone identifier when a recurring task, shift, delivery window or business opening schedule is defined in local civil time.
- Resolve daylight-saving transitions explicitly for future jurisdictions: define behaviour for nonexistent or repeated local times and retain the intended local schedule and zone.
- Distinguish event occurrence time, record creation/update time, provider-reported time and business-effective date where they have different meanings.
- Preserve source timestamps and provider time-zone/offset metadata where needed for audit, courier tracking, payment settlement, imports and dispute investigations.
- Use UTC for internal event ordering, integrations, logs, audit trails, queues and cross-location comparisons; render local time for user-facing experiences.
- Define business calendars, public holidays, working days, cut-off times, accounting periods and payroll rules by jurisdiction/location, with versioned policy and effective dates.
- Schedule recurring jobs using an explicit time zone and documented daylight-saving behaviour. Ensure retries and duplicate deliveries are safe and idempotent.
- Keep system clocks synchronised, validate provider timestamps, monitor clock drift and avoid relying on client-device time for authoritative financial, security or audit events.
- Test boundaries around midnight, month/year changes, Nepal's UTC+5:45 offset, daylight-saving transitions in future markets, leap days and cross-zone reporting.

The detailed schema will distinguish timestamp, date, local schedule and time-zone fields by business meaning. This decision approves the strategy, not live configuration or code changes.

## 7.111 Multilingual content and translation management

**Decision: DB-115 — Option 4 approved.**

NollyJolly will use a structured multilingual content model for customer-facing and operational content. Initial website languages are Nepali, English and Hindi, with the ability to add further languages and regional variants without redesigning core business tables.

Requirements include:

- Maintain a central supported-language and locale registry, including language code, locale/region where applicable, display name, directionality and activation status.
- Store language-specific content in structured translation records linked to the canonical product, category, brand, attribute, policy, page, notification template or other translatable entity.
- Keep stable canonical identifiers and non-translatable business data separate from translated text. Do not duplicate stock, prices, SKU identity, order state or other operational facts merely to support another language.
- Support locale-aware formatting of dates, numbers, currencies, addresses and measurements independently from translation text.
- Support a controlled default/fallback language chain. Missing translations must be clearly identifiable; fallback content must not silently misrepresent legally required disclosures or product specifications.
- Provide translation states such as draft, machine-translated, in review, approved, published, rejected and needs update, with authorised transitions and audit history.
- AI may draft translations and suggest terminology, but must not publish regulated, legal, safety, warranty, tax, return/refund or material product-claim content without required human review and approval.
- Preserve source language, source content/version, translation version, author or AI provider/model metadata where relevant, reviewer, approval time and publication history.
- When canonical source content changes, flag dependent translations for review based on change significance. Do not silently overwrite approved translations.
- Support SEO localisation, including locale-specific page titles, descriptions, slugs where appropriate, canonical/hreflang strategy and search indexing controls.
- Keep customer-selected language preferences and consent separate from inferred browser language. Browser language may suggest a default but must not prevent manual selection; remember preferences only through an appropriate privacy-respecting mechanism.
- Support multilingual customer support, notification templates, transactional messages and internal admin labels while preserving the authoritative original record and translation provenance.
- Define language coverage and translation quality checks for critical customer journeys, including product details, size charts, checkout, payment, delivery, returns, warranty, privacy and legal notices.
- Ensure translated versions retain the same legal meaning and effective version as the approved source; qualified professional review is required where jurisdictional legal interpretation is material.

The detailed schema will specify which entities use translation tables, which fields are locale-specific, and the publication/fallback rules. This decision approves the multilingual architecture, not the publication of unreviewed translations.

## 7.112 Product media and digital asset management

**Decision: DB-116 — Option 4 approved.**

NollyJolly will use Cloudflare R2 as the approved object-storage direction for product images, videos and other media, while PostgreSQL stores structured metadata, ownership, relationships and processing status. Large binary media files will not be stored directly in relational database rows.

Requirements include:

- Store original uploads and approved derivatives in controlled R2 buckets with environment separation and least-privilege access.
- Keep media metadata in PostgreSQL, including stable asset identity, object key, media type, MIME type, byte size, checksum, dimensions/duration, upload source, owner, processing status, created/updated timestamps, licence/rights information where applicable and retention state.
- Link assets to products, variants, categories, brands, reviews, support cases and other authorised records through explicit relationship tables and roles (for example, primary image, gallery image, size-chart image, video or evidence attachment).
- Support ordered galleries, alt text, captions, language-specific metadata, product-level media approval and publication status.
- Validate file signatures and actual content, not only file extensions or client-supplied MIME types. Enforce configurable file-size, dimension, duration and format limits.
- Reject unsafe or unsupported formats and run malware scanning or equivalent content-safety checks before files become available to public users. Quarantine suspicious uploads for restricted review.
- Use secure upload flows with short-lived, purpose-bound upload authorisation; verify ownership and permissions server-side; prevent arbitrary object-key writes, path confusion and unauthorised overwrites.
- Process images into appropriate responsive derivatives and modern formats where supported, including thumbnails, listing images and detail images. Preserve originals according to the approved retention policy.
- Generate video previews/posters and transcode only where technically and economically justified; define duration, size and playback limits. Do not assume every device/browser supports every codec.
- Use Cloudflare CDN delivery with cache policies and versioned object keys so changed media does not leave stale customer-facing content.
- Support media replacement/version history, safe rollback, duplicate detection by checksum where appropriate, and explicit deletion workflows that check references, legal holds, order evidence and retention requirements before removal.
- Apply stricter access controls to private material such as customer-uploaded return evidence, warranty documents, identity documents and internal files. Use private buckets and short-lived signed access where appropriate; never make private evidence publicly addressable.
- Maintain audit history for upload, review, approval, publication, replacement, access to sensitive evidence and deletion requests.
- Back up critical originals, metadata and object manifests independently of the primary application host. Test object restoration and verify checksums; define recovery priorities for public catalogue media versus legally or operationally important evidence.
- Monitor storage, egress, transformation, scanning and CDN costs; apply quotas, rate limits and abuse protection to uploads.
- Require rights/permission checks for supplier, manufacturer, customer and staff media. AI image generation or editing must not create unsupported product attributes or misrepresent the actual item; generated/edited media must be labelled and reviewed under owner-approved rules.

The detailed design will define bucket names, object-key conventions, file limits, derivative profiles, processing jobs, retention classes, public/private delivery rules, scanning providers and restore procedures. Provider capabilities and pricing must be verified before implementation. This decision approves the media architecture, not live bucket creation or configuration.

### 7.113 Customer and business data lifecycle, privacy requests and deletion

**Decision DB-117: Option 4 — Advanced data lifecycle management.**

NollyJolly will implement a controlled data lifecycle covering customer privacy requests, business-record retention, legal holds, secure deletion, anonymisation and pseudonymisation.

Requirements:

- Provide a documented intake and tracking workflow for customer requests to access, correct or delete eligible personal data, with identity verification proportionate to the request and risk.
- Define configurable retention schedules by record category, jurisdiction, purpose and legal/business requirement. Retention periods must be reviewed and approved by the owner with qualified Nepal legal/accounting advice where applicable.
- Support legal holds and investigation holds that suspend scheduled deletion for specifically scoped records, with reason, authority, start date, review date and release history.
- Before deletion, evaluate dependent records and business consequences, including orders, invoices, payments, refunds, warranties, returns, disputes, supplier records, accounting entries, audit events and backups.
- Where personal data can lawfully be removed, use secure deletion. Where a business record must be retained, minimise its personal data and use anonymisation or pseudonymisation where appropriate without destroying required evidential or accounting integrity.
- Keep immutable financial, tax, invoice, payment, dispute and audit evidence for the period legally required; account deletion must not silently erase or rewrite such records.
- Define how deletion requests propagate to derived data, search indexes, media objects, exports, integrations and AI-related stores where applicable. External providers must be assessed for deletion capability and contractual commitments.
- Backups are subject to documented expiry and rotation. A deletion request may remain in a restricted deletion queue until backup copies expire; restoration procedures must reapply eligible deletion instructions before restored data is made available.
- Require authorised review/approval for high-impact, legally complex or disputed requests. Record request, verification, decision, scope, legal/retention basis, execution result, exceptions and completion evidence.
- Provide deletion verification and exception reporting. Do not promise immediate removal from immutable backups or third-party systems where technically or legally unavailable; explain the verified process and applicable limits to the requester.
- Enforce least-privilege access, encryption, audit logging and separation of duties. AI may classify requests and prepare recommendations, but must not independently decide legal entitlement, override a hold, or erase protected records.
- Test account closure, partial erasure, retained-record access restrictions, legal holds, backup expiry, restoration and deletion propagation.

**Design boundary:** Exact retention periods, lawful bases, response deadlines, exceptions, anonymisation standards and cross-border processor obligations require current Nepal legal/accounting review and provider-contract verification before launch. This decision does not authorise deletion of production data or establish final legal retention periods.

### 7.114 Tamper-resistant audit history and integrity controls

**Decision DB-118: Option 4 — Advanced tamper-resistant audit system.**
| DB-119 | Central configuration management and controlled changes | Option 4 | Approved |
| DB-120 | Bulk data import and export | Option 4 | Approved |
| DB-121 | Database performance, scalability and growth management | Option 4 | Approved |
| DB-122 | Database migration governance and controlled schema changes | Option 4 | Approved |
| DB-123 | Database security, integrity and business-workflow testing | Option 4 | Approved |
| DB-124 | Database availability, outage handling and resilience | Option 4 | Approved |
| DB-125 | External integration identity and access security | Option 4 | Approved |
| DB-126 | Adaptive rate limits and resource-consumption controls | Option 4 | Approved |
| DB-127 | Data classification, sensitivity and protection | Option 4 | Approved |
| DB-128 | Master data governance and cross-module record relationships | Option 4 | Approved |
| DB-129 | Unified intelligent, multilingual, permission-aware search across authorised business modules, with typo tolerance, relevance ranking, filters, contextual suggestions, AI-assisted natural-language queries and privacy-conscious analytics | Option 4 | Approved; indexing, language analysis, ranking, query controls and search-provider choices remain to be specified and tested |
| DB-130 | Unified real-time event and background-job system with durable priority queues, retries, idempotency, failure recovery, monitoring, audit history and permission-aware AI-assisted operational alerts | Option 4 | Approved; event catalogue, queue design, delivery guarantees, retention, realtime channels and provider limits remain to be specified and tested |
| DB-131 | Comprehensive transaction and concurrency management using atomic operations, appropriate isolation, targeted locking, safe conflict/deadlock retries, idempotency and concurrency testing across critical workflows | Option 4 | Approved; workflow-specific isolation, lock patterns, retry limits, idempotency lifecycle and performance thresholds remain to be specified and tested |
| DB-132 | Central data-integrity management with continuous validation, duplicate/inconsistency detection, reconciliation, severity-based alerts, investigation and correction workflows, audit history and AI-assisted recommendations | Option 4 | Approved; validation rules, matching thresholds, reconciliation schedules, severity levels and permitted automated corrections remain to be specified and tested |
| DB-133 | Advanced historical data lifecycle and archiving with searchable archives, complete record timelines, controlled restoration, preserved identities/relationships, legal holds, secure deletion controls and backup integration | Option 4 | Approved with explicit requirement that archived records remain traceable on a timeline and recoverable when authorised; retention, archive tiers, restore permissions and recovery objectives remain to be specified and tested |
| DB-134 | Full database schema-change governance with version-controlled migrations, automated tests, dependency/security checks, staging validation, explicit production approval, backup/recovery planning, rollback or forward-fix, migration history and post-deployment verification | Option 4 | Approved; tooling, CI gates, approver roles, backup prerequisites and change-specific recovery procedures remain to be specified and tested |
| DB-135 | Zero-trust database and privileged technical access with individual identities, least privilege, MFA, environment separation, time-limited elevation, audited administration, emergency access and regular reviews | Option 4 | Approved; identity configuration, role/grant design, elevation workflow, review cadence and emergency-access procedures remain to be specified and tested |
| DB-136 | Comprehensive data protection: encryption at rest and in transit, field-level protection where justified, secure key management and rotation, masking, controlled exports, access monitoring, privacy-aware AI processing and tested recovery | Selected — Option 4; exact sensitive fields, key-management capabilities, provider controls, retention and verification tests remain to be specified and validated |
| DB-137 | Privacy-controlled analytics: aggregated/de-identified data by default; restricted individual-level analysis for legitimate authorised purposes; permissions, audit logs, retention limits and AI privacy safeguards | Selected — Option 4; datasets, de-identification thresholds, role matrix, retention, export controls and AI provider safeguards remain to be specified and validated |
| DB-138 | Comprehensive consent and privacy preferences: purpose-specific records, channel preferences, cookie controls, consent evidence and history, withdrawal, privacy requests, retention and AI-assisted compliance monitoring under human oversight | Selected — Option 4; legal bases, consent purposes, notice versions, defaults, provider synchronisation and retention remain to be specified and legally/provider-validated |
| DB-139 | Comprehensive customer data-rights management: verified access/correction/deletion requests, anonymisation where appropriate, legal holds and retention checks, approval controls, processor propagation, backup-expiry handling, audit history and customer status updates | Selected — Option 4; request deadlines, identity verification, legal retention matrix, processor inventory, backup suppression and approval rules remain to be specified and legally/provider-validated |
| DB-140 | Comprehensive category-specific data retention: documented purposes and schedules, event-based triggers, expiry reviews, legal/operational holds, authorised deletion or anonymisation, restricted retention exceptions, archive/backup lifecycle controls, restore-time deletion suppression, audit history and owner alerts | Selected — Option 4; exact periods, legal bases, jurisdictional exceptions, provider capabilities and approval thresholds remain to be specified and professionally validated |
| DB-141 | Advanced customer-data access governance: granular least-privilege permissions, role and resource scopes, sensitive-field protections, temporary approved access, periodic reviews, emergency revocation, protected audit trails and AI-assisted risk alerts under human oversight | Selected — Option 4; permission catalogue, data scopes, approval thresholds, review frequency and Nepal legal validation remain pending |
| DB-142 | Comprehensive customer/business data export governance: purpose-based permissions, sensitive-data approvals, field minimisation and masking, volume/rate limits, private expiring and revocable links, appropriate watermarking, short-lived export retention, complete audit history and anomaly alerts | Selected — Option 4; export catalogue, approval thresholds, retention, provider capabilities and incident duties remain to be specified and professionally validated |
| DB-143 | Advanced incident response, evidence preservation and data-exfiltration prevention (Option 4 plus explicit prohibition on unauthorised data export/transfer) | Selected; detailed controls and legal validation pending |
| DB-144 | Comprehensive cross-border data transfer governance, approved destinations/providers, data minimisation, safeguards, transfer logs and legal review | Selected; provider, destination and legal controls pending detailed design |
| DB-145 | Comprehensive cybersecurity vulnerability management with severity deadlines, asset inventory, risk acceptance, disclosure, scanning/SBOM/secrets, WAF/TLS, backups, safe deployment, vendor/staff controls and monthly owner metrics | Selected with detailed owner requirements; tooling, legal and operational details pending design/validation |
| DB-146 | Advanced granular access governance with custom roles, module/action/resource scopes, temporary access, approvals, separation of duties, expiry, reviews and audit | Selected; detailed permission catalogue, scopes, RLS and approval rules pending design and tests |
| DB-147 | Comprehensive database resilience, independent backups, PITR where supported, corruption detection, integrity reconciliation, isolated restore and disaster-recovery exercises | Selected; provider capabilities, recovery objectives and operational procedures pending verification and detailed design |
| DB-148 | Complete database schema evolution governance, consolidated with DB-122 and DB-134 into one controlled migration lifecycle | Selected; confirms existing migration-governance requirements without creating duplicate processes |
| DB-149 | Comprehensive database observability and owner alerting with severity routing, deduplication, escalation, security/business signals, baselines, capacity forecasts, protected logs, AI-assisted explanations and runbooks | Selected with detailed owner requirements; telemetry/provider capabilities, thresholds and operations pending verification and design |

NollyJolly will maintain a detailed, protected audit trail for important business, security, financial, administrative and AI-initiated actions.

Requirements:

- Record the actor (individual user, service identity or AI agent), action, affected entity/record, timestamp, outcome, reason or approval reference where applicable, and relevant request/source context.
- For changes where meaningful and safe, retain before-and-after values or a structured change summary. Exclude passwords, authentication secrets, payment-card data and other prohibited sensitive values; redact or minimise personal data.
- Record approval requests, approver identity, decision, delegated authority, timestamps and execution result. Distinguish an AI recommendation/draft from a human approval and from the actual executed action.
- Use append-only audit-event interfaces for application roles. Ordinary users, staff and AI agents must not be able to edit or delete audit history through the application.
- Protect integrity using cryptographic chaining or equivalent verifiable controls, with keys and verification processes separated from ordinary application write access. Periodically verify integrity and alert on gaps or failed checks.
- Export or replicate critical audit records to separately protected storage/account boundaries, with encryption, access controls, retention schedules and restore/verification tests.
- Provide owner-facing search, filters, timelines and reports without exposing raw database internals. Restrict detailed audit access by role and log access to sensitive audit records.
- Detect and alert on suspicious patterns such as privilege changes, unusual exports, repeated failed approvals, disabled logging, unexpected service identities or integrity failures.
- Ensure logging failure does not silently permit high-risk operations: define fail-closed behaviour for critical actions and a safe, observable fallback for low-risk actions.
- Include automated tests for append-only permissions, completeness of critical events, redaction, integrity verification, backup recovery and alerting.

**Design boundary:** Exact event catalogue, retention periods, cryptographic construction/key management, external storage provider and alert thresholds remain to be specified and tested. Audit logs must not become a secondary store of unnecessary sensitive data. Tamper resistance does not make logs absolutely immutable against every infrastructure-level administrator; independent copies and integrity verification provide additional detection and recovery.

### 7.115 Central configuration management and controlled changes

**Decision DB-119 — Option 4 approved.**

NollyJolly will use a central configuration-management capability for business and technical settings, including delivery charges, order limits, tax rules, notification templates, AI permissions, security thresholds and operational policies.

Requirements:
- Maintain environment-separated configuration for development, staging and production; production secrets and credentials must never be copied into non-production environments.
- Provide typed, validated settings with documented defaults, allowed ranges, dependencies and safe failure behaviour.
- Apply role-based access and server-side authorization. Editing a setting does not automatically grant permission to approve or activate it.
- Maintain version history, actor/source attribution, reason for change, approval evidence and effective timestamps.
- Require approval for critical settings, with stronger verification for security, financial, tax, AI-permission and access-control changes.
- Support scheduled activation where safe, pre-activation validation and impact checks, and controlled rollback to a previously approved version.
- Keep secrets in an appropriate secret-management facility, not ordinary configuration records or client-visible settings.
- Allow AI agents to inspect permitted settings and prepare recommendations or draft changes, but not raise their own permissions, disable safeguards or bypass human approval.
- Record configuration reads or changes where security and privacy risk warrants it; protect audit history against unauthorised alteration.
- Test configuration validation, authorization, environment isolation, activation, rollback and failure handling.

Implementation details—including the settings schema, critical-setting classification, approval thresholds, secret storage and deployment integration—remain to be specified and tested. No live configuration is changed by this design decision.

### 7.116 Bulk data import and export

**Decision DB-120 — Option 4 approved.**

NollyJolly will provide a controlled bulk data management capability for product catalogues, variants, inventory, suppliers, orders and approved business reports.

Requirements:
- Support CSV and Excel import/export, with additional formats only where justified and safely supported.
- Provide reusable, versioned templates and explicit field mapping; validate column names, data types, required fields, relationships and permitted values.
- Show a preview and validation summary before any import is committed.
- Detect likely duplicates and conflicts; provide row-level errors and downloadable correction reports.
- Process large files in background jobs with progress, safe retry and clear completion/failure status.
- Use staged validation and atomic or safely chunked commits so a failed import cannot leave uncontrolled partial changes.
- Require explicit approval for sensitive bulk updates, including prices, stock adjustments, financial records, permissions and customer-data changes.
- Enforce role-based access, server-side authorization, data minimisation and export restrictions; sensitive personal data must not be included by default.
- Record who uploaded, reviewed, approved, exported or applied each operation, including file/template version, outcome and affected record counts.
- Provide safe recovery through validated compensating actions or restoration procedures; never silently overwrite immutable order snapshots, financial history or append-only inventory movements.
- Protect files with size/type limits, malware scanning, private temporary storage, controlled download links and defined retention/deletion.
- Test malformed files, duplicate submissions, concurrency, authorization, privacy leakage, large-file handling and interrupted jobs.

Implementation details—including supported file limits, exact templates, chunking strategy, retention periods and recovery procedures—remain to be specified and tested. No live business data is imported or exported by this design decision.

### 7.117 Database performance, scalability and growth management

**Decision DB-121 — Option 4 approved.**

NollyJolly will use a measured, staged database performance and scalability strategy. The initial design should remain simple and cost-conscious, with more advanced measures introduced only when workload evidence justifies them.

Requirements:
- Establish baseline performance targets and monitor query latency, throughput, errors, connection use, CPU, memory, storage growth and database resource limits.
- Design appropriate indexes for actual access patterns; review index usefulness and write overhead rather than indexing every column.
- Use query plans and representative workload tests to identify slow or expensive queries; alert on regressions and investigate before adding infrastructure.
- Use supported connection pooling and sensible workload limits to protect the database from connection spikes.
- Introduce caching only for suitable data, with explicit freshness, invalidation and authorization rules; never let stale cache bypass stock, price, payment or permission checks.
- Monitor table, index, media-metadata and audit-log growth; apply retention and archival policies only where legally and operationally appropriate.
- Use load and stress tests for launch-critical journeys and expected growth; maintain capacity forecasts and scale based on measured demand.
- Consider partitioning or other advanced database structures only when measured table size, query patterns and maintenance needs justify the complexity.
- Restrict AI-generated queries and analytics through approved server-side query paths, row/column permissions, query timeouts, result limits, resource budgets and auditability; AI must not receive unrestricted production SQL access.
- Provide owner-friendly performance dashboards and operational alerts without exposing database internals unnecessarily.
- Test performance under concurrent checkout, stock reservation, payment callbacks, imports, reporting and background-agent workloads.
- Document safe degradation and manual fallback when database capacity or dependent services are constrained.

Implementation details—including numeric service-level targets, alert thresholds, cache technology, pool settings, archival tiers and any partitioning—remain to be measured, provider-verified and tested. No production tuning or infrastructure changes are made by this design decision.

### 7.118 Database migration governance and controlled schema changes

**Decision DB-122 — Option 4 approved.**

All database schema and policy changes for NollyJolly will follow a version-controlled migration process.

Requirements:
- Store every schema, index, constraint, function, trigger, grant and RLS-policy change as a reviewed, versioned SQL migration in GitHub.
- Maintain independent migration histories and credentials for development, staging and production.
- Apply migrations in development first, then staging with representative synthetic data and automated checks; production deployment requires explicit approval.
- Validate migration ordering, repeatability safeguards, expected preconditions and post-deployment schema state.
- Review impact on existing data, API contracts, background jobs, integrations, permissions, query performance and concurrent application versions.
- Prefer backward-compatible expand-and-contract changes: add compatible structures first, deploy compatible application code, migrate/backfill data safely, then remove obsolete structures only in a separately reviewed change.
- Require explicit review and approval for destructive or data-transforming migrations; prohibit unreviewed production schema changes through dashboards or ad hoc SQL.
- Check verified backups and recovery readiness before high-risk production migrations; define recovery actions and decision owners in advance.
- Do not assume every migration can be rolled back safely. Use a tested rollback only where data-preserving and technically safe; otherwise use a reviewed forward-fix or restore procedure.
- Record migration identity, source commit, environment, operator/approver, execution result, duration and verification outcome.
- Run post-migration checks for schema state, RLS and grants, critical queries, core workflows and application health.
- Keep emergency database changes exceptional, time-limited, documented, reviewed after the incident and reconciled into GitHub migrations.
- Test migration behaviour with realistic data volume, concurrency and provider-supported capabilities before production use.

Implementation details—including migration tooling, CI/CD gates, approval roles, lock/timeout strategy, backfill patterns and recovery runbooks—remain to be selected and verified. No migration is executed against a live database by this design decision.

### 7.119 Database security, integrity and business-workflow testing

**Decision DB-123 — Option 4 approved.**

NollyJolly will use a comprehensive automated and manual verification strategy for its database, authorization boundaries and critical business workflows.

Requirements:
- Test primary/foreign keys, unique and check constraints, nullability, transaction boundaries and data-integrity invariants.
- Test RLS and server-side authorization for customers, owner, managers, staff, service integrations and AI agents, including negative tests proving unauthorized access is denied.
- Verify exposed schemas, grants, views, functions, triggers and privileged execution paths; ensure no client can obtain or use privileged server credentials.
- Test inventory reservations, concurrent checkout, stock movements, cancellations, returns and reconciliation to prevent overselling or ledger corruption.
- Test order, payment, COD, refund, invoice, supplier purchasing and accounting workflows, including duplicate, delayed, out-of-order and failed events.
- Test webhook signatures, idempotency keys, retries, replay protection, dead-letter handling and manual recovery.
- Test privacy requests, retention schedules, legal holds, anonymisation/deletion boundaries, export permissions and sensitive-data leakage.
- Test migrations on representative synthetic datasets, including upgrade paths, compatibility, failure handling and recovery/forward-fix procedures.
- Run concurrency, load, query-performance and resource-limit tests for critical workloads.
- Include integration and end-to-end regression tests in GitHub Actions; block production release on defined critical failures.
- Use synthetic or anonymised non-production data; never copy live customer or payment-sensitive data into development or staging.
- Keep test fixtures deterministic, secrets protected and test reports linked to the relevant commit and migration version.
- Include periodic manual security review and recovery exercises; automated tests do not replace independent review.
- Classify findings by severity, assign owners and require verified fixes before release when critical or high-risk controls fail.

Implementation details—including test frameworks, coverage thresholds, test environments, security scanning tools and release-blocking criteria—remain to be specified and validated. No live tests or production changes are performed by this design decision.

### 7.120 Database availability, outage handling and resilience

**Decision DB-124 — Option 4 approved.**

NollyJolly will use a documented resilience and continuity strategy for the database, application hosting, Cloudflare and external service dependencies.

Requirements:
- Monitor availability, latency, errors, resource limits, backup status and critical workflow health; notify responsible operators through configured channels.
- Define recovery priorities for customer access, checkout, order processing, payment confirmation, inventory, customer support, administration and reporting.
- Preserve truthful order and payment states during outages. Never confirm a payment, reserve stock or promise availability without authoritative evidence.
- Make critical operations transaction-safe and idempotent so interrupted requests, webhook retries and operator recovery do not create duplicate orders, charges, refunds or stock movements.
- Use durable queues or equivalent controlled retry mechanisms for asynchronous work, with bounded retries, backoff, dead-letter handling and a documented manual recovery path.
- Degrade gracefully when non-critical services fail; clearly distinguish unavailable or stale information from confirmed live status.
- Define provider-specific outage procedures for Supabase, VPS hosting, Cloudflare, payment gateways, courier, messaging and AI providers, including fallback channels where feasible.
- Maintain encrypted independent backups and test restoration; validate provider-supported point-in-time recovery and regional recovery capabilities rather than assuming they exist.
- Establish recovery objectives and priorities, including the previously approved planning targets of RPO 1 hour and RTO 8 hours, subject to technical and cost validation and demonstrated restore tests.
- Maintain incident records, escalation contacts, owner notifications, decision logs and post-incident reviews.
- Exercise outage, restore, queue recovery and failover procedures periodically; record results and corrective actions.
- Do not introduce active-active or multi-region complexity until measured business impact, provider capabilities, cost and operational readiness justify it.
- Provide safe manual operating procedures for essential customer and staff support without bypassing financial, privacy or authorization controls.

Implementation details—including monitoring stack, alert thresholds, queue technology, provider-specific fallback, failover topology and validated recovery objectives—remain to be designed and tested. No production infrastructure or failover configuration is changed by this decision.

### 7.121 External integration identity and access security

**Decision DB-125 — Option 4 approved.**

Every external integration connected to NollyJolly will have a separately managed identity, credentials and narrowly scoped permissions.

Requirements:
- Assign a distinct integration identity to each provider, environment and purpose; do not share owner, staff or database-owner credentials.
- Grant only the minimum permissions and data fields required for the documented integration function; prefer approved server-side APIs over direct database access.
- Store secrets in an appropriate server-side secret manager or protected deployment environment, never in browser code, source control, ordinary logs or exposed configuration tables.
- Support credential expiry, rotation and immediate revocation where provider capabilities allow; document emergency disable and replacement procedures.
- Keep sandbox/test and production credentials, webhook endpoints and data strictly separate.
- Verify webhook signatures and provider identity, validate payloads, enforce timestamps/replay protection and idempotency, and safely handle retries and out-of-order events.
- Apply authentication, authorization, schema validation, rate limits, request-size limits and network protections to integration endpoints.
- Restrict access to personal, financial and operational data by purpose; minimise fields, mask sensitive values in logs and record permitted access.
- Maintain integration-specific audit history for credential creation, approval, use where feasible, permission changes, failures, suspension and revocation.
- Monitor unusual request volume, access patterns, authentication failures and unexpected data scope; alert responsible operators.
- Require explicit owner or delegated-authority approval before granting sensitive scopes or enabling production access.
- Provide provider-specific failure handling and a controlled kill switch without corrupting orders, payments, inventory or accounting records.
- Review integration permissions periodically and whenever a provider, business purpose or data flow changes.

Implementation details—including credential storage, supported OAuth or signing methods, rotation schedules, network controls, provider-specific scopes and monitoring thresholds—remain to be selected and verified against each provider. No external integration is granted access by this design decision.

### 7.122 Adaptive rate limits and resource-consumption controls

**Decision DB-126 — Option 4 approved.**

NollyJolly will use layered, configurable rate and resource controls to protect availability, security, customer experience and operating costs.

Requirements:
- Apply endpoint-specific limits based on risk and workload rather than one blanket limit.
- Support policy dimensions such as account/customer, authenticated role, IP/network signal, integration identity, device/session risk and operation type, while avoiding reliance on IP alone.
- Define distinct policies for customers, staff, owner, background jobs, AI agents and external integrations; privileged roles do not receive unlimited access.
- Protect login, OTP, password recovery, account creation, checkout, search, uploads, reviews, webhooks and administrative operations against brute force, scraping, spam and abuse.
- Apply database and API resource budgets, query timeouts, result limits, concurrency controls and workload isolation for expensive reports, imports, exports and AI-assisted operations.
- Apply AI provider/model request, token, concurrency and monetary budgets by task, agent, provider and environment; alert before configured thresholds and stop or route safely when limits are reached.
- Use adaptive controls and step-up verification when risk increases; temporary restrictions must be proportionate, time-limited where appropriate and reviewable.
- Preserve fair customer access through sensible burst allowances, retry guidance and safeguards against shared-IP false positives; return clear retry timing where applicable.
- Coordinate edge, application and provider-level limits so controls cannot be bypassed by calling an alternate route.
- Provide owner-controlled policy settings, emergency pause controls and protected exceptions with expiry and audit history.
- Monitor limit events, false positives, resource consumption, provider costs and unusual patterns; alert on sustained spikes or repeated abuse.
- Ensure rate limiting does not silently drop payment, inventory or order events; use durable idempotent processing for critical asynchronous work.
- Test concurrent traffic, distributed abuse, trusted integrations, shared networks, limit bypass and recovery after temporary restrictions.

Implementation details—including exact thresholds, algorithms, storage, edge/application responsibilities, burst policy and alert budgets—remain to be measured, tuned and tested. No live rate limits are changed by this design decision.

### 7.123 Data classification, sensitivity and protection

**Decision DB-127 — Option 4 approved.**

NollyJolly will define a formal data-classification framework and apply protections according to the sensitivity, purpose and legal obligations of each data category.

Requirements:
- Establish documented classification levels: public, internal, confidential and highly restricted, with clear handling rules and examples.
- Maintain a data inventory and assign classification, purpose, owner, permitted users/processors, retention rule and lawful handling requirements to relevant data domains and sensitive fields.
- Apply field-level controls where table-level permissions are insufficient, especially for identity, contact, financial, employee, authentication and security information.
- Encrypt data in transit and at rest using provider-supported controls; manage encryption keys and secrets separately from application data, with restricted access and rotation procedures.
- Mask or redact sensitive fields in dashboards, logs, exports, support tools, analytics and test data unless full values are demonstrably required and access is authorized.
- Restrict highly sensitive authentication secrets, payment credentials and security material to dedicated protected systems; do not store raw passwords, card data or unnecessary identity documents.
- Enforce least-privilege access for customers, staff, owner, integrations and AI agents, with server-side authorization and RLS where applicable.
- Apply explicit AI data-access and provider-routing rules based on classification, purpose, provider security/privacy assessment, approved contract terms and data residency requirements; minimise or redact data before external processing.
- Prevent AI agents from escalating their own data permissions or sending restricted data to unapproved models/providers.
- Control exports and sharing through purpose limitation, approvals for sensitive datasets, access expiry, audit records and secure delivery.
- Link classification to retention, legal holds, anonymisation, deletion and backup-expiry policies; statutory preservation requirements take precedence over ordinary deletion schedules.
- Review classifications and access periodically and whenever a new data flow, integration, AI provider or business process is introduced.
- Test unauthorized access, field leakage, log exposure, export controls, AI prompt/data paths and non-production data handling.

Implementation details—including the classification matrix by entity/field, encryption configuration, key-management approach, provider-specific AI data rules and retention mapping—remain to be specified, legally reviewed where required and tested. No live data is reclassified or moved by this design decision.

### 7.124 Master data governance and cross-module record relationships

**Decision DB-128 — Option 4 approved.**

NollyJolly will use governed master data and explicit ownership rules so that connected business modules refer to consistent, authoritative records.

Requirements:
- Define authoritative ownership for core entities such as customers, products, variants, suppliers, employees, business locations, currencies, tax classifications and other shared reference data.
- Give each core entity a stable internal identity and enforce appropriate unique constraints and validated relationships.
- Document which module is the system of record for each entity and which modules may create, read, propose changes to or update it.
- Route cross-module changes through approved server-side services or documented domain operations; modules must not silently overwrite records owned by another domain.
- Preserve historical order, invoice, accounting and operational snapshots when master data changes; current master data must not rewrite historical facts.
- Detect likely duplicates using safe matching rules and provide a controlled review and merge workflow with authorization, audit history and reversible/compensating actions where feasible.
- Define merge rules for references, conflicting fields, identity aliases and external provider identifiers; never merge customer or employee identities solely on weak matching evidence.
- Apply data-quality validation, referential-integrity checks and periodic reconciliation across dependent modules.
- Maintain source/provenance, change history and effective dates for important master-data attributes where business or legal traceability requires them.
- Provide owner-facing visibility and controlled conflict resolution without exposing unnecessary database complexity.
- Test concurrent updates, duplicate creation, merge safety, referential integrity, cross-module authorization and preservation of historical snapshots.

Implementation details—including the complete master-entity catalogue, domain ownership matrix, duplicate matching thresholds, merge rules and data-quality controls—remain to be specified and tested. No live records are merged or modified by this design decision.

### 7.125 Unified real-time events, background jobs and operational notifications

**Decision DB-130 — Option 4 approved.**

NollyJolly will use a unified, event-driven processing system to coordinate real-time updates and reliable background work across authorised business modules.

Requirements:

- Publish and consume domain events for important business changes, including orders, inventory, payments, shipments, supplier workflows, customer support and approved administrative actions.
- Deliver real-time updates to authorised interfaces where useful, while keeping PostgreSQL and verified provider state as the authoritative source of truth.
- Process asynchronous work through durable background queues with configurable priorities, scheduling, bounded concurrency and workload isolation.
- Use unique event/job identifiers, idempotency controls and safe state transitions so duplicate delivery or retries do not repeat financial, inventory or other consequential actions.
- Retry transient failures with bounded backoff; classify permanent failures; retain failed jobs for investigation and controlled replay; never silently discard important business events.
- Provide operational monitoring for queue depth, age, throughput, latency, retries, failures, dead-letter items and provider dependencies, with owner/staff alerts and clear recovery actions.
- Preserve event provenance, processing attempts, outcomes, correlation identifiers and relevant approval/audit references, subject to data-minimisation and retention rules.
- Enforce role, tenant/business scope where applicable, data classification and RLS/server-side authorization on subscriptions, event payloads, job execution and monitoring views. Do not expose restricted records through notifications or real-time channels.
- AI may classify, summarise and recommend responses to operational events within approved permissions. It cannot bypass human approval gates or independently perform prohibited financial, legal, access-control or other high-impact actions.
- Provide safe manual fallback and reconciliation when real-time delivery, queues or external providers are unavailable. Real-time messages are signals, not proof that a transaction has completed.
- Test duplicate events, out-of-order delivery, concurrent workers, provider outages, retry exhaustion, replay safety, permission boundaries and recovery before production use.

Implementation details—including the event catalogue, queue technology, delivery guarantees, retention, alert thresholds, realtime channel design and provider-specific limits—remain to be specified, tested and verified. This decision does not create queues, subscriptions, database objects or live integrations.

### 7.126 Comprehensive transaction and concurrency management

**Decision DB-131 — Option 4 approved.**

NollyJolly will use comprehensive transaction and concurrency controls to preserve data integrity when customers, staff, background workers, integrations and AI-assisted workflows operate at the same time.

Requirements:

- Define transaction boundaries for critical workflows, including checkout, stock reservation/release, order changes, payment recording, refunds, supplier receiving, accounting postings and other balance-affecting operations.
- Use atomic database operations and appropriate transaction isolation for each workflow; choose stronger isolation only where required and test its performance and retry implications.
- Prevent overselling through concurrency-safe, server-authoritative stock checks and reservations. For the final available unit, only one competing reservation may succeed.
- Use row-level locking or other narrowly scoped coordination where justified; keep transactions short and avoid unnecessary locks across network calls or long-running work.
- Handle deadlocks, serialization failures, lock timeouts and transient conflicts through bounded, safe retries with backoff. Retry only operations designed to be repeatable and idempotent.
- Enforce unique constraints, conditional updates, idempotency keys and valid state transitions so concurrent or repeated requests cannot create duplicate orders, reservations, payments, refunds or accounting effects.
- Keep external provider calls outside long-running database transactions. Use durable event/outbox patterns and reconciliation to coordinate database commits with asynchronous payment, courier and notification processing.
- Define consistent lock ordering and transaction patterns to reduce deadlocks; record conflict metrics and alert on repeated failures or unusual contention.
- Preserve exact monetary values, ledger integrity, order snapshots and append-only inventory/accounting history when correcting or reconciling concurrent operations.
- Test simultaneous checkout, last-unit stock contention, duplicate webhooks, repeated client requests, competing staff edits, concurrent refunds, worker retries, deadlocks and recovery using realistic synthetic workloads.
- Provide clear user-facing outcomes when an operation loses a concurrency race; never report success until the authoritative transaction has committed.

Implementation details—including per-workflow isolation levels, lock scope/order, retry limits, idempotency-key lifecycle, outbox design and load-test thresholds—remain to be specified and tested. No live transactions or database configuration are changed by this decision.

### 7.127 Central data-integrity, quality and reconciliation management

**Decision DB-132 — Option 4 approved.**

NollyJolly will operate a central data-integrity management capability to detect, investigate and safely resolve inaccurate, incomplete, duplicated or inconsistent business records across modules.

Requirements:

- Define data-quality rules for core master data and transactional records, including required fields, valid formats, referential integrity, permitted state transitions, uniqueness and cross-record consistency.
- Detect likely duplicate customers, products, suppliers and other master records using explainable matching signals; do not merge records solely on an uncertain match.
- Continuously or periodically validate critical relationships and balances, including order/payment/refund states, inventory ledger versus stock balances, supplier purchase/receipt/invoice records and accounting control totals.
- Reconcile internal records with authoritative external evidence from payment providers, banks, couriers and suppliers where supported; distinguish confirmed mismatches, delayed data and unavailable provider information.
- Classify findings by severity, business impact, confidence and urgency; route critical financial, stock, security and customer-impacting issues to authorised staff promptly.
- Provide investigation cases with source records, evidence, discrepancy details, ownership, status, notes, resolution and escalation history.
- Permit safe automated actions only for pre-approved, reversible, low-risk corrections with explicit rules, validation, idempotency and audit records. Consequential financial, inventory, identity, legal or customer-rights corrections require authorised human review and approval.
- Preserve source evidence and immutable transaction history. Correct posted financial or inventory history through controlled adjustment/reversal entries rather than silently overwriting or deleting original records.
- Record every finding, reconciliation run, proposed correction, approval, execution result and verification outcome in protected audit history.
- Provide owner-facing dashboards and reports for data-quality trends, unresolved discrepancies, recurring root causes and remediation progress, without exposing unnecessary database internals.
- Use AI to explain anomalies, group related issues and recommend investigation or correction steps only within existing data permissions; AI must not invent evidence or bypass approval controls.
- Test duplicate detection, false positives, reconciliation accuracy, concurrent changes during reconciliation, provider delays, recovery after failures and preservation of historical records.

Implementation details—including entity-specific validation rules, matching thresholds, reconciliation schedules, severity levels, approved auto-correction catalogue and retention—remain to be specified and tested. This decision does not alter live records or run reconciliation against a production system.

### 7.128 Historical record archiving, timelines and controlled restoration

**Decision DB-133 — Option 4 approved, including the Business Owner's explicit requirement for historical timelines and recoverability.**

NollyJolly will use an advanced data lifecycle approach that keeps the active operational database efficient while preserving authorised access to important historical records.

Requirements:

- Define archiving eligibility and retention by record category, access patterns, business need and legally reviewed obligations. Archiving must remain distinct from deletion.
- Maintain a searchable archive for authorised users, with appropriate indexes or retrieval services and clear indication when a record is archived rather than active.
- Preserve a reliable historical timeline for each applicable record, including creation, material changes, status transitions, approvals, related events, archive date/location and restoration history.
- Preserve stable record identifiers, relationships, source references, timestamps, versions and audit provenance through archiving and restoration.
- Provide controlled restoration for legitimate operational, customer-service, audit, legal or accounting needs, with role checks, reason capture, approval where sensitive, integrity verification and an auditable result.
- Distinguish restoring a record for historical viewing from reactivating an operational process. Restoration must not automatically reopen completed orders, re-trigger payments/refunds, recreate stock reservations, resend customer notifications or repeat external actions.
- Where operational reactivation is legitimately needed, require a separate explicit workflow with current-state validation, authorised approval and idempotency safeguards.
- Support legal holds and investigation holds that suspend applicable archiving/deletion actions until authorised release.
- Apply secure deletion or anonymisation only after retention obligations, legal holds, dependencies and backup-expiry implications have been checked and the action is authorised.
- Include archived database records, object-storage media, metadata, audit evidence and required dependencies in backup, integrity verification and disaster-recovery planning.
- Define restoration targets, archive formats, compatibility/version migration, access logging, retrieval monitoring and periodic restore tests. Do not promise recovery until the relevant archive and backup restoration process has been tested.
- Keep owner-facing controls simple: authorised users should be able to find a record, view its timeline, see its archive status and request or perform approved restoration without needing database-level access.

Implementation details—including retention schedules, archive storage tiers, searchable-index design, timeline event catalogue, restoration permissions, legal-hold controls, deletion rules and recovery objectives—remain to be specified and tested. This decision does not archive, restore or delete any live records.

### 7.129 Full database schema-change governance and release control

**Decision DB-134 — Option 4 approved.**

All NollyJolly database schema and database-logic changes will follow a controlled, versioned migration and release process.

Requirements:

- Store schema changes as ordered, immutable, version-controlled SQL migrations in the GitHub repository, including tables, columns, constraints, indexes, functions, triggers, grants, RLS policies and related database objects.
- Maintain migration history separately for each environment, recording migration identifier, checksum/version, execution status, timestamp, deployment identity and relevant release reference.
- Require code review and automated checks for SQL correctness, security, data integrity, dependency impact, performance and compatibility before a migration is eligible for release.
- Apply migrations first to isolated development/test environments and then staging, using synthetic or appropriately anonymised data; never use production customer data in routine development/testing.
- Validate application/database compatibility and critical workflows in staging, including authentication, RLS, checkout, inventory, payments, refunds, accounting, integrations and background jobs as relevant to the change.
- Require explicit authorised human approval before production migrations. AI may explain, draft or review migrations but must not approve or independently deploy production database changes.
- Assess migration risk, expected duration, locks, table rewrites, data backfills, resource usage and customer impact. Use staged or backward-compatible expand-and-contract changes for changes that could disrupt a running application.
- Confirm an appropriate, independently recoverable backup or point-in-time recovery capability before high-risk production changes; verify actual provider support and backup freshness rather than assuming protection exists.
- Define a recovery plan for each production migration. Use rollback only when technically and data-safe; otherwise use a tested forward-fix or restore procedure. Never promise that destructive data migrations can always be reversed.
- Prevent concurrent or duplicate migration execution through controlled deployment locks and migration-history checks.
- Capture migration logs, approvals, test evidence, before/after verification and release references in protected audit history.
- Perform post-migration smoke tests and integrity checks; monitor errors, latency, locks and business workflows. Stop or recover the rollout when critical verification fails.
- Keep production credentials and privileged database access outside client applications and ordinary developer workflows; use least-privilege deployment identities and secure secret management.
- Document emergency migration procedures, incident escalation, recovery responsibilities and periodic restore/migration exercises.

Implementation details—including migration tooling, SQL review rules, CI pipeline stages, production approver roles, backup prerequisites, lock thresholds and per-change recovery plans—remain to be specified and tested. This decision does not run migrations or modify any database.

### 7.130 Zero-trust database and privileged technical access management

**Decision DB-135 — Option 4 approved.**

NollyJolly will use a zero-trust approach for database and technical administration. No person or service receives broad access solely because they are a Developer / Technical Lead, employee or trusted operator.

Requirements:

- Assign an individually attributable identity to each developer, administrator, deployment process and service integration. Shared human administrator accounts are prohibited.
- Enforce least-privilege access through role-based permissions and, where appropriate, attribute/context checks. Grant access only to the specific environment, database objects, records and actions required for an approved task.
- Require MFA for all privileged human access, with stronger phishing-resistant methods for owner and high-impact administrative access where supported.
- Keep development, staging and production identities, credentials, secrets and permissions separate. Development access must not imply production access.
- Provide time-limited, task-scoped elevation for exceptional privileged work, requiring documented purpose, authorised approval, expiry and automatic revocation.
- Prefer controlled deployment identities and reviewed migration pipelines over direct interactive production database access. Restrict direct production access to documented break-glass or approved maintenance cases.
- Log authentication, access grants, privilege changes, administrative queries/actions where feasible, data exports, policy changes, emergency access and revocation events in protected audit history. Avoid recording secrets or unnecessary personal data.
- Provide emergency access with strong identity verification, narrowly scoped permissions, alerts to the owner/authorised security contacts, session recording or equivalent evidence where lawful and practical, and mandatory post-use review.
- Review user, service and integration access periodically and after role changes, incidents, contractor offboarding or suspected compromise. Revoke access promptly when no longer justified.
- Protect credentials using approved secret storage, rotation, revocation and environment-specific handling. Never expose service-role keys or privileged database secrets in browser code, public repositories, mobile apps or ordinary logs.
- Separate business approval from technical execution for sensitive financial, identity, security and production changes. Technical ability to execute an action does not constitute business authority to approve it.
- Test privilege escalation resistance, environment separation, MFA enforcement, expired elevation, revoked sessions, audit completeness and emergency-access recovery.

Implementation details—including the identity provider configuration, database roles/grants, privileged-access workflow, elevation duration, access-review cadence, emergency approvers and audit evidence—remain to be specified and tested. This decision does not grant, revoke or change any live account or database permission.

### 7.131 Comprehensive database information protection and privacy-aware handling

**Decision DB-136 — Option 4 approved.**

NollyJolly will use comprehensive protection for personal, financial, employee and confidential business information. Protection must cover data storage, transmission, access, use, export, AI processing, backup and recovery—not encryption alone.

Requirements:

- Encrypt database storage, backups and other supported persistent storage at rest, and encrypt network traffic in transit using current, provider-supported secure protocols. Verify actual Supabase, hosting, storage and integration capabilities rather than assuming every layer has identical controls.
- Use field-level encryption or equivalent application/database protection for particularly sensitive fields where justified by a documented threat and access assessment. Do not apply custom encryption indiscriminately where it would break search, indexing, integrity or operational workflows.
- Keep encryption keys and secrets separate from protected data, in an appropriate managed secret/key service where available. Restrict key access, record key use where supported, define rotation and revocation procedures, and plan recovery so key loss does not make legitimate business records unrecoverable.
- Apply least-privilege access, RLS, server-side authorization and purpose-specific permissions to sensitive records and fields. Encryption does not replace authorization.
- Mask or redact sensitive values in admin screens, support views, logs, test data, analytics and exports when the full value is not required for the task. Reveal full values only to specifically authorised users for a legitimate purpose.
- Control exports through role permissions, purpose capture for high-risk exports, step-up verification where appropriate, limits, audit records and secure delivery/expiry. Prevent bulk export from becoming an unmonitored route around normal access controls.
- Monitor and alert on unusual access, repeated denied access, privileged reads, bulk downloads, sensitive exports, permission changes and suspicious data-access patterns. Monitoring must be proportionate, access-controlled and privacy-aware.
- Classify data and apply provider-specific AI processing rules. Do not send restricted personal, employee, payment or confidential business data to an external AI provider unless the provider, contractual terms, retention/training settings, region, security controls and lawful basis have been reviewed and the specific use is authorised. Minimise or redact data and prefer approved private/local processing where suitable; local processing is not automatically secure.
- Keep development and test environments synthetic or appropriately anonymised. Do not copy production personal data into ordinary development, staging, AI evaluation or debugging workflows.
- Include encrypted backups, protected key recovery, access restrictions and tested restore procedures. A backup is not recoverable if its required encryption keys are unavailable.
- Define data-class-specific retention, deletion, legal-hold and incident-response procedures; preserve records that must legally or operationally be retained.
- Test encryption configuration, transport security, key access and rotation, masking, export controls, access monitoring, AI data boundaries, backup restoration and failure/recovery scenarios before launch and after material changes.
- Keep owner-facing security controls understandable: show meaningful protection status, sensitive export events and actionable alerts without requiring the owner to manage cryptographic internals.

Implementation details—including data-classification mapping, exact sensitive fields, encryption/key-management services, rotation schedule, masking rules, export approvals, monitoring thresholds, AI provider allowlists and recovery procedures—remain to be specified, provider-verified and tested. This decision does not configure encryption, change credentials, export data or modify any live database.

### 7.132 Privacy-controlled customer and business analytics

**Decision DB-137 — Option 4 approved.**

NollyJolly will provide comprehensive analytics while protecting customer and employee privacy. Aggregated and appropriately de-identified data is the default for business intelligence; access to identifiable or individual-level records is restricted to legitimate, specifically authorised purposes.

Requirements:

- Prefer aggregated, anonymised or appropriately pseudonymised datasets for sales trends, product performance, customer cohorts, marketing effectiveness, demand forecasting, inventory planning and routine management dashboards.
- Do not expose names, phone numbers, email addresses, precise delivery addresses or other direct identifiers in ordinary analytics unless a documented business purpose requires them.
- Permit individual-level analysis only for defined legitimate purposes such as customer support, fraud investigation, fulfilment, consented personalisation or a specifically authorised operational review. Enforce least-privilege permissions and purpose-appropriate access.
- Separate analytics permissions from general customer-service, marketing and administration permissions. Access to an aggregate dashboard must not grant unrestricted access to underlying customer records.
- Apply RLS and server-side authorization to source data and analytics endpoints. Ensure derived tables, materialised views, exports, caches, search indexes and AI tools do not become alternate paths around source permissions.
- Apply minimum-group thresholds or other disclosure controls where appropriate to reduce re-identification risk in small cohorts, rare categories or filtered reports.
- Record access to sensitive individual-level analytics, bulk queries, exports and changes to analytics permissions. Monitor unusual access patterns and provide owner/security alerts proportionate to risk.
- Provide controlled export permissions, data minimisation, masking, purpose capture for sensitive exports, secure delivery and expiry, and audit history.
- Apply retention schedules to analytics datasets and event-level behavioural data. Retain only what is needed for a defined purpose and lawful obligation; support deletion, aggregation or de-identification when identifiable detail is no longer needed.
- Use privacy-aware AI analytics. Send only the minimum necessary data to an approved AI provider; prefer aggregated or de-identified inputs. Individual-level or restricted data may be processed only after provider, contractual, security, retention, training-use, regional and legal-basis checks plus explicit authorisation for the use.
- Do not use analytics or AI-generated risk scores alone to make consequential decisions about an identifiable customer, employee or supplier. Provide explainable evidence and human review for material actions.
- Keep marketing consent and communication preferences separate from analytics processing permissions. Do not treat a customer's purchase as blanket consent for promotional profiling or messaging.
- Test aggregation, de-identification, permission boundaries, small-cohort disclosure, RLS, export controls, audit events, retention/deletion and AI data minimisation before launch and after material changes.
- Make owner-facing analytics clear about metric definitions, data freshness and whether figures are aggregated, estimated or forecast. Do not reveal restricted source records through drill-down unless the viewer is authorised.

Implementation details—including analytics datasets and event definitions, de-identification methods, minimum cohort thresholds, role matrix, retention periods, export controls, audit events, AI provider allowlists and lawful bases—remain to be specified, provider-verified and tested. This decision does not access, profile or export live customer data.

### 7.133 Comprehensive customer consent and privacy preference management

**Decision DB-138 — Option 4 approved.**

NollyJolly will provide a central, understandable privacy-preference system that records customer choices by purpose and channel, supports withdrawal and changes, preserves evidence, and helps the business meet applicable privacy and communication obligations.

Requirements:

- Maintain a clear purpose register that distinguishes transactional/service communications, account and security notices, marketing/promotional communications, analytics, personalisation, cookies or similar technologies, and other processing purposes where consent is the appropriate legal basis.
- Record communication preferences separately by channel, including email, SMS, WhatsApp and other channels added later. A preference for one channel must not be interpreted as permission for every channel.
- Keep optional marketing consent separate from account creation, checkout, payment, delivery and other necessary service functions. Do not make marketing consent a condition of purchasing where it is not legally required.
- Provide an accessible customer preference centre where customers can review and change available choices, update channel preferences, withdraw consent and access relevant privacy information.
- Record consent evidence with the customer or guest identity where available, purpose, channel, choice, timestamp, source/context, notice or policy version and relevant evidence metadata. Do not store unnecessary device or location data merely to prove consent.
- Preserve a history of consent grants, changes and withdrawals. Do not overwrite earlier evidence; append a new event and apply the latest valid preference to future processing.
- Make withdrawal and preference changes effective promptly across connected communication and marketing systems. Use reliable synchronisation, retry and failure alerts so a provider outage does not silently restore a withdrawn preference.
- Apply suppression checks before sending optional marketing messages, including queued and scheduled campaigns. A later withdrawal must prevent a queued campaign from sending where operationally possible.
- Keep necessary transactional, payment, delivery, account-security and legal notices distinct from promotional content. Do not add promotional material to a service message in a way that bypasses the customer's marketing choice or applicable law.
- Design cookie and tracking controls to distinguish strictly necessary technologies from optional analytics, advertising or personalisation technologies. Respect the customer's recorded choices and applicable consent requirements before optional technologies are activated.
- Maintain privacy notices and policy versions, effective dates, language versions and evidence of which notice was presented when a choice was made. Material changes must be reviewed and communicated as legally required; do not silently treat a new policy as fresh consent.
- Support privacy requests such as access, correction, objection, withdrawal and deletion where applicable. Verify identity proportionately, track request status and deadlines, preserve lawful retention obligations and legal holds, and record the outcome.
- Keep consent records and preference changes subject to role-based access, RLS/server-side controls, audit logging, retention rules and secure export restrictions.
- Allow AI to identify missing records, inconsistent preferences, overdue requests and possible compliance issues, but require human review for legal interpretations, disputed consent, exceptions and consequential decisions. AI must not invent consent or reactivate withdrawn permissions.
- Ensure external AI, messaging, analytics, advertising and customer-support providers receive only the data and permissions required for an approved purpose. Verify provider contracts, regional availability, data handling, retention, security and applicable legal basis before activation.
- Test consent capture, notice versioning, channel separation, withdrawal propagation, queued campaign suppression, cookie preference enforcement, privacy-request handling, provider failures, audit history and recovery before launch and after material changes.
- Keep customer controls simple and understandable, with plain-language descriptions and an easy way to revisit preferences. Provide equivalent accessible information in supported website languages.

Implementation details—including the purpose/legal-basis register, consent event schema, preference defaults, cookie categories, notice templates and translations, withdrawal propagation, provider synchronisation, retention periods and Nepal legal review—remain to be specified and validated. Consent is not assumed where the law permits or requires another lawful basis; the business must document the applicable basis for each processing purpose. This decision does not collect or change any live customer consent.

### 7.134 Comprehensive customer data-rights request and fulfilment management

**Decision DB-139 — Option 4 approved.**

NollyJolly will provide a controlled process for receiving, verifying, assessing, fulfilling and tracking customer privacy/data-rights requests. The process will support access, correction, deletion, objection or restriction where applicable, and anonymisation where that is a lawful and appropriate alternative. Requests must be handled consistently without deleting records that must be retained.

Requirements:

- Provide clear channels for customers to submit privacy/data-rights requests and a simple way to track their status. Support requests from guest customers where identity and relevant order records can be verified.
- Record each request with a unique reference, request type, requester identity or guest linkage, submission date, scope, communication channel, verification status, applicable deadlines, assigned reviewer, decisions, actions and completion evidence.
- Verify the requester proportionately before disclosing or changing personal information. Do not disclose records merely because a requester knows an order number, email address or phone number; use a secure verification process and avoid collecting excessive identity documents.
- Support access and copy requests, correction of inaccurate information, deletion where applicable, objection/restriction where applicable, and anonymisation or pseudonymisation where that meets the lawful purpose. Provide clear explanations where a request cannot be fully granted.
- Search across relevant systems and data stores, including customer profiles, addresses, orders, support conversations, marketing preferences, consent records, analytics datasets, media/object storage, communication providers and authorised processors, as applicable.
- Before deletion or alteration, check legal/accounting retention obligations, consumer disputes, payment and refund evidence, tax records, warranty/recall/safety records, fraud investigations, active claims, contractual obligations and legal holds. Retain only the information and duration that are justified; restrict retained information to the permitted purpose.
- Where records must be retained, separate or restrict the necessary fields and prevent their reuse for optional marketing, profiling or unrelated purposes. Explain the reason and scope of any partial refusal or restricted deletion to the requester as legally appropriate.
- Use anonymisation only where re-identification is not reasonably possible for the intended use. Pseudonymised information remains personal data where it can still be linked back and must retain appropriate protections.
- Require authorised human review for complex, disputed, high-impact or legally uncertain requests. AI may help locate records, classify requests, draft responses and identify retention dependencies, but it must not make final legal determinations or autonomously disclose or erase sensitive records.
- Apply approval controls to high-impact deletion, bulk changes and actions affecting financial, legal, audit, safety or employee records. Record the requester, reviewer, approver, legal/operational basis, affected systems and outcome.
- Propagate approved changes to relevant processors and connected services through reliable, idempotent jobs. Track acknowledgements, retries and failures; escalate incomplete propagation rather than reporting completion prematurely.
- Handle backups and archives realistically. Mark eligible data for expiry or removal through documented backup lifecycle controls; do not claim immediate physical erasure from immutable backups if the provider cannot perform it. Prevent restored backups from reintroducing deleted or corrected personal data by replaying an authorised deletion/suppression register before restored systems become operational.
- Preserve immutable request and decision evidence without retaining unnecessary copies of the personal data that was deleted. Protect the request log itself with role-based access, retention limits and audit controls.
- Send the customer a clear status update and outcome, including any partial fulfilment, lawful retention explanation, expected next step and available escalation/complaint route, without exposing internal security details.
- Measure request volumes, completion times, overdue cases, exceptions and processor propagation failures. Provide owner alerts for overdue or blocked requests.
- Test identity verification, cross-system discovery, retention/legal-hold conflicts, anonymisation, partial deletion, processor propagation, backup restoration/suppression, audit integrity and customer notifications before launch and after material changes.

Implementation details—including the request-type catalogue, identity verification method, jurisdiction-specific deadlines, legal retention matrix, system/processor inventory, approval thresholds, backup expiry and restore-suppression mechanism, and customer response templates—remain to be specified and validated with qualified Nepal legal/accounting advice and relevant providers. This decision does not inspect, disclose, alter or delete any live customer information.

### DB-140 — Comprehensive customer data retention management

**Business Owner selection: Option 4 — comprehensive, category-specific data lifecycle management.**

NollyJolly must define and enforce retention rules for each data category and processing purpose. Retention must be based on a documented legal, contractual, operational or security need, not an arbitrary universal period.

Requirements:

- Maintain a retention schedule identifying each data category, purpose, responsible owner, applicable jurisdiction, retention trigger, retention period, legal basis or business justification, and final disposition.
- Support configurable rules for customer profiles, addresses, communications, consent evidence, orders, payments, refunds, invoices, tax/accounting records, inventory, supplier records, employee records, security logs, support cases, uploaded media, analytics and backups.
- Distinguish event-based triggers (for example, account closure, order completion, contract expiry or case resolution) from fixed calendar periods. Apply the correct time zone and preserve the original trigger/effective date.
- Run scheduled expiry reviews and flag records approaching or exceeding their retention date. Automated deletion or anonymisation may proceed only for pre-approved categories and rules after dependency, legal-hold and exception checks.
- Support legal, regulatory, dispute, investigation, safety, warranty, contractual and operational holds. Holds must identify their authority, scope, owner, start date, review date and release approval; they must suspend only the affected disposition.
- Where retention is mandatory, preserve only the required records and fields, restrict access and prohibit unrelated reuse such as optional marketing or profiling.
- Use secure deletion or effective anonymisation when the retention purpose ends and no hold or other lawful basis requires continued identification. Pseudonymised data remains protected personal data where re-identification is possible.
- Treat archives and backups as part of the lifecycle. Apply documented expiry schedules and provider-supported deletion processes; do not promise immediate erasure from immutable backups where that is technically unavailable. On restoration, apply the authorised deletion/suppression register before restored data is made available for normal use.
- Require authorised review for exceptions, bulk deletion, disputed cases and records with financial, legal, safety, employment or audit significance. AI may identify candidates and recommend actions but cannot decide legal retention obligations or override holds and approvals.
- Record policy versions, rule changes, expiry reviews, holds, approvals, deletion/anonymisation jobs, failures, exceptions and verification results in protected audit history.
- Provide owner alerts and reports for overdue reviews, expired records, active holds, deletion failures and backup lifecycle exceptions. Test the rules and restore behaviour before launch and after material changes.

Exact retention periods, legal bases, statutory exceptions, jurisdictional schedules, archive/backup capabilities and approval thresholds must be validated with qualified Nepal legal/accounting professionals and relevant service providers before implementation. This design does not authorise deletion or alteration of any live data.

### DB-141 — Customer data access governance

**Business Owner selection: Option 4 — advanced access governance with granular permissions and continuous oversight.**

NollyJolly must enforce access according to each person's job, assigned responsibilities, data sensitivity and legitimate business purpose. Access must be denied by default and granted only to the minimum scope required.

Requirements:

- Define permissions at module, resource, action and data-scope levels. Distinguish viewing, creating, editing, approving, exporting, deleting and administering; one permission must not implicitly grant another.
- Support role-based permission bundles with controlled individual exceptions where justified. Enforce permissions in server-side operations and PostgreSQL RLS; hiding a screen or button is never an authorization control.
- Scope access by relevant business context, such as assigned cases, orders, locations, warehouses or teams. Customer accounts must remain isolated from other customers.
- Classify sensitive customer fields and records. Apply stricter permissions, masking or redaction to identity, contact, address/location, payment-related, complaint, privacy-request and other restricted information.
- Require explicit, time-limited, purpose-bound temporary access for exceptional work. Record requester, scope, reason, approver, start and expiry; automatically revoke access at expiry.
- Use approval workflows for privileged access, sensitive exports and exceptional access to restricted records. The requester must not approve their own request where separation of duties is required.
- Provide rapid emergency revocation for compromised accounts, staff departures, role changes or suspected misuse. Revoke sessions and relevant credentials/tokens, alert authorised personnel and preserve the audit trail.
- Conduct periodic access reviews and event-triggered reviews after role changes, transfers, contract end or security incidents. Owners or authorised reviewers must confirm, reduce or revoke access and record the outcome.
- Keep immutable or tamper-resistant records of grants, changes, approvals, access to especially sensitive records, exports, denials, emergency revocations and review outcomes. Avoid logging unnecessary personal content.
- AI agents and service identities must have their own scoped permissions, separate from human accounts. An agent cannot grant itself access, expand its scope or bypass approval requirements.
- AI-assisted monitoring may flag unusual access patterns and recommend review. Risk alerts are not proof of misconduct and must not trigger punitive employment or customer decisions without human investigation.
- Test direct API access, RLS isolation, privilege escalation, temporary-access expiry, revocation, export controls, service identities and cross-module access boundaries before launch and after material changes.

The detailed permission catalogue, sensitive-field classification, approval thresholds, review frequency, emergency procedure and audit retention schedule remain to be specified and tested. Nepal privacy/employment requirements and any applicable contractual duties must be professionally validated before implementation. This design does not grant access or change any live account.

### DB-142 — Customer data export governance

**Business Owner selection: Option 4 — comprehensive, purpose-based export governance.**

Customer and business data exports must be treated as controlled disclosures, not ordinary downloads. Access is limited to a documented, legitimate business purpose and the minimum information needed.

Requirements:

- Apply granular export permissions by role, module, record scope, field sensitivity, export format and intended purpose. Viewing a record does not automatically grant permission to export it.
- Require a stated purpose and, for sensitive or bulk exports, approval by an authorised reviewer. Apply separation of duties for high-impact requests; the requester must not approve their own request.
- Minimise exported fields by default. Mask or omit sensitive identifiers, contact details, addresses, location data and other restricted fields unless specifically necessary and authorised.
- Support configurable row, volume, frequency and time-window limits. Apply rate limits and stronger controls to bulk, repeated or unusual exports.
- Generate exports through controlled server-side jobs. Use private storage and secure, unpredictable, expiring download links; links must be revocable where the delivery mechanism supports it. Never expose public object URLs for restricted exports.
- Protect exported files in transit and at rest. Use encryption and malware scanning where applicable; apply file-size and format controls. Do not place sensitive data in filenames, URLs or notification previews.
- Apply visible user/request identifiers, purpose and generation time as watermark or metadata where appropriate and technically reliable. Watermarks are deterrents and evidence aids, not a substitute for access controls.
- Record requester, approver, purpose, filters, data categories/fields, record count, generation and download events, expiry, revocation and outcome in protected audit history. Avoid copying the exported personal data into audit logs.
- Set short, configurable retention for generated export files and automatically expire them. Do not retain duplicate exports indefinitely; legal holds or documented business needs require explicit review.
- Alert authorised personnel to unusual export volumes, repeated failures, out-of-hours patterns or other risk signals. Alerts require investigation and must not be treated as proof of misuse.
- Provide emergency revocation for pending jobs and active links where supported, and procedures for suspected disclosure incidents, including containment, investigation and legally required notifications.
- Test direct-link access, expiry, revocation, permission changes, masking, row limits, audit completeness, storage isolation and restore/retention behaviour before launch.

Exact approval thresholds, exportable fields, retention periods, encryption and scanning capabilities, watermarking limits, and incident notification duties remain to be specified and validated with relevant providers and qualified Nepal privacy/legal advice. This design does not export or disclose any live customer data.

## DB-143 — Advanced security incident response and data-exfiltration prevention

**Decision: Option 4 selected, with an explicit business requirement to preserve security records and prevent unauthorised data extraction or transfer.**

NollyJolly must implement an advanced, auditable security incident response capability covering detection, investigation, containment, recovery and post-incident review.

### Required capabilities

- Maintain protected, durable records for security events and incidents, including detection source, timestamps, affected systems/data categories, severity, actors where reliably known, investigation steps, decisions, containment actions, recovery actions and closure review.
- Preserve relevant evidence and audit history with integrity protections, restricted access, reliable timestamps and independent backup where appropriate. Routine users, staff and AI agents must not be able to silently alter or erase incident evidence.
- Detect and alert on suspicious access, bulk reads, unusual exports, downloads, API extraction, unauthorised sharing, credential misuse and attempts to bypass access controls.
- Prevent data from being exported, copied, downloaded, shared or transferred outside authorised channels unless the actor, purpose, destination, data scope and permission are valid under policy. Enforce controls server-side and at applicable storage, application, API and integration boundaries; hiding a button in the interface is not sufficient.
- Apply least privilege, data classification, field-level restrictions, purpose-based access, approval for sensitive/high-volume exports, short-lived and revocable sharing links, rate/volume limits, and logging of permitted as well as denied access/export attempts.
- Provide configurable severity levels, incident ownership, investigation workflow, evidence handling, containment, recovery plans, escalation, customer/regulatory notification workflow, and post-incident lessons and corrective actions.
- Permit only proportionate, pre-approved automated containment (for example, rate limiting, revoking a suspicious session or temporarily holding a risky export). Preserve critical business evidence and avoid destructive or irreversible automated actions.
- Require authorised human review for customer/regulatory notifications, public statements, permanent account restrictions, material business interruption and other high-impact decisions. AI may assist with detection, summaries and recommendations but cannot approve its own actions or bypass permissions.
- Include a documented emergency/break-glass process with strong authentication, narrow scope, time limits, alerts and immutable audit records.
- Test data-exfiltration controls and incident procedures regularly, including attempts to access records across roles, bulk export, direct API access, expired links, revoked permissions, compromised credentials and provider outages.

### Security and legal boundaries

No technical control can guarantee that data will never be copied by an authorised person who can legitimately view it, photographed from a screen, or extracted from a compromised endpoint. NollyJolly must therefore use layered prevention, monitoring, least privilege, staff controls, incident response and proportionate safeguards rather than promise absolute prevention.

Security monitoring must itself respect data minimisation, access restrictions and applicable Nepalese privacy, consumer, employment and cybersecurity requirements. Exact retention periods, incident reporting thresholds, notification deadlines, evidence requirements and processor obligations require qualified Nepal legal and security review before launch.

**Status:** Business requirement selected. Detailed incident schema, event taxonomy, permission model, detection rules, retention schedule, response playbooks, notification thresholds and tests remain to be designed and validated. No production system is authorised by this decision.

## DB-144 — Comprehensive cross-border data transfer governance

**Decision: Option 4 selected.**

NollyJolly will apply comprehensive governance to any transfer, remote access, processing, storage, backup or onward disclosure of business or personal data outside Nepal, including transfers to hosting, AI, payment, messaging, analytics, support and other service providers.

### Required capabilities

- Maintain an approved register of providers, subprocessors, destination countries/regions, data categories, transfer purposes, service dependencies and responsible business owners.
- Assess each provider and destination before enabling a transfer, including security controls, access model, encryption, retention/deletion capability, incident handling, subcontracting, data-use restrictions and relevant legal/contractual safeguards.
- Classify data before transfer. Apply stricter rules to highly restricted customer, employee, authentication, financial, identity, location, complaint and security-incident data.
- Minimise the data sent: disclose only fields and records necessary for the approved purpose; prefer aggregated, masked, pseudonymised or de-identified data when practical.
- Require owner or appropriately delegated approval before onboarding a provider, enabling a new destination, expanding data scope, changing a transfer purpose or allowing a new subprocessor.
- Keep transfer and access records, including provider, destination, data category, purpose, initiating service/actor, approval reference, timestamp, scope and outcome, subject to privacy and security controls.
- Require encryption in transit and at rest where supported, secure credential handling, least-privilege provider permissions, separate production/non-production credentials, retention limits, deletion/return commitments and a process to revoke access.
- Apply the same classification and approval rules to AI providers and models. Do not send confidential or highly restricted data to a model/provider unless that specific use, destination, contractual terms and safeguards have been assessed and approved. Provider fallback must not silently change the permitted destination or data classification.
- Review providers and transfers periodically and when there is a material change to ownership, subprocessors, location, security posture, terms, incident history or intended use. Support suspension and orderly migration/revocation if a provider becomes unacceptable.
- Maintain documented exceptions with purpose, scope, risk, approver, expiry and compensating controls. No permanent blanket exception or AI self-approval.
- Include automated tests and monitoring for unapproved destinations, excessive disclosure, unauthorised API calls, disabled safeguards and configuration drift.

### Legal and operational boundaries

A provider being reputable or encrypted does not by itself make a transfer lawful. Before launch, qualified Nepal legal/privacy counsel must verify applicable requirements for international transfers, data-controller/processor roles, consent or other legal bases, notices, contracts, retention, government access, breach notification and sector-specific records. Requirements in destination countries and provider terms must also be assessed where relevant.

The system must block or hold a transfer when required approval, legal basis, destination assessment or safeguards are missing. If a provider cannot meet the required controls, use a safer alternative, minimise the data further or do not send the data.

**Status:** Business requirement selected. Provider register, data/destination matrix, legal transfer assessment, approval thresholds, contract clauses, retention rules, monitoring and tests remain to be specified and professionally validated. No production provider or transfer is authorised by this decision.

## DB-145 — Comprehensive cybersecurity vulnerability management

**Decision: Option 4 selected, with the owner's additional process, technical, people, third-party, metrics and small-business prioritisation requirements.**

NollyJolly will operate a continuous, risk-based vulnerability management programme covering its own assets, software, infrastructure, staff access and material third-party services.

### 1. Vulnerability severity and remediation deadlines

Use severity-based target remediation deadlines:

| Severity | Target remediation deadline |
|---|---:|
| Critical | Within 24–72 hours |
| High | Within 7 days |
| Medium | Within 30 days |
| Low | Within 90 days |

- The security workflow must record discovery time, severity, affected assets, owner, remediation plan, status, verification evidence and closure time.
- Critical issues require immediate triage and protective action while a permanent fix is prepared. The 24–72-hour window is a maximum target range, not permission to wait when active exploitation or serious exposure exists.
- Overdue findings automatically escalate to the business owner and remain visible until verified as fixed or formally risk-accepted.
- Risk acceptance must record the authorised decision-maker, reason, affected assets/data, compensating controls, expiry/recheck date and residual risk. Acceptance must be time-limited and reviewed; it does not erase the finding.
- Severity definitions and any stricter response deadlines must be documented and reviewed as the business grows.

### 2. Asset inventory and attack-surface visibility

Maintain a live, owner-controlled inventory of domains, DNS records, servers, applications, repositories, databases, storage buckets, admin tools, endpoints, service accounts, integrations, third-party services and responsible owners. Record environment, purpose, criticality, data classification, exposure, provider/location, dependencies and lifecycle status. Reconcile the inventory against cloud/provider accounts and deployment configuration regularly so unknown or abandoned assets are identified and retired safely.

### 3. Scanning, testing and disclosure

- Run automated vulnerability scanning across dependencies, application code, containers/build artefacts where used, infrastructure configuration, exposed services and web security configuration.
- Monitor security advisories and use a software bill of materials (SBOM) to identify affected components quickly.
- Pin and review dependency versions; use controlled, tested updates rather than blindly accepting unreviewed changes.
- Conduct penetration testing and independent security reviews before public launch and at least annually thereafter, plus after material architecture or exposure changes where risk warrants.
- Provide a public `security.txt` file and a monitored security-reporting email address. Publish clear, good-faith safe-harbour terms for researchers who follow the reporting policy and avoid accessing, altering or disclosing other people's data. The exact wording and legal scope require legal review.
- Track reports through acknowledgement, triage, remediation, researcher communication and closure without exposing sensitive details.

### 4. Secure development, secrets and deployment

- Scan commits and pull requests for API keys, passwords, tokens, certificates and other secrets; block merges/deployments when a secret is detected. Treat an exposed secret as compromised: revoke/rotate it promptly, investigate use and remove it safely from active code/history where appropriate.
- Rotate credentials on a documented schedule and immediately when compromise is suspected, a staff member with access leaves, or access scope materially changes. Prefer managed secret storage and short-lived credentials where supported.
- Generate and retain SBOMs for released software; pin dependency versions and monitor them for newly disclosed vulnerabilities.
- Use a web application firewall (WAF) and DDoS protection in front of public services, with rate limits and appropriate origin protection.
- Enforce security headers and strict TLS, including a carefully tested Content Security Policy (CSP) and HTTP Strict Transport Security (HSTS). Automated deployment checks must detect missing or weakened settings.
- Use staged deployments, health checks and a tested rollback procedure. A one-click rollback may be provided where technically safe; database migrations and irreversible data changes require separate backward-compatibility and recovery planning, not blind rollback.
- Keep encrypted offsite backups protected from ordinary production credentials and unauthorised alteration/deletion. Test restoration at least quarterly, in addition to the more frequent backup and recovery verification requirements elsewhere in this design.
- Keep production and non-production secrets separate; no secrets in browser code, source control or public repository history.

### 5. Incident readiness and legal response

Maintain a documented incident response plan with named roles and deputies, severity classification, contact paths, triage, containment/isolation steps, evidence preservation, recovery, internal escalation, customer communications and post-incident review. Rehearse the plan at least twice each year and record lessons and corrective actions.

The plan must include privacy and security incident assessment, including whether personal data was accessed, disclosed, altered, lost or made unavailable. Customer, regulator and other notifications must follow verified legal obligations and approved decision paths. Nepal's Privacy Act, 2075 and other applicable laws must be reviewed by qualified Nepal counsel to determine the actual notification duties, recipients, thresholds and deadlines; this design does not assume a specific statutory deadline.

### 6. Staff and third-party security

- Perform proportionate security due diligence on payment gateways, hosting, courier, email/messaging, analytics, AI and other material vendors. Assess security practices, access and data handling, subcontractors, incident notification terms, retention/deletion, audit evidence and exit arrangements.
- Keep a vendor risk register with approval, review date, residual risk and suspension/exit path.
- Provide phishing and secure-data-handling awareness training to all staff at onboarding and periodically thereafter, with completion records and practical refreshers.
- Use a formal offboarding checklist. Revoke application, repository, email, VPN, cloud, database, MFA/session, API and physical access promptly—target within hours of departure or access termination—and rotate shared/service credentials where the departing person could know or access them. Preserve required business records and audit evidence.

### 7. Owner-reviewed security metrics

Review at least monthly:
- Time to remediate by severity.
- Number of open critical findings.
- Percentage of overdue findings.
- Asset and vulnerability scan coverage.

Also retain trends, accepted risks, recurring causes, vendor findings, penetration-test remediation and backup restore-test outcomes so the owner can see whether security is improving rather than merely counting scans.

### 8. Small-business implementation priority

Prioritise in this order, while addressing any active critical threat immediately:

1. Automated vulnerability and dependency scanning with clear severity deadlines.
2. Secret scanning and secure credential rotation.
3. Protected offsite backups and verified restoration.
4. A practical, rehearsed incident response plan.
5. WAF/DDoS protection, TLS and security-header checks, asset inventory and staff offboarding controls.
6. Penetration testing and independent security review before launch, then at least annually.

### Governance and boundaries

Security automation may scan, alert, create tickets, block unsafe releases, apply approved protective controls and escalate overdue work. It must not silently accept risk, waive remediation deadlines, suppress findings or approve its own exceptions. High-impact service isolation or other disruptive action must follow a documented, proportionate emergency policy with authorised oversight and audit records.

**Status:** Business requirements selected. Exact severity scoring, tooling, scanning frequency, asset inventory source, safe-harbour wording, legal notification matrix, vendor assessment criteria, training schedule and operational ownership remain to be specified and validated. No production infrastructure or security settings are changed by this design decision.

## DB-146 — Advanced application and database access permission governance

**Decision: Option 4 selected.**

NollyJolly will use a granular, centrally governed permission system across application modules, database-facing operations, sensitive records, staff, owners, AI agents and external integrations.

### Required capabilities

- Define permissions by module, resource, action and scope rather than relying only on broad job titles. Actions may include view, create, edit, submit, approve, publish, export, delete, restore, configure and administer, as applicable.
- Support owner-managed custom roles built from approved permission sets, while retaining protected system roles and critical owner-only capabilities.
- Enforce least privilege and deny-by-default access. A role or job title alone must not grant access to unrelated modules, all customer records, financial data, security evidence or production infrastructure.
- Apply authorisation on the server and at the database boundary. UI hiding is not security. Supabase Row Level Security must protect exposed tables; server-side checks must validate the actor, requested action, record scope, current permission and relevant business rules.
- Define scope restrictions such as own records, assigned cases, assigned location, team, module, business-wide records and explicitly approved exceptional scope. Cross-module access must be explicitly granted and justified.
- Support temporary, purpose-bound access with an approver, scope, start/end time, reason and automatic expiry. Emergency/break-glass access must be time-limited, alerted and fully audited.
- Require approval workflows and separation of duties for sensitive operations, including refunds, financial postings, supplier payments, bank/payment configuration, bulk exports, permission changes, production access, data deletion/restoration and critical system configuration. The person requesting a consequential action must not approve their own request where separation is required.
- Require fresh authentication/MFA for designated sensitive actions, and revoke sessions or permissions promptly when access is removed or compromise is suspected.
- Maintain a permission catalogue, role-to-permission matrix, ownership, approval history, effective dates, change history and periodic access-review records. Alert on unusual privilege escalation, dormant privileged accounts and excessive access.
- Provide the owner with a clear access-review and approval dashboard that describes business permissions in understandable terms rather than exposing raw database internals.
- Keep individual identities for every human, AI agent, service and integration. No shared human administrator accounts. AI agents and integrations receive only explicitly approved, narrowly scoped permissions, with separate credentials, budgets, logs and revocation controls.
- Ensure AI agents cannot grant themselves permissions, change their own policy, approve their own high-impact actions, impersonate a human approver or bypass approval and separation-of-duty rules.
- Preserve protected audit records for grants, changes, denials, temporary elevation, approvals, expiry, revocation and sensitive access. Access to audit records must itself be permission-controlled and audited.
- Test permissions across roles, record ownership, locations, modules, API routes, direct database access, exports, background jobs, webhooks and AI identities. Include negative tests to prove that unauthorised access is denied.

### Governance and design boundaries

The business owner remains the highest business authority, but even owner access must use an individual strongly authenticated identity and auditable procedures. Where a legal, accounting, privacy or security control requires independent review, the application must not treat owner status as a substitute for that control.

The exact permission catalogue, system roles, custom-role limits, scope model, approval thresholds, access-review frequency, RLS policies and emergency procedures remain to be specified in the detailed design and tested before production use.

**Status:** Business requirement selected. No production roles, policies, database grants or application permissions are created or changed by this design decision.

## DB-147 — Comprehensive database resilience, corruption detection and recovery

**Decision: Option 4 selected.**

NollyJolly will use a comprehensive database resilience and recovery programme designed to restore trustworthy business records after database failure, accidental changes, corruption, provider outage, security incident or regional disruption.

### Required capabilities

- Maintain encrypted, independent backups of database data and required configuration, with backup access separated from ordinary production credentials and protected against unauthorised alteration or deletion.
- Use point-in-time recovery (PITR) where the selected Supabase plan and configuration support it. Verify actual retention, restore options, regional limitations, cost and recovery behaviour before relying on it. A backup or PITR feature must never be assumed available without verification.
- Preserve appropriate backups of related object storage and essential deployment/configuration artefacts so database records can be reconciled with product media, customer evidence, invoices and other stored files.
- Monitor database availability, replication/backup health where exposed by the provider, storage capacity, connection saturation, query failures, integrity constraints, unusual write patterns and recovery readiness. Alert responsible staff and the owner on actionable failures.
- Run automated integrity checks and domain-level reconciliation for orders, order items, payment attempts, verified payments, refunds, COD remittances, inventory ledger balances, reservations, supplier receipts, accounting entries and other critical linked records.
- Detect corruption, missing relationships, duplicate external events, inconsistent totals, invalid state transitions and unexpected gaps. Preserve evidence and quarantine affected workflows where necessary rather than silently rewriting records.
- Use transactional constraints, idempotency keys, append-only financial/inventory histories and outbox/reconciliation patterns to reduce partial updates and duplicate processing.
- Maintain documented recovery procedures with recovery priorities, responsible roles, provider contacts, credential access, decision points, communication steps and validation criteria.
- Provide a separate recovery environment or isolated restore target where feasible. Validate a restored copy before replacing or reconnecting production services.
- Require controlled restoration: identify the recovery point, assess data loss, preserve current evidence, obtain authorised approval, restore in isolation, run integrity and reconciliation checks, resolve discrepancies through audited correction/reversal procedures, and perform post-restore smoke tests before reopening workflows.
- Prevent a restore from unintentionally re-triggering payment captures, refunds, supplier payments, emails/SMS, order fulfilment, stock reservations or other external side effects. Reconcile provider state and use idempotency/outbox controls before resuming queued work.
- Maintain a recovery log recording incident, selected backup/recovery point, approvals, operators, actions, validation results, data-loss window, unresolved issues and service restoration decision.
- Conduct scheduled restore tests and disaster-recovery exercises, including provider outage and corruption scenarios. Record evidence, duration, gaps and corrective actions. Test the actual recovery path, not merely whether a backup file exists.
- Preserve legal holds, audit history and deletion/retention requirements during backup restoration. Reapply valid deletion suppression and access restrictions so restored data does not improperly resurrect records that should remain deleted or restricted.

### Recovery objectives and verification

The existing planning targets are **RPO of 1 hour** and **RTO of 8 hours**, but these are objectives, not guarantees. They must be measured in realistic restore exercises and checked against the selected provider plan, PITR availability, backup frequency, database size, storage recovery, staffing and cost. If the targets cannot be achieved affordably, the owner must approve realistic revised targets and understand the residual risk.

Quarterly restoration tests are required at minimum, alongside the more frequent backup verification and recovery checks established elsewhere in this design. Test records must identify what was restored, from where, how long it took, which integrity checks passed, and what needs correction.

### Governance and safety boundaries

No automated process may silently overwrite production data, discard conflicting financial/inventory history or declare recovery complete solely because a database starts successfully. High-impact production restoration requires authorised human approval and documented validation. AI may assist with diagnosis, runbook guidance and reconciliation summaries only within its permissions; it cannot approve a production restore or alter evidence.

**Status:** Business requirement selected. Backup/PITR provider capabilities, retention, schedules, recovery architecture, reconciliation rules, test cadence, RPO/RTO feasibility and operational ownership remain to be verified and specified. No production database, backup configuration or live system is changed by this design decision.

## DB-148 — Complete database schema evolution governance

**Decision: Option 4 selected.**

This decision confirms and strengthens the schema-change governance already approved under DB-122 (migration governance) and DB-134 (comprehensive schema-change governance). It is a consolidated requirement, not a separate competing migration process. The detailed design must implement one consistent migration lifecycle across all modules and environments.

### Required lifecycle

1. **Prepare:** Create a reviewed, version-controlled SQL migration with a unique ordered identifier, purpose, affected schemas/objects, dependencies, expected impact, data/backfill plan and author.
2. **Automated review:** Check SQL correctness, dependency ordering, naming/standards, security and grants, RLS coverage, destructive operations, lock/downtime risk, data volume impact and compatibility with the currently deployed application.
3. **Test:** Apply migrations to a disposable or resettable development database and the shared non-production environment. Run schema, data-integrity, RLS/permission, workflow, concurrency and performance tests relevant to the change.
4. **Stage:** Validate the release against a production-like schema and synthetic data. Confirm operational runbooks, monitoring, recovery plan and any required maintenance window.
5. **Prepare production:** Confirm a usable backup/recovery point and provider recovery capability. Identify whether the migration is reversible; define a forward-fix plan for changes that cannot safely be rolled back.
6. **Approve:** Require explicit authorised human approval before production migration. AI may draft, explain, test and recommend migrations but cannot approve or deploy production changes.
7. **Deploy safely:** Apply migrations through a controlled, authenticated deployment identity with least privilege. Prefer backward-compatible expand-and-contract changes so old and new application versions can coexist during rollout.
8. **Verify:** Check migration history, schema state, application health, critical workflows, permissions, data integrity, logs and monitoring after deployment.
9. **Recover:** If verification fails, stop further rollout and follow the approved rollback or forward-fix plan. Do not blindly reverse destructive changes or restore an old backup over newer valid transactions.
10. **Record:** Preserve author, reviewers, approvals, migration checksum/version, environment, start/end time, outcome, deployment identity, verification evidence and recovery actions in protected audit history.

### Additional controls

- Keep migration files in GitHub and never make undocumented manual production schema changes. Emergency manual changes must be authorised, logged and reconciled into a reviewed migration immediately afterwards.
- Maintain separate migration histories and credentials for development, staging and production.
- Use explicit dependency ordering and prevent concurrent conflicting migration runs.
- Require special review for destructive changes, large table rewrites, new exposed tables/views/functions, permission changes, data retention/deletion changes and changes affecting financial or inventory history.
- Use additive/backward-compatible migrations first; deploy application compatibility; migrate/backfill data in controlled batches; remove old structures only after verification and a separate approved release.
- Ensure migration execution is observable and safely resumable or fails clearly. Avoid assuming every SQL migration is transaction-safe or automatically reversible.
- Keep schema documentation, ERD, table catalogue, RLS matrix and API contracts aligned with the resulting schema.
- Block production deployment when critical migration, security, integrity or compatibility tests fail.

**Status:** Option 4 selected. This decision consolidates DB-122 and DB-134 into the single schema-evolution lifecycle; implementation details, migration tooling, approval roles, test gates and recovery runbooks remain to be specified and verified. No database schema or production environment is changed by this decision.

## DB-149 — Comprehensive database monitoring, observability and owner alerting

**Decision: Option 4 selected, with the owner's additional alert-design, monitoring, anomaly-detection, capacity, privacy, AI-assistance, response and small-business prioritisation requirements.**

NollyJolly will provide comprehensive database and business-service observability. Monitoring must help detect technical failures, security threats, capacity risks and failures that directly affect orders or revenue, while protecting the data contained in logs and dashboards.

### 1. Alert severity, routing and acknowledgement

Use four alert levels with configurable routing:

| Severity | Default notification route |
|---|---|
| Critical | Immediate call/SMS plus email |
| High | Telegram and email |
| Medium | Daily digest |
| Low | Weekly report |

- Critical alerts must bypass quiet hours. Quiet hours may apply only to low-severity notifications and other explicitly approved non-urgent alerts.
- If the owner has not acknowledged a critical alert within 15 minutes, escalate to a designated backup contact. The backup contact, channel, acknowledgement mechanism and on-call coverage must be configured and tested before relying on this escalation.
- Deduplicate and group repeated events by incident, affected service and root-cause fingerprint. Repeated signals update the same incident rather than sending hundreds of identical alerts. Escalate if severity, scope or duration increases.
- Every actionable alert must state what happened, severity, affected system/environment, time detected, business impact where known, relevant evidence and the first recommended safe action.
- Test alert channels monthly using clearly labelled synthetic alerts. Record delivery and acknowledgement results; a failed channel test must itself be escalated.
- Notification providers, delivery costs, regional availability and backup routing must be verified before production.

### 2. Database, security and infrastructure signals

Monitor, where the selected provider exposes reliable telemetry:

- Slow queries, query volume, missing or ineffective indexes, lock waits, deadlocks, query errors and resource-intensive operations.
- Connection pool utilisation, connection spikes, exhaustion, queueing and failed connections.
- Failed logins, authentication anomalies, failed queries, permission-denied events and repeated access-control failures.
- Unusual data access, including large exports, bulk customer-data reads, unusual access times, new or unexpected IP addresses/countries for privileged accounts and access outside normal role or workload patterns.
- Schema, database grant, RLS, role or permission changes outside an approved deployment or change window.
- Backup failures, restore-test failures, replication lag where applicable, storage growth and provider availability.
- Honeytoken access: any confirmed access to a correctly deployed decoy record or credential that no legitimate workflow should use is always Critical, triggers immediate containment triage and preserves evidence. Honeytokens must never contain real customer data or grant access to production resources.
- Correlate database signals with application-level checkout failures, order-write errors, payment callback failures, inventory reservation failures and other business-critical workflows. A database fault that stops orders is a business incident, not merely a technical metric.

### 3. Baselines and anomaly detection

- Establish normal operating baselines over an initial 2–4-week observation period, including traffic by hour/day, query and read/write volume, error rates, connection use and normal administrative activity.
- After baseline collection, flag meaningful deviations and sudden changes, such as a fivefold increase in reads against customer data, while accounting for workload, sample size and known campaigns.
- Provide a planned-event mode for sales, festivals and marketing campaigns. It may tune expected traffic/performance thresholds but must not disable security monitoring, access logging, honeytoken alerts or critical safeguards.
- Treat anomaly scores as indicators for investigation, not proof of wrongdoing. Keep thresholds explainable, configurable and reviewable; avoid automatic accusations or permanent restrictions based solely on an anomaly.

### 4. Capacity and business health

- Alert at 70%, 85% and 95% of applicable storage, memory and connection limits, using provider-supported metrics and clearly identifying the actual limit being measured.
- Produce a monthly capacity forecast showing observed growth, estimated time to capacity, uncertainty, likely bottlenecks and options such as optimisation, retention review or plan upgrade.
- Track database and business-service health together, including checkout completion/failure, order persistence errors, payment callback processing, stock reservation failures and delayed critical jobs.
- Define service response and recovery objectives for critical workflows and measure actual incident acknowledgement, mitigation, restoration and data recovery against them. Existing RPO/RTO targets remain subject to provider verification and recovery testing.

### 5. Monitoring privacy, integrity and access

- Mask or redact personal data, passwords, authentication tokens, API secrets, payment credentials and other sensitive fields from logs, traces, query samples and alert payloads. Do not log raw request bodies or full customer records by default.
- Use role-based access to monitoring dashboards and logs. Staff see only the operational and security information required for their responsibilities; highly restricted incident evidence remains separately controlled.
- Keep monitoring and security-event records append-only or otherwise integrity-protected, with copies stored separately from the primary production database and protected from ordinary production administrators.
- Use initial retention targets of 90 days for readily searchable (“hot”) monitoring logs and one year for archived logs, subject to legal, privacy, cost and incident-evidence requirements. The final retention schedule must be approved and documented; legal holds and required records take precedence over routine expiry.
- Protect monitoring platforms with MFA, least-privilege accounts, separate credentials, access reviews, audit logging and secure integration configuration. Monitoring systems themselves are high-value targets because they reveal the system's structure and activity.

### 6. AI-assisted incident explanations

- AI may summarise an incident in plain language, explain what changed, identify plausible causes, correlate permitted telemetry and suggest diagnostic or remediation steps.
- Send only masked, minimised telemetry and approved technical context to AI providers. Never send raw customer records, passwords, secrets, payment data or unrestricted production query results.
- Apply the approved provider/destination and data-classification rules from DB-106, DB-127 and DB-144. Provider fallback must not silently broaden data disclosure.
- AI recommendations are advisory. Any production configuration, permission, schema, data or infrastructure change requires the appropriate authorised human approval and controlled deployment process.
- Record the model/provider, permitted input scope, generated recommendation, reviewer decision and resulting action where appropriate, without retaining unnecessary sensitive prompt data.

### 7. Response runbooks and continuous improvement

- Maintain short, actionable runbooks for common events, including slow database/query degradation, storage pressure, connection exhaustion, failed backups/restores, suspected data exfiltration, unusual privileged access, honeytoken access and payment/order processing failures.
- Each runbook must state triage steps, safe containment options, escalation contacts, evidence to preserve, recovery/verification steps and actions that require approval.
- Conduct a documented post-incident review for every Critical alert/incident, recording root cause or current uncertainty, impact, timeline, corrective action, owner and due date. Avoid blame-focused reporting.
- Review alert quality quarterly to remove noisy or duplicate alerts, adjust thresholds, identify blind spots and confirm that escalation contacts and runbooks remain current.

### 8. Small-business implementation priority

Start with the highest-value controls:

1. Failed-backup and failed-restore-test alerts.
2. Storage and database connection thresholds.
3. Slow-query tracking and basic performance visibility.
4. Failed-login and unusual bulk-export/access alerts.
5. Honeytoken alerts with Critical severity.
6. A tested Critical alert path to the owner using SMS/call and email; Telegram may be used for High alerts and as an additional channel where reliable.
7. Checkout, order-write and payment-callback failure monitoring.
8. Runbooks, monthly channel tests and critical incident reviews.

Add baseline-driven anomaly detection and AI explanations after foundational monitoring, alert routing and incident handling operate reliably.

### Governance and implementation boundaries

Monitoring must not create a second uncontrolled repository of personal data or secrets. Provider telemetry availability, alert delivery guarantees, IP/country visibility, query insights, replication metrics, log export, immutability, retention and pricing must be verified for the selected Supabase, hosting, Cloudflare and notification plans. If a metric is unavailable, document the gap and implement a proportionate application-level alternative where possible.

**Status:** Business requirements selected. Exact thresholds, metrics, tools, providers, backup contact, runbooks, retention schedule, baseline tuning, legal review and operational ownership remain to be specified and validated. No production monitoring, alert channel or infrastructure setting is changed by this design decision.

## DB-150 — AI-recommended, human-approved database maintenance governance

**Decision: Option 4 selected, with the owner's additional maintenance safety, approval tiers, pre-change validation, maintenance-window, archival, recovery, capacity, AI-guardrail and reporting requirements.**

NollyJolly will use a risk-tiered maintenance model. AI may inspect permitted metadata, explain findings, recommend actions and prepare scripts or plans. It cannot independently approve or execute restricted maintenance, bypass change controls, or alter protected business records.

### 1. Three maintenance risk tiers

| Tier | Examples | Execution rule |
|---|---|---|
| Safe | Read-only health checks, statistics updates, routine VACUUM/ANALYZE where supported and appropriately configured, bounded cleanup of temporary files | May run automatically under tested, documented schedules and resource limits |
| Controlled | Index rebuilds/reindexing, partition changes, archival jobs, material configuration changes and other operations with meaningful locking or performance impact | Run only in an approved maintenance window after staging validation; notify owner/DBA and retain a change record |
| Restricted | Any operation that deletes, truncates, rewrites or materially changes orders, payments, refunds, inventory, customer, employee, accounting or other protected business records | Explicit approval, fresh MFA and a second authorised approver; AI must never execute independently |

- Classify operations by actual impact, not merely by SQL command name. A seemingly routine operation that can block checkout or alter business meaning must be elevated to the appropriate tier.
- Record the exact action/script and version, target environment and objects, requester, approvers, execution identity, start/end time, result, evidence and approval expiry.
- Approval is scoped to the exact reviewed change and expires after its defined window; material changes require new approval.
- Separate preparation, review, approval and execution privileges. No shared administrator identity.

### 2. Mandatory checks before changes

Before any Controlled or Restricted production maintenance:

- Create a fresh backup/snapshot where supported and verify that it is restorable. A backup success message alone is not proof of recoverability.
- Test the exact change on a staging copy using masked or synthetic data, recording results, duration, resource use and observed lock impact.
- Produce a dry-run or impact report showing affected tables/objects, estimated row/object counts, expected duration, lock level/impact, dependencies and customer/business workflows at risk.
- Prepare a written rollback or forward-recovery plan, including a clear stop/abort condition and maximum acceptable runtime.
- Confirm the maintenance window, freeze-period status, required approvals, monitoring coverage and named person responsible for stopping the job.
- If a reliable dry run, restore point or safe recovery method is not technically possible, document the limitation and require an explicit risk decision before proceeding; Restricted work must not proceed without its required safeguards.

### 3. Maintenance windows and automatic pause

- Choose low-traffic windows from measured traffic and workload data, not assumptions. Reassess windows as business patterns change.
- Configure freeze periods for major sales, campaigns, Nepal festivals such as Dashain and Tihar, month-end accounting close and tax deadlines. Emergency maintenance during a freeze requires explicit owner approval and a documented reason.
- Give customers advance notice for planned downtime when service interruption is expected, and communicate scope and expected availability honestly.
- Automatically pause or abort eligible maintenance when checkout errors, database CPU/resource use, connection pressure, lock waits or other agreed safety signals exceed tested thresholds.
- Do not automatically resume a paused high-risk job without checking its state and obtaining any required approval. Emergency maintenance must preserve evidence and follow the incident/change process.

### 4. What routine maintenance monitors and manages

- Tune VACUUM and ANALYZE settings per table, with special attention to high-churn tables such as carts, sessions and inventory/reservation records.
- Detect table/index bloat using documented, workload-appropriate thresholds.
- Review unused, duplicate, invalid and inefficient indexes. Do not drop or rebuild indexes solely from an AI recommendation; validate query coverage and workload impact first.
- Generate query optimisation recommendations from slow-query and workload evidence, then test proposed changes on staging.
- Detect long-running transactions and sessions that delay vacuuming, cleanup or other maintenance.
- Review database engine versions, extensions, configuration and security patches on a defined schedule; assess compatibility and provider-managed maintenance notices.
- Verify which controls are available under the selected Supabase/PostgreSQL plan. Use supported provider operations rather than assuming unrestricted host-level database access.

### 5. Archival, retention and cleanup

- Define retention rules by data category and purpose, consistent with applicable Nepal tax, accounting, consumer, employment, privacy and other legal requirements. Exact periods and legal bases require confirmation by a qualified Nepal accountant/lawyer.
- Prefer encrypted, access-controlled archival to appropriate lower-cost storage over deleting historical orders, accounting records, audit evidence or other records that must remain available.
- Preserve stable identifiers, relationships, provenance, timelines and retrieval capability for archived records. Archiving must not reactivate orders, payments, reservations, notifications or other completed operations.
- Use soft-delete or reversible deactivation where appropriate before any eligible hard deletion. Hard deletion requires expiry of the holding period, legal-hold checks, dependency checks and the appropriate approval.
- Schedule cleanup of expired sessions, abandoned carts and temporary data using bounded batches and a maximum row/object count per run. Monitor runtime and impact; do not run unbounded destructive jobs.
- Automatically exclude records under legal hold, dispute, complaint, investigation, recall, security incident or other preservation requirement from routine cleanup.
- Apply deletion/anonymisation rules consistently to replicas, exports, archives and backups as technically and legally required; document provider limitations and expiry behaviour.

### 6. Recovery and post-maintenance verification

- Enable point-in-time recovery where supported and affordable, and perform documented restore drills at least quarterly.
- Retain the pre-change backup/snapshot until the change has passed verification and the defined safety-retention period has elapsed.
- After maintenance, verify expected row/object counts, order totals, payment/refund totals, inventory balances and ledger consistency, relevant indexes/constraints, application health and a controlled checkout test.
- Compare before/after metrics and confirm that critical jobs, webhooks and scheduled tasks are healthy. Reconcile external payment/courier state where relevant before resuming affected workflows.
- Preserve an integrity-protected, append-only record of every maintenance recommendation, approval, script/version, execution, pause/abort, verification and recovery action outside the primary production database.
- If verification fails, stop further dependent work, preserve evidence, alert the owner and follow the approved rollback or forward-recovery plan. Never silently patch financial or inventory history.

### 7. Capacity management

- Alert at 70%, 85% and 95% of applicable storage and connection limits; include memory/resource limits where the provider exposes reliable metrics.
- Produce a monthly growth forecast covering database tables, indexes, archives, backups and object storage, with assumptions and uncertainty.
- Track table and index growth to identify emerging capacity pressure. Recommend optimisation, lawful archival, retention review or an appropriately sized plan upgrade before limits threaten checkout or recovery.
- Capacity recommendations are advisory; plan upgrades and paid commitments require authorised approval.

### 8. AI maintenance guardrails

- AI receives only schema metadata, database statistics, query plans and masked/minimised samples approved for the relevant data classification. It must not receive raw customer, employee, payment or credential data for routine maintenance analysis.
- Every recommendation must explain the observed issue, evidence, reason, expected benefit, risk, estimated impact, proposed steps, validation plan and rollback/recovery steps.
- A human may reject, edit or defer any recommendation. Record the decision and rationale; use rejected recommendations for controlled quality evaluation without feeding sensitive data into model training or external providers.
- AI-generated SQL must be reviewed, version-controlled, security-checked and tested on staging before any production execution.
- Enforce the approved AI provider/data-transfer rules and separate AI identities with least privilege. No self-granted permissions, approval bypass, or production execution of Restricted actions.

### 9. Reporting and continuous improvement

- Produce a monthly owner maintenance report covering jobs planned/run, approvals, outcomes, failures/aborts, space reclaimed, query/performance changes, capacity trends, restore-test status and outstanding risks/approvals.
- Conduct a documented post-incident review whenever maintenance causes or contributes to slowdown, downtime, data inconsistency or recovery work. Record cause, impact, timeline, corrective actions, owner and due date.
- Review risk tiers, thresholds, maintenance windows, freeze periods, scripts, provider capabilities and approval lists periodically and after material incidents.

### 10. Small-business implementation priority

Implement in this order:

1. Automated backups with verified restore tests.
2. Routine, bounded VACUUM/ANALYZE and read-only health checks.
3. The three-tier maintenance and approval model.
4. Measured maintenance windows, freeze periods and automatic pause safeguards.
5. Storage/connection alerts and table/index growth monitoring.
6. Staging tests, dry-run reports, explicit stop conditions and post-change verification.
7. AI-generated recommendations, bloat analysis and archival automation only after the foundational controls are operating reliably.

**Status:** Business requirements selected. Exact maintenance jobs, thresholds, windows, freeze calendars, approval identities, MFA enforcement, backup/restore capabilities, retention periods, legal requirements and provider-specific implementation remain to be specified and tested. No production maintenance job, database setting, backup configuration or data-retention action is changed by this design decision.

## DB-151 — Intelligent database, infrastructure and operating-cost governance

**Decision: Option 4 selected.**

NollyJolly will use central cost observability and optimisation across the database, hosting, storage, backups, AI providers, messaging, payments, courier integrations and other third-party services. Cost optimisation must not silently weaken security, privacy, data integrity, customer experience, recovery capability or service availability.

### 1. Cost visibility and allocation

- Maintain an inventory of paid services, plans, usage-based charges, renewal dates, billing currencies, contract commitments, quotas and responsible business owner.
- Attribute costs to service/provider and, where reliable usage data permits, environment, business module, workflow, AI agent, model/provider and business activity.
- Separate fixed, variable, one-time, committed and forecast costs. Distinguish actual invoices from estimates and forecasts.
- Report total operating cost and useful unit economics, including infrastructure/AI cost per order, per customer interaction, per AI task and per module where measurable.
- Avoid false precision: shared infrastructure costs must be allocated using documented assumptions and shown as estimated allocations rather than directly measured charges.
- Reconcile provider usage reports and invoices where available; identify currency conversion, tax, credits, refunds and billing-period differences.

### 2. Budgets, thresholds and owner alerts

- Allow the owner to configure monthly and, where useful, per-provider, per-environment, per-module and per-AI-agent budgets.
- Provide forecast alerts before a budget is exceeded, plus configurable threshold alerts (for example, 70%, 85% and 100% of budget) and unusual spending-spike alerts.
- Alert on unexpected usage growth, sudden token/request increases, storage/egress growth, backup cost changes, overage risk, plan quota pressure, failed billing and upcoming renewals.
- Alerts must show the provider/service, actual spend or usage, budget, forecast, billing period, likely driver and recommended safe next step.
- Provide a consolidated owner dashboard and scheduled monthly cost report with trends, forecasts, major changes, savings and unresolved risks.
- Verify provider billing-data availability, update frequency, alert capabilities and currency handling before relying on automated thresholds.

### 3. AI and third-party provider cost governance

- Track AI usage by provider, model, agent, task category, token/input-output usage where exposed, retries, fallback calls, latency and quality outcome.
- Set configurable per-agent and global AI spending limits, rate limits, task budgets and approval thresholds for unusually expensive workloads.
- Route eligible tasks among approved providers/models based on quality, security/data classification, privacy, availability, latency and total cost—not price alone.
- Prevent retry loops, duplicate requests and uncontrolled fallback chains; use idempotency, bounded retries, caching where safe and human escalation for repeated failures.
- Distinguish consumer subscriptions from API billing. Provider subscriptions do not imply included API credits or usage rights.
- Any new paid provider, plan, model, materially expanded API scope or spending commitment requires owner approval under the relevant procurement and security controls.

### 4. Cost optimisation recommendations

- Recommend database query/index optimisation, efficient connection pooling, appropriate caching, storage lifecycle policies, media compression/derivatives, sensible backup retention, and right-sized infrastructure based on measured workload.
- Identify unused resources, duplicate services, over-provisioning, unnecessary egress, expensive recurring jobs and low-value AI calls.
- Compare provider or plan alternatives using total cost of ownership, reliability, security, privacy, migration effort, support, data location, contractual terms and lock-in—not headline price alone.
- Show each recommendation's evidence, expected savings range, confidence, implementation cost, risks, customer/business impact and rollback plan.
- Test performance- or architecture-affecting changes in non-production and measure before/after results.
- Keep backup, restore, security monitoring, essential fraud controls and legally required records protected from cost-cutting actions.

### 5. Safe automated controls and human approval

- AI and automation may analyse costs, forecast usage, recommend optimisations, prepare configuration changes and apply only explicitly pre-approved, low-risk controls within documented limits.
- Do not automatically disable production databases, backups, security controls, monitoring, payment processing, customer notifications required for transactions, or other critical services merely to stay within budget.
- Do not automatically downgrade plans, delete data, shorten legally required retention, remove recovery points, change data regions or terminate providers.
- Paid upgrades, provider changes, material service reductions, contract commitments and changes that could affect availability, privacy, security or recovery require explicit authorised human approval.
- Emergency spend limits may pause or queue non-essential AI tasks and optional analytics jobs, with owner alerts and a safe manual fallback. Core order, payment, security and recovery workflows must follow separately approved continuity rules.
- Record recommendations, approvals/rejections, configuration changes, actual savings and any service impact in the audit history.

### 6. Forecasting and business-aware cost control

- Forecast monthly and annual spend using actual trends, seasonality, planned campaigns, expected order volume, storage growth, backup requirements and AI automation adoption.
- Provide low/base/high scenarios and clearly state assumptions and uncertainty.
- Compare operating cost with revenue, gross margin and contribution margin where reliable accounting data exists. Do not label revenue as profit or assume that increased automation automatically creates savings.
- Highlight when cost per order or customer interaction rises, when an AI workflow costs more than its business value, or when a provider's pricing changes materially.
- Keep financial reporting consistent with the accounting module; forecasts and allocations must not be posted as actual accounting transactions without authorised review.

### 7. Small-business implementation priority

1. Record all paid providers, plans, renewal dates and billing owners.
2. Set a consolidated monthly budget and basic provider-level usage alerts.
3. Monitor Supabase/database, VPS, Cloudflare R2/egress, backup and AI API spending.
4. Add AI-agent budgets, retry/fallback controls and cost-per-task visibility before broad automation is enabled.
5. Produce a monthly owner report and usage forecast.
6. Introduce automated optimisation recommendations and provider comparisons after reliable usage and invoice data are available.

**Status:** Business requirements selected. Exact budgets, alert thresholds, allocation formulas, provider telemetry, billing integrations, currencies, approval limits and automation permissions remain to be specified and verified. No paid plan, provider, budget, production setting or billing commitment is changed by this design decision.

## DB-152 — Intelligent database and application scaling governance

**Decision: Option 4 selected.**

NollyJolly will use measured, forecast-driven capacity management so the business can start with a cost-conscious architecture and grow without premature complexity. Scaling decisions must preserve security, data integrity, availability, recovery capability and predictable operating costs.

### 1. Continuous capacity and workload visibility

- Monitor database CPU/resource use where exposed, memory, storage, table/index growth, connection and pool utilisation, query latency, lock waits, transaction duration, cache effectiveness, background-job queues and application response times.
- Correlate infrastructure metrics with business signals: concurrent visitors, checkout attempts, successful orders, payment callbacks, inventory reservations, search traffic, media delivery and AI workloads.
- Establish normal workload baselines and forecast growth using actual trends, seasonality, campaigns, catalogue growth and expected automation usage.
- Provide low/base/high forecasts with assumptions, confidence and likely capacity bottlenecks. Identify when current capacity may become insufficient rather than waiting for an outage.
- Alert the owner at configurable thresholds and show the affected resource, current usage, forecast, likely impact and recommended action.

### 2. Optimise before adding infrastructure

- Investigate slow queries and query plans; add or adjust indexes only after workload testing and review.
- Use efficient pagination, selective queries, suitable connection pooling, bounded background jobs and caching only where data freshness and invalidation can be handled safely.
- Optimise images/media delivery and storage lifecycle policies without compromising evidence retention or product quality.
- Detect inefficient queries, N+1 patterns, excessive polling, duplicate jobs, unbounded exports and unnecessary AI requests.
- Test performance improvements in non-production and compare measured results before and after deployment.
- Do not use caching as the source of truth for stock, prices, payment status, permissions or other data requiring authoritative transactional validation.

### 3. Controlled scaling options

Evaluate scaling in a measured order, as justified by evidence:

1. Tune application queries, indexes, connection pools and background workloads.
2. Increase the existing database or VPS plan when the current plan is demonstrably constrained and the upgrade is cost-effective.
3. Separate or move suitable asynchronous workloads from customer-facing request paths.
4. Introduce caching for safe, frequently read data with explicit invalidation rules.
5. Consider read replicas for suitable read-heavy workloads only when supported by the selected provider and when replication lag and stale reads are acceptable.
6. Consider partitioning large/high-churn tables only after measuring a real need and testing query, retention, migration and operational consequences.
7. Reassess architecture boundaries only when sustained workload, team, reliability or isolation requirements justify the added complexity.

- Preserve the approved modular monolith and single PostgreSQL database direction unless evidence and a separately approved architecture review justify a change.
- Do not introduce microservices, Kubernetes, multiple databases or multi-region complexity merely in anticipation of hypothetical growth.
- Any proposed change must explain expected capacity benefit, cost, reliability, security, operational burden, migration effort, rollback and provider constraints.

### 4. Load, stress and capacity testing

- Maintain repeatable load tests for normal, peak and campaign traffic using synthetic or appropriately masked data.
- Test critical journeys, including catalogue browsing, search, cart, checkout, stock reservation, payment callback handling, order creation and staff operations.
- Include concurrency tests for last-unit stock reservations, simultaneous checkout, webhook retries and other contention-sensitive workflows.
- Define performance and capacity acceptance criteria from the approved service objectives; record test environment, workload assumptions, results and limitations.
- Run tests before major launches, material infrastructure changes and significant application/database releases. Avoid disruptive stress tests against production unless a separately approved, controlled test plan exists.
- Test graceful degradation and recovery when database connections, storage, external providers or background queues approach limits.

### 5. Scaling safeguards and approvals

- AI may analyse metrics, forecast capacity, compare plans and prepare tested configuration or migration proposals.
- AI must not independently purchase upgrades, change provider plans, modify production architecture, create new paid resources, alter database regions or execute risky schema changes.
- Paid upgrades and material scaling changes require explicit owner approval, cost forecast, security/privacy review and a documented implementation/rollback plan.
- Any scaling change affecting transaction consistency, read freshness, stock, payment processing, permissions, backups or recovery requires appropriate engineering review and automated tests.
- If capacity pressure threatens critical workflows, use documented safe degradation and owner escalation rather than silently dropping orders, payment events or inventory operations.

### 6. Cost-aware growth planning

- Include database, VPS, storage, CDN/egress, backups, observability, messaging, AI and integration costs in capacity forecasts.
- Show expected monthly cost at current, forecast and proposed capacity, including renewal/overage risks where known.
- Compare plan upgrades and alternatives by total cost of ownership, reliability, security, privacy, performance and migration burden—not headline price alone.
- Preserve independent backups, security controls, audit evidence and legally required records when optimising cost.
- Reconcile forecasts against actual invoices and revise assumptions monthly.

### 7. Small-business implementation priority

1. Establish baseline performance and capacity monitoring on the initial approved infrastructure.
2. Track storage, connections, slow queries, checkout/order failures and background-job health.
3. Run repeatable synthetic load and concurrency tests for critical commerce workflows.
4. Optimise queries, indexes, pooling, media delivery and safe caching based on measured evidence.
5. Forecast capacity and monthly costs; alert the owner before limits are reached.
6. Upgrade the existing plan only when evidence shows it is needed and the owner approves the cost.
7. Evaluate read replicas, partitioning or other advanced scaling only when measured workload justifies them.

**Status:** Business requirements selected. Exact metrics, thresholds, service objectives, load profiles, provider capabilities, upgrade triggers, budgets and scaling procedures remain to be specified and tested. No infrastructure, database plan, architecture or production setting is changed by this design decision.

## DB-153 — External service outage resilience and recovery

**Decision: Option 4 selected.**

NollyJolly will use a comprehensive resilience design for failures or degraded performance in Supabase, Cloudflare, payment gateways, courier services, messaging providers, AI providers and other external dependencies. The system must distinguish a confirmed business transaction from an uncertain or failed external interaction and recover without losing confirmed work or creating duplicate effects.

### 1. Dependency inventory and health monitoring

- Maintain an inventory of critical external services, their purpose, owner, environment, dependencies, status endpoints or health checks where available, support contacts, contractual limits and documented fallback.
- Classify dependencies by business criticality and identify which customer and staff workflows depend on each service.
- Monitor availability, latency, error rates, quota exhaustion, authentication failures, webhook delays and provider-reported incidents where telemetry is available.
- Distinguish provider outage, network failure, rate limiting, invalid credentials, customer error and NollyJolly application/database faults.
- Alert the appropriate staff/owner using the severity and escalation rules already approved; deduplicate repeated alerts and preserve incident history.

### 2. Safe retries, idempotency and durable queues

- Retry transient failures using bounded exponential backoff with jitter, provider-aware rate limits and maximum attempt/age limits.
- Do not endlessly retry permanent failures such as invalid requests, rejected credentials or unsupported operations.
- Use durable queues for work that can safely be deferred, with priority classes, visibility into pending/failed jobs, dead-letter handling and controlled replay.
- Use stable idempotency keys and unique event identifiers for orders, payment callbacks, refunds, stock reservations, notifications and other operations where duplicate execution would cause harm.
- Persist the business intent and processing state before attempting external side effects, using an outbox or equivalent reliable event-publication pattern where appropriate.
- A retry must reuse the original logical operation identity; it must not create a second order, payment, refund, stock movement or supplier commitment.
- Reconcile uncertain outcomes with the provider before retrying an operation that may already have succeeded.

### 3. Circuit breakers and graceful degradation

- Use circuit breakers or equivalent protective controls to stop repeatedly calling a dependency that is failing, while allowing controlled health checks and recovery.
- Apply timeouts, concurrency limits, bulkheads and rate limits so one failing provider cannot exhaust resources needed by checkout, order processing or other critical workflows.
- Define workflow-specific degraded modes. Examples:
  - If a courier API is unavailable, preserve the order and allow authorised staff to arrange dispatch manually.
  - If a messaging provider fails, retain the notification job and use an approved alternative channel where consent, policy and provider availability allow.
  - If an AI provider fails, queue or route eligible work to a pre-approved alternative model, or provide a manual workflow.
  - If a payment provider is unavailable, clearly show that payment is pending/unavailable and offer only approved alternatives; never mark an unpaid order as paid.
  - If map/geocoding services fail, allow a customer to enter or confirm an address manually.
- Do not degrade security, authorisation, data integrity, payment verification or customer privacy to keep a feature running.
- If the authoritative database is unavailable, do not claim that an uncommitted order, payment state or inventory reservation has succeeded. Provide a clear status and safe retry path.

### 4. Payment, order and inventory recovery

- Treat provider callbacks and status queries as untrusted until signature/authenticity, amount, currency, merchant reference and transaction state are verified.
- Persist received webhook events durably before acknowledging them where the provider protocol permits; safely handle duplicate, delayed, reordered and replayed events.
- Maintain distinct states for initiated, pending, confirmed, failed, expired, reversed and unknown outcomes as applicable to each provider's verified capabilities.
- For timeouts or ambiguous payment results, query/reconcile with the provider before inviting another payment attempt or changing order state.
- Preserve confirmed orders and immutable order-item snapshots. Do not silently discard them because a downstream service is unavailable.
- Inventory reservation and release must remain atomic and idempotent. A courier or messaging outage must not release stock for a valid confirmed order.
- Reconcile orders, payment transactions, refunds, COD collections/remittances and stock movements after an incident; discrepancies enter a controlled investigation queue.
- Human approval remains required for refunds and other financial actions already designated as approval-controlled.

### 5. Provider failover and data boundaries

- Use an alternative provider only where the workflow supports it, the alternative is already approved and configured, and security, privacy, legal, quality and cost requirements are met.
- Failover must not change payment recipient, merchant identity, currency, amount, customer terms or data destination without explicit approval and appropriate verification.
- For AI routing, follow the approved multi-provider and data-classification rules: only send information to providers approved for that classification and purpose.
- Do not automatically fail over to an unreviewed provider, unapproved region or lower-security service.
- Keep provider credentials separate by environment and service; support revocation and emergency disablement.
- Record which provider handled each attempt and the reason for fallback, without exposing secrets or unnecessary personal data in logs.

### 6. Recovery and reconciliation procedure

- Each critical dependency must have a documented runbook: detection, owner, impact, safe degraded mode, provider contact, recovery checks, backlog processing, reconciliation and closure criteria.
- On recovery, restore traffic gradually; verify health and capacity before draining queues at normal speed.
- Process backlogs with rate limits and ordering rules where business sequence matters. Prevent old events from overwriting newer authoritative state.
- Reconcile all uncertain payments, orders, refunds, COD settlements, inventory reservations and courier events before closing a material incident.
- Preserve incident timeline, provider evidence, decisions, retries, failed jobs, reconciliation results and corrective actions in protected audit records.
- Conduct a post-incident review for material outages and update runbooks, monitoring and tests.

### 7. Customer and staff communication

- Show accurate, plain-language statuses such as pending confirmation, temporarily unavailable or awaiting courier update; do not claim success without authoritative confirmation.
- Notify customers only when the event is meaningful and the channel is permitted; avoid duplicate messages during retries and recovery.
- Give staff a clear exception queue with affected records, last known state, safe next action and escalation route.
- Do not expose internal provider credentials, security details or another customer's information in outage messages.
- Provide a manual support route for critical customer issues when self-service features are unavailable.

### 8. Testing and operational readiness

- Test simulated provider timeouts, outages, rate limits, invalid responses, duplicate and delayed webhooks, queue backlog, circuit-breaker opening/closing, credential revocation and recovery.
- Test uncertain payment outcomes and duplicate callback handling without using real customer payments.
- Test that no confirmed order, payment event or stock movement is lost or duplicated during retry and recovery scenarios.
- Use provider sandboxes and synthetic data; production fault-injection requires a separately approved, tightly controlled plan.
- Review provider failover eligibility, limits, costs and data-processing terms before enabling it.
- Align outage recovery targets with the approved availability and disaster-recovery objectives; do not promise an SLA that providers or the current plan do not guarantee.

### 9. Small-business implementation priority

1. Document critical dependencies and manual fallback procedures.
2. Implement bounded retries, idempotency and durable handling for orders, payment events and inventory operations.
3. Add webhook verification, duplicate/replay protection and payment/order reconciliation.
4. Add monitoring, alerts, staff exception queues and clear customer-facing pending states.
5. Add circuit breakers, queue controls and safe degraded modes for each critical integration.
6. Enable provider failover only after security, privacy, cost and operational verification.
7. Run outage and recovery exercises before launch and after material integration changes.

**Status:** Business requirements selected. Exact service inventory, provider-specific protocols, queue technology, retry limits, circuit-breaker thresholds, fallback eligibility, runbooks, recovery targets and alert routing remain to be specified and tested. No live provider, database, payment or production setting is changed by this design decision.

## DB-154 — Intelligent scheduled jobs and background-work orchestration

**Decision: Option 4 selected.**

NollyJolly will use a central, observable job-orchestration design for scheduled tasks, asynchronous workflows and routine maintenance. Jobs must be reliable, prioritised, cost-aware, recoverable and governed by the same security and approval boundaries as interactive operations.

### 1. Central job catalogue and ownership

- Maintain a documented catalogue of scheduled and background jobs, including purpose, owning module, business criticality, trigger, schedule, expected duration, dependencies, required permissions, data classification, retry policy, cost profile and failure procedure.
- Classify jobs by priority, at minimum: critical commerce, high-priority operational, standard, and non-essential/best-effort.
- Examples include payment and order event processing, inventory reservation expiry, customer notifications, supplier document reminders, scheduled reports, analytics refreshes, data-quality checks, backups and routine maintenance.
- Each job must have an accountable module or operational owner and an identified escalation route.
- Keep schedule configuration and job execution history separate from the business records being processed.

### 2. Scheduling and dependency management

- Support one-time, recurring, event-triggered and condition-triggered jobs with explicit time zone, calendar, start/end, pause and expiry semantics.
- Use the approved UTC event-time strategy and Asia/Kathmandu for Nepal-local schedules; preserve daylight-saving and jurisdictional calendar handling for future regions.
- Express dependencies and ordering requirements explicitly. A dependent task must not run as if its prerequisite succeeded when that prerequisite is still pending or failed.
- Prevent overlapping executions where concurrent runs could cause duplicate or conflicting work. Use distributed coordination or database-backed claiming appropriate to the chosen job technology.
- Use bounded concurrency and workload limits so a report, bulk export or AI batch cannot starve checkout, payment, inventory or security workflows.
- Allow authorised operators to pause, resume, cancel or reschedule eligible jobs with an audit record and a clear impact preview.

### 3. Reliable execution and recovery

- Persist job intent and execution state durably; do not rely solely on an in-memory timer or a process that may restart.
- Use unique job identifiers, idempotency keys, safe checkpoints and atomic state transitions where appropriate.
- Record queued, claimed, running, succeeded, retrying, failed, cancelled, expired and dead-letter states as applicable.
- Apply job-specific timeouts, bounded retries, exponential backoff with jitter and maximum age/attempt limits.
- Separate transient failures from permanent failures; route exhausted or ambiguous jobs to a monitored exception/dead-letter queue.
- Support controlled replay after investigation. Replaying a job must not duplicate an order, payment, refund, stock movement, supplier commitment or customer message.
- Preserve ordering for event streams and business processes where later events depend on earlier events.
- Provide safe shutdown and restart behaviour so in-progress work can be recovered without falsely marking it complete.

### 4. Priority and resource governance

- Reserve capacity for critical commerce, payment, inventory, security and recovery jobs.
- Apply configurable queue concurrency, per-module quotas, rate limits, execution time limits and resource budgets.
- Defer or slow non-essential work during traffic peaks, campaigns, checkout pressure, provider outages, month-end or other approved freeze windows.
- Prevent low-priority bulk tasks from blocking critical work; use fair scheduling within priority classes to avoid permanent starvation.
- Permit emergency priority changes only to authorised people, with reason, duration and audit history.
- Never silently discard a critical event because a queue is full or a resource limit is reached; alert and apply a documented safe fallback.

### 5. Job monitoring and owner visibility

- Provide an operational view of queue depth, oldest pending job, running jobs, success/failure rates, retry counts, execution duration, resource use, provider dependency and estimated cost.
- Alert on critical job failure, unusual backlog, repeated retries, missed schedules, stuck jobs, excessive runtime, duplicate suppression and dead-letter growth.
- Include job name/ID, priority, environment, affected module or business reference, failure category, last attempt, evidence and safe next action in alerts; mask secrets and sensitive customer data.
- Provide searchable execution history and protected audit records for manual interventions, configuration changes, replay and cancellation.
- Track job service objectives and trends; distinguish a delayed job from a failed business transaction.

### 6. AI-assisted scheduling and operations

- AI may analyse workload patterns, recommend schedules, identify dependencies, forecast queue demand, explain failures and prepare job configuration changes.
- AI may recommend lower-cost execution windows for non-critical work and suggest resource or retry adjustments.
- AI cannot grant itself permissions, increase its budget, remove approval requirements, disable monitoring or change production schedules outside explicitly authorised low-risk rules.
- Production changes to critical job definitions, permissions, priorities, financial workflows or destructive maintenance require authorised human approval and audit.
- AI-generated job code or SQL must be reviewed, tested in non-production and released through the approved migration/deployment process.
- AI provider outages must not stop essential non-AI jobs; eligible AI tasks can be queued, safely routed to an approved provider or handled manually.

### 7. Security, privacy and approvals

- Run jobs under dedicated least-privilege service identities; do not use shared human accounts or expose privileged credentials to job payloads.
- Re-check authorisation at execution time for sensitive actions; a queued request must not preserve obsolete permissions after access is revoked.
- Validate job payloads and treat external events and uploaded content as untrusted input.
- Restrict access to job payloads, logs and outputs according to data classification; avoid copying full customer, employee or financial records into general-purpose queues.
- Require human approval for financial transfers, refunds, supplier commitments, privileged access changes, destructive data operations and other protected actions already identified in this design.
- Separate transactional messages from promotional communications and enforce consent and customer preferences at send time.

### 8. Maintenance windows and operational safeguards

- Coordinate database maintenance, backups, archival, index operations, bulk imports/exports and other resource-intensive jobs with the approved maintenance and freeze-window policy.
- Check current system health and business activity before starting eligible maintenance; pause or abort safely if checkout, database pressure, locks or error rates exceed approved limits.
- Require pre-change backup/restore validation, dry-run evidence, impact estimates and approvals for controlled or restricted maintenance.
- Do not run destructive cleanup against orders, payments, refunds, inventory, accounting or legally retained records as an unattended routine job.
- Ensure scheduled backups and restore verification are monitored as critical recovery workflows, not ordinary disposable jobs.

### 9. Small-business implementation priority

1. Catalogue all essential jobs and assign priorities, owners and failure procedures.
2. Implement durable queueing, idempotent execution and bounded retries for orders, payments, inventory and notifications.
3. Add job monitoring, backlog/failure alerts and a simple owner/staff exception view.
4. Add concurrency limits, dependency handling, safe replay and dead-letter recovery.
5. Schedule routine reports, reminders, analytics and maintenance around business workload.
6. Add cost forecasts and AI-assisted schedule recommendations after reliable operational telemetry exists.
7. Test restart, outage, duplicate execution, permission revocation, queue backlog and recovery before launch.

**Status:** Business requirements selected. Exact scheduler/queue technology, job catalogue, priority thresholds, concurrency limits, schedules, retry policies, service objectives, alert routing and provider capabilities remain to be specified and tested. No scheduler, database job, production task or live system is created or changed by this design decision.

## DB-155 — Intelligent financial reconciliation and discrepancy management

**Decision: Option 4 selected.**

NollyJolly will provide a controlled financial reconciliation capability that compares business transactions with payment-provider, bank, courier/COD and accounting records. The system should detect mismatches early, preserve evidence and make investigation straightforward. Automated matching and AI explanations are advisory; financial corrections and other protected actions remain subject to authorised human approval.

### 1. Reconciliation scope and authoritative records

- Reconcile customer orders, order totals, discounts, taxes, delivery charges, payment attempts, successful/failed/reversed transactions, refunds, bank settlements, COD collections/remittances, supplier payments, fees and accounting journal entries.
- Maintain clear distinctions between an order, a payment attempt, a provider transaction, a settlement/payout, a bank statement entry and an accounting posting. These are related records, not interchangeable statuses.
- Record source system, provider reference, merchant reference, currency, amount, event/settlement date, received/imported date, status and evidence provenance for each reconciliation item.
- Preserve immutable transaction and order snapshots. Correct accounting errors through authorised reversing/adjusting entries rather than silently editing posted financial history.
- Define the authoritative source for each financial fact and the point at which it is considered confirmed. A provider callback alone must not be treated as verified settlement into the business bank account.

### 2. Automated matching and reconciliation

- Match records using reliable identifiers first, including internal order/payment IDs, provider transaction references, merchant references, payout/settlement IDs and bank statement references.
- Where exact identifiers are unavailable, use controlled secondary matching based on amount, currency, dates, fees and counterparty, with a visible confidence score and explanation.
- Support one-to-one, one-to-many and many-to-one matches where legitimate, such as a settlement containing multiple payments or a payment covering permitted grouped items.
- Detect duplicates, missing records, partial settlements, unexpected fees, amount/currency differences, timing differences, reversals, chargebacks, repeated callbacks and unmatched bank credits/debits.
- Do not force a match solely because amounts are equal. Ambiguous or low-confidence matches must enter an exception queue for staff review.
- Preserve the matching rule/version, evidence, confidence, reviewer decision and timestamp so results can be reproduced and audited.

### 3. Reconciliation workflows and schedules

- Support event-triggered checks for incoming payment callbacks and scheduled reconciliation for provider settlements, bank statements, COD remittances and accounting periods.
- Provide configurable daily operational reconciliation and more detailed period-end checks, with time zones and cut-off rules explicitly defined.
- Track each reconciliation run through states such as queued, running, completed, completed with exceptions, failed, reviewed and closed.
- Make runs idempotent and safe to repeat; rerunning a statement or provider file must not create duplicate transactions or journal entries.
- Support secure imports and provider APIs where available, with manual statement upload or controlled entry as a fallback.
- Retain the original source file or provider evidence securely where permitted, together with import metadata, checksum, parser/version and row-level processing results.

### 4. Exception management and investigation

- Create a central exception queue grouped by severity, age, value, financial exposure, source and affected module.
- Examples include payment received but order not marked paid, order marked paid without verified provider transaction, duplicate charge, missing settlement, unexpected bank amount, COD shortfall, refund not reflected, unexplained fee and accounting mismatch.
- Show authorised reviewers the relevant order/payment/settlement/bank/accounting references, evidence, timeline, matching explanation and safe next steps.
- Assign owners, due dates, investigation notes, evidence attachments, escalation and resolution outcomes.
- Distinguish timing differences and provider delays from genuine discrepancies; do not label an unresolved difference as fraud or wrongdoing without evidence.
- Escalate high-value, repeated, aged or potentially fraudulent discrepancies according to owner-approved thresholds.
- Preserve the complete investigation and decision history, including dismissed exceptions and reasons.

### 5. AI assistance and human financial control

- AI may summarise discrepancies, explain likely causes, compare masked records, suggest candidate matches, identify unusual patterns and draft investigation notes.
- AI must show the evidence and uncertainty behind each recommendation; it must not invent transaction references or claim that a payment settled without authoritative evidence.
- AI may auto-classify or auto-match only narrowly defined, tested, high-confidence cases under owner-approved rules, with full traceability and a reversible reconciliation decision where appropriate.
- AI cannot independently issue refunds, transfer funds, alter bank details, write off balances, approve supplier payments, change posted accounting entries or close material/high-risk exceptions.
- Financial corrections, write-offs, refunds and other protected actions require authorised human approval, fresh verification where required and an audit record.
- Separate the ability to view a reconciliation report from the authority to approve or execute financial corrections.

### 6. Reports and owner visibility

- Provide dashboards for matched/unmatched totals, pending settlements, bank differences, COD outstanding, refunds pending, fees, duplicate candidates, exception age and period-end reconciliation status.
- Provide drill-down from summary totals to the underlying order, provider transaction, settlement, bank entry and journal references, subject to permissions.
- Distinguish confirmed, pending, estimated and disputed amounts. Show currency and reporting period clearly.
- Support daily, weekly and monthly summaries and accountant-ready exports with source references and reconciliation status.
- Show reconciliation completeness, unresolved exposure, oldest exception, time to resolution and repeat discrepancy patterns.
- Mask sensitive bank/customer details in general dashboards and exports; apply least-privilege access and audit all sensitive views and downloads.

### 7. COD and courier reconciliation

- Compare COD orders and shipment delivery evidence with courier collection reports, remittance statements, bank deposits and expected amounts.
- Track delivered-but-not-yet-remitted, partially remitted, short-paid, overpaid, disputed, returned and failed-delivery cases separately.
- Account for agreed courier fees, delivery charges, returns and other documented adjustments without silently netting unexplained differences.
- Reconcile at shipment and order level so split shipments do not create false matches or duplicate collection expectations.
- Require evidence and authorised review before closing COD shortages or recording write-offs.

### 8. Security, integrity and retention

- Use dedicated least-privilege identities for provider imports and reconciliation jobs; protect credentials and separate sandbox from production.
- Verify provider signatures and file provenance where supported; validate imported data and protect against replay, malformed files and duplicate imports.
- Encrypt sensitive evidence, restrict access by financial role, log access/export and avoid storing unnecessary bank or payment credentials.
- Preserve original evidence and reconciliation history according to a professionally validated Nepal accounting, tax, legal and privacy retention schedule.
- Apply legal holds and backup-expiry controls; archive rather than delete records required for financial audit.
- Record every manual match, override, approval, correction and closure with actor, time, reason and before/after references.

### 9. Small-business implementation priority

1. Establish reliable order/payment/provider identifiers and transaction status history.
2. Build daily reconciliation for payment transactions and provider settlements.
3. Add secure bank statement import and controlled matching.
4. Add COD courier remittance and refund reconciliation.
5. Introduce a staff exception queue, evidence and approval workflow.
6. Add owner dashboards, accountant exports and period-end controls.
7. Introduce AI-assisted explanations and candidate matching only after rules and source data are reliable.

**Status:** Business requirements selected. Exact source-of-truth rules, matching keys and tolerances, provider/bank data access, COD formats, schedules, escalation thresholds, approval limits, accounting mappings and retention periods remain to be specified and validated. Nepal accounting, tax, banking, payment-provider and privacy requirements require qualified professional/provider verification. No live financial integration, account, transaction or production system is changed by this design decision.

## DB-156 — Intelligent business reporting, dashboards and data exports

**Decision: Option 4 selected.**

NollyJolly will provide a governed reporting and export capability across approved business modules. Reports should help the owner and authorised staff understand performance, identify exceptions and make informed decisions without exposing data beyond their permissions or treating estimates as confirmed financial facts.

### 1. Central reporting catalogue

- Maintain a catalogue of standard and custom reports with a clear purpose, business owner, source modules, metric definitions, refresh frequency, data classification, permitted audiences and export formats.
- Cover sales, orders, customers, products, inventory, suppliers, purchasing, delivery, returns, refunds, payments, COD, accounting, expenses, cash flow, profitability, marketing, staff operations, projects, compliance, security and AI operations as those modules are implemented.
- Define each metric consistently, including numerator/denominator, date basis, currency, tax treatment, exclusions, time zone, refresh time and source-of-truth.
- Distinguish gross sales, net sales, collected cash, recognised revenue, refunds, taxes, costs, gross profit and net profit; never present them as interchangeable measures.
- Label every value as actual, pending, estimated, forecast or reconciled where relevant. Show data freshness and known limitations.

### 2. Custom dashboards and analysis

- Allow authorised users to create dashboards from approved datasets, widgets, filters, date ranges, comparisons, groupings and drill-down paths.
- Support owner-level business overview and role-specific operational dashboards without granting access to underlying restricted records.
- Provide comparisons across periods, products, categories, channels, suppliers, campaigns, locations and other approved dimensions.
- Allow users to save personal or shared dashboard layouts according to role permissions.
- Ensure dashboard totals can be traced to authorised source records and metric definitions.
- Apply consistent currency conversion and display source currency, exchange-rate date and conversion method when reporting across NPR, INR, USD or future currencies.

### 3. Scheduled and event-driven reports

- Support on-demand, recurring and event-triggered reports with configurable recipients, schedule, time zone, format and delivery channel.
- Provide daily operational summaries, weekly performance reports, monthly management reports and period-end accountant-ready outputs where appropriate.
- Use the approved durable job orchestration, priority controls, retry policies and delivery tracking for scheduled reports.
- Prevent duplicate deliveries during retries; record generated report version, execution time, data cutoff and delivery status.
- Allow authorised users to pause, resume, reschedule or cancel report subscriptions with an audit trail.
- Avoid sending sensitive report attachments through unapproved channels; use access-controlled, expiring links where appropriate.

### 4. AI-assisted reporting and business intelligence

- AI may summarise report findings, explain trends, identify anomalies, compare periods, suggest likely causes and produce plain-language answers from approved datasets.
- AI may prepare forecasts and scenarios for sales, inventory, cash flow, supplier performance, marketing returns and operational workload.
- Every AI-generated insight must identify its reporting period, data freshness, relevant evidence, assumptions, uncertainty and whether it is an observation, estimate or recommendation.
- AI must not invent missing data, present correlation as proven causation or disguise incomplete reconciliation.
- AI must respect the user's existing permissions and data classification; natural-language questions must use approved reporting interfaces, not unrestricted SQL or privileged database access.
- AI recommendations remain advisory. It cannot approve spending, refunds, accounting corrections, staffing decisions, legal/tax filings or other protected actions.
- Record model/provider, report/data version and relevant generation metadata for material AI-generated reports, while avoiding unnecessary retention of sensitive prompts or data.

### 5. Export formats and controlled delivery

- Support practical formats such as CSV, Excel-compatible spreadsheets and PDF, with machine-readable exports where a documented integration requires them.
- Provide preview, filters, selected columns, date range, row counts and data classification before generating an export.
- Use asynchronous jobs for large reports, with progress, expiry and safe cancellation.
- Store exports in private storage; use short-lived, revocable links and enforce access checks at download time.
- Apply field minimisation, masking, watermarking where appropriate, volume limits and export rate limits.
- Log who requested, approved, generated, viewed, downloaded, shared or revoked an export, including purpose and scope where required.
- Prevent public bucket exposure and do not place confidential export files in public website directories or source control.
- Respect retention schedules and legal holds; automatically expire temporary export copies only when permitted.

### 6. Permissions, approvals and privacy

- Enforce role, module, resource and field-level access in the reporting service and at the data source; hiding a dashboard widget is not an authorisation control.
- Provide aggregated or de-identified views by default where individual-level details are not needed.
- Require additional approval for sensitive bulk exports, financial statements, payroll/personnel reports, customer-level datasets and security/audit evidence according to an owner-approved permission matrix.
- Separate permission to view a report from permission to export its underlying records.
- Restrict report subscriptions and recipients; re-check access when a scheduled report is generated and delivered, not only when the subscription was created.
- Record access, export approvals, denials, downloads and exceptional overrides in protected audit history.
- Apply customer privacy preferences, employee confidentiality, data retention, legal holds and cross-border data rules already approved in this design.

### 7. Data quality, performance and reliability

- Use documented reporting views, controlled read models or other approved query interfaces rather than allowing arbitrary dashboard queries against operational tables.
- Keep heavy analytics and large exports from degrading checkout, payment, inventory and other critical transactional workloads.
- Use bounded query time, pagination, concurrency limits, caching with clear freshness rules and asynchronous generation for expensive reports.
- Display whether a report is live, cached, delayed or based on a defined historical snapshot.
- Monitor report latency, failures, queue depth, storage, export volume and resource cost.
- Validate key financial and inventory totals against reconciled source records; flag data-quality issues instead of silently presenting misleading totals.
- Test role access, row/field masking, export security, large datasets, scheduled delivery, retries and report consistency.

### 8. Small-business implementation priority

1. Define trusted metrics and build essential owner dashboards for orders, sales, inventory, payments, COD and exceptions.
2. Add role-based staff reports and reliable date/currency definitions.
3. Implement scheduled daily/weekly/monthly reports using the central job system.
4. Add secure CSV/Excel/PDF exports with audit history and expiring access.
5. Add cross-module profitability, supplier, marketing and operational analysis as source data becomes reliable.
6. Introduce AI summaries, anomaly explanations and forecasts after metric definitions and data quality are validated.
7. Add custom dashboard building and advanced analytics as actual business needs justify them.

**Status:** Business requirements selected. Exact report catalogue, metric definitions, data models/views, dashboard permissions, export approval thresholds, formats, schedules, retention periods, refresh objectives and AI evaluation criteria remain to be specified and tested. Nepal accounting, tax, employment, privacy and record-retention requirements require qualified professional validation. No report service, export, dashboard or production data access is created or changed by this design decision.

## DB-157 — Comprehensive audit and compliance evidence management

**Decision: Option 4 selected.**

NollyJolly will maintain a central, protected audit and compliance evidence capability across business modules, infrastructure, staff activity, integrations and AI agents. Records must support accountability, investigation, legal and professional review, and reliable reconstruction of important events without exposing unnecessary personal or confidential information.

### 1. Audit event coverage

- Record security-relevant and business-significant actions, including authentication and session events, access grants/denials, permission changes, customer-data access/export, product and price changes, order/payment/refund actions, inventory movements, supplier and purchase-order decisions, accounting entries, staff/HR actions, configuration changes, approvals, migrations, maintenance, AI tasks and external integrations.
- Capture actor identity and actor type: customer, staff member, owner, service identity, integration or AI agent; include the effective user or delegated authority where an agent acts on a human-approved request.
- Record event time in UTC, correlation/request/job identifiers, environment, affected entity and stable reference, action/outcome, reason or approval reference where relevant, and source system.
- For important changes, preserve before/after values or a safe structured difference, excluding secrets and masking or minimising sensitive fields.
- Distinguish an attempted action, a denied action, an accepted request, a committed transaction and a completed external side effect. A log entry that a request was accepted is not proof that the business operation completed.
- Include provider/webhook references and evidence provenance where they help reconstruct a transaction or incident.

### 2. Integrity and tamper resistance

- Treat audit events as append-only through ordinary application and staff interfaces; users must not be able to edit or delete historical audit events.
- Restrict database-level and infrastructure-level audit access to separately authorised technical roles, with changes themselves audited and independently monitored.
- Use integrity controls such as cryptographic chaining or signed batches where appropriate, and protect copies in an independent storage/account boundary where supported.
- Monitor gaps, unexpected sequence changes, disabled logging, unusual audit access and attempts to alter or remove evidence.
- Do not claim that a hash chain alone makes logs impossible to tamper with; protect signing keys, permissions, storage and verification procedures separately.
- Ensure audit logging failures for critical operations cause a safe, documented response rather than silently proceeding without required evidence.

### 3. Evidence attachments and provenance

- Allow authorised users to attach relevant supporting documents, statements, screenshots, provider notices, approvals and investigation files to a business event or case.
- Store evidence in private, access-controlled object storage with encryption, malware scanning, content validation, checksums, upload metadata and version history where appropriate.
- Record who supplied or collected evidence, when it was received, its source, associated case/transaction, verification status and any transformations.
- Preserve original evidence where legally and operationally required; label generated summaries, redactions and derived copies so they cannot be mistaken for originals.
- Prevent public sharing by default; use scoped, expiring access and log views, downloads, exports and revocations.
- Avoid collecting unrelated personal information or retaining sensitive evidence beyond a justified purpose and approved schedule.

### 4. Search, timelines and investigation

- Provide authorised search and filters by time range, actor, role, module, action, entity reference, outcome, severity, approval, integration and incident/case.
- Present a chronological timeline for important records, including creation, edits, status transitions, approvals, external events, archive/restore and relevant access history.
- Correlate events across order, payment, inventory, shipment, refund, accounting, supplier and customer-support workflows without merging distinct records or implying causation where none is established.
- Support investigation cases with owner, assigned reviewer, issue classification, timeline, evidence, findings, corrective actions, resolution and closure approval.
- Preserve the distinction between raw events, system-generated interpretations, AI summaries and human conclusions.
- Restrict searches and drill-downs to the user's current permissions; search must not become a route around row- or field-level access controls.

### 5. Approval and accountability evidence

- Link approval-controlled actions to the request, approver identity, permission at the time, decision, reason, timestamp, relevant evidence and executed result.
- Record rejected, expired, withdrawn and delegated approvals as well as successful approvals.
- Preserve separation of duties where required; the requester must not be able to fabricate or alter the approval record for their own protected action.
- Require fresh authentication or additional verification for high-impact actions according to the approved security and access model.
- Keep AI recommendation, human review, approval and final execution as separate auditable stages.
- An approval record does not override law, policy, financial limits or provider verification requirements.

### 6. AI and automated-agent audit

- Record the AI agent/service identity, approved task purpose, provider/model and version where available, workflow/correlation ID, data classification, tools or capabilities invoked, recommendation or action category, approval state and outcome.
- Record enough input/output evidence to explain material decisions while masking secrets and minimising personal or confidential content; do not indiscriminately store full prompts, customer records or model traces.
- Distinguish read, draft, recommend, submit-for-review and execute capabilities.
- Record the human approver and the exact action approved; a later changed payload must require a new approval.
- Detect attempts to exceed permissions, bypass approval, access unapproved data or change audit controls; alert and preserve evidence.
- AI may help classify events, summarise timelines and suggest investigation steps, but cannot alter, suppress or close its own audit findings or change retention/permission rules.

### 7. Retention, legal holds and privacy

- Apply the approved data classification, retention schedule, privacy request, archival, backup and deletion governance decisions to audit records and attachments.
- Define retention by record category and legal purpose after qualified Nepal legal/accounting review; do not invent one universal retention period.
- Support legal holds and investigation holds that suspend eligible disposal until authorised release.
- Preserve records needed for financial, tax, employment, consumer, security or other legally required evidence, subject to validated obligations.
- Where a lawful deletion or correction request applies, assess the audit/evidence basis, minimise or redact personal data where permitted and record the handling decision without silently destroying required evidence.
- Restrict sensitive HR, health, financial, identity and security evidence to explicitly authorised roles; log sensitive access and exports.
- Ensure backup expiry and restoration do not unintentionally resurrect records that were lawfully disposed of or override active legal holds.

### 8. Compliance registers and evidence packs

- Link audit evidence to applicable obligations, internal policies, control requirements, licences, inspections, reviews, incidents and corrective actions.
- Maintain versioned policy/control references and the period during which each version applied.
- Provide evidence packs for authorised owner, accountant, auditor, legal adviser or regulator review, scoped to the stated purpose and permitted records.
- Include evidence index, source references, date range, export creator, approvals, integrity/checksum information where available and any known gaps.
- Clearly label incomplete, unavailable, unverified or AI-generated material; never imply that an evidence pack proves compliance merely because it was generated.
- Record each evidence-pack request, approval, generation, access, download, recipient and revocation.

### 9. Monitoring, alerts and operational safeguards

- Alert on missing critical audit events, unexpected logging interruption, suspicious privileged access, unusual bulk searches/exports, attempted evidence alteration, expired or bypassed approvals and legal-hold conflicts.
- Use severity-based escalation and deduplication under the approved monitoring and owner-alert design.
- Keep security/audit telemetry protected from the application administrators whose activity it is intended to monitor, as far as provider and account capabilities permit.
- Test audit event completeness for critical workflows, integrity verification, access restrictions, export controls, retention, restore behaviour and incident investigations.
- Document provider limitations and compensating controls; do not claim independent immutability unless it has been configured and tested.

### 10. Small-business implementation priority

1. Define the critical audit-event catalogue and actor identity model.
2. Implement protected append-only records for authentication, permissions, approvals, orders, payments, refunds, inventory and accounting.
3. Add event correlation and searchable timelines for customer orders and financial transactions.
4. Add protected evidence attachments and investigation cases.
5. Add role-restricted audit dashboards, alerts and authorised evidence exports.
6. Extend coverage to HR, compliance, AI agents, infrastructure and integrations as those modules are implemented.
7. Add integrity verification, independent audit storage and formal evidence-pack generation after provider capabilities and legal retention rules are verified.

**Status:** Business requirements selected. Exact event catalogue, schemas, integrity mechanism, independent storage, evidence formats, role matrix, retention periods, legal-hold procedures, alert thresholds and evidence-pack templates remain to be specified, provider-verified and professionally validated. No audit service, storage bucket, logging configuration or production system is created or changed by this design decision.


## DB-158 — Comprehensive disaster recovery and emergency business continuity

**Decision: Option 4 selected.**

NollyJolly will use a comprehensive, tested disaster-recovery and business-continuity approach for serious incidents such as database corruption, accidental deletion, ransomware, hosting failure, regional disruption or prolonged provider outages. Recovery must protect data integrity and resume the most important business operations safely. Backups alone are not considered a complete recovery plan.

### 1. Independent protected backups and recovery points

- Maintain encrypted backups independent of the primary production database and, where practical, in a separate account or security boundary so a compromised production credential cannot also destroy every recovery copy.
- Use point-in-time recovery (PITR) where the selected Supabase plan and provider capabilities support it; verify actual retention, recovery-point granularity, regional limitations, exportability and restore procedures before relying on it.
- Keep documented backup schedules, retention tiers, encryption/key ownership, access restrictions, integrity checks and backup-failure alerts.
- Preserve required database, object-storage/media, configuration and migration artefacts together as a recoverable system; a database backup alone may not restore the complete service.
- Never describe a backup as recoverable until a restore has been successfully tested.

### 2. Isolated recovery environment and controlled restoration

- Maintain documented steps to create or use an isolated recovery environment that is separated from compromised production credentials and systems.
- Restore and inspect data in isolation before authorising production cutover. Validate schema/migration compatibility, access controls, RLS, secrets, storage references, application compatibility and security posture.
- Preserve the original affected environment and evidence where incident investigation or legal obligations require it.
- Require explicit owner/authorised technical approval for major restore, failover or production cutover decisions; emergency authority and named backups must be documented.
- Do not automatically overwrite a healthy production database with an older backup.

### 3. Recovery priorities and emergency roles

- Define recovery tiers for critical customer and business capabilities, including authentication and administration, catalogue, checkout/order acceptance, payment verification, inventory integrity, customer communications, fulfilment, accounting and reporting.
- Document incident commander, business owner, technical recovery lead, communications lead and backup contacts; one person may hold multiple roles initially, but responsibilities and escalation paths must be clear.
- Use the previously selected RPO 1 hour and RTO 8 hours as planning targets only, not guarantees. Validate whether the provider, plan, backup frequency, staffing and tested procedures can meet them; publish realistic service expectations.
- Maintain a status/communications procedure for staff, customers, suppliers and providers, with approved message templates and privacy-conscious incident details.

### 4. Transaction reconciliation and safe resumption

- After restore or failover, reconcile orders, payment intents and provider transactions, gateway/bank settlements, refunds, COD collections/remittances, inventory reservations and movements, supplier payments and accounting entries against authoritative external evidence.
- Identify transactions that may have completed externally after the restored database recovery point. Do not blindly replay queued jobs or webhooks.
- Use idempotency keys, provider references, event/outbox state and reconciliation queues to prevent duplicate charges, refunds, notifications, stock deductions, order creation or supplier payments.
- Keep uncertain transactions on hold for investigation; distinguish confirmed, pending, failed and unknown outcomes.
- Resume business functions in a controlled order only after integrity checks and approval. Record all recovery actions and reconciliation adjustments in protected audit history.

### 5. Incident detection, response and evidence

- Connect critical backup, restore, corruption, availability and security alerts to the incident escalation process established in DB-149 and the security incident requirements in DB-143.
- Preserve incident timeline, affected services/data, recovery points, decisions, approvals, commands/actions, evidence, communications, reconciliation results and post-incident findings.
- AI may summarise masked telemetry, correlate events, draft runbooks and recommend recovery actions. It must not independently select a destructive recovery point, overwrite production, disable security controls, change privileged access or approve a major failover.
- Provide safe manual procedures when automation, AI, messaging or a cloud provider is unavailable.

### 6. Recovery drills and continuous improvement

- Conduct regular restore and recovery drills in an isolated environment, including accidental deletion, corrupted data, unavailable hosting/provider and compromised-credential scenarios.
- Test both database and media/configuration recovery, access-control restoration, application compatibility, reconciliation and operational communications.
- Record measured recovery time and recovery point, failures, gaps, corrective actions, responsible owner and due dates. Increase drill frequency after major architecture or provider changes.
- Do not run destructive drills against production. Any planned failover exercise must have explicit approval, scope, rollback plan and customer-impact assessment.

### 7. Small-business implementation priority

1. Verify independent backups and the actual restore/PITR capabilities of the selected provider plan.
2. Write and assign a concise emergency contact and recovery runbook.
3. Perform an isolated database restore and verify essential business records.
4. Add object-storage/configuration recovery and transaction reconciliation.
5. Test incident communications, controlled production cutover and safe queue resumption.
6. Expand to scheduled full recovery drills, measured RPO/RTO and AI-assisted incident analysis.

**Status:** Business requirements selected. Exact backup providers, retention, PITR availability, recovery-region strategy, roles/contacts, recovery sequence, service priorities, measured RPO/RTO, drill schedule and legal/provider requirements remain to be specified, verified and tested. No backup configuration, recovery environment, database, production system or live service has been created or changed by this design decision.


## DB-159 — Intelligent degraded operation and safe order continuity

**Decision: Option 4 selected.**

When a critical dependency is unavailable or unreliable, NollyJolly should preserve safe customer and staff functions where practical instead of presenting an unexplained failure. Degraded operation must never misrepresent an order, payment, stock position or external action as completed when it has not been verified.

### 1. Detect and communicate degraded service

- Monitor availability and health of the application, database, authentication, payment gateways, courier integrations, messaging and media services.
- Distinguish partial degradation from full outage and show customers a clear, current service notice describing affected functions without exposing internal security details.
- Keep unaffected, safe functions available where possible, such as browsing cached public catalogue content or viewing previously confirmed order information, subject to freshness and privacy controls.
- Display when information may be stale. Do not present cached stock, prices, delivery estimates or payment states as guaranteed current.
- Provide staff with a service-status view and incident reference linked to the incident process in DB-143, DB-149 and DB-158.

### 2. Safe customer order and checkout behaviour

- If the database cannot safely commit an order, do not display a successful order confirmation or issue a final order reference as if the order were accepted.
- If a request can be durably queued without creating ambiguity, record it as a clearly labelled pending request with a unique idempotency/correlation key and explain that acceptance is not yet confirmed.
- Do not collect or store raw card details or sensitive payment credentials as an outage workaround.
- If payment provider status is unknown, show payment as pending verification and reconcile with the provider before retrying or asking the customer to pay again.
- Do not promise stock availability, reserve inventory, apply a discount or guarantee a delivery slot unless the authoritative system has safely committed and validated that action.
- If safe durable queuing is unavailable, stop the affected checkout path and provide clear instructions for trying again later or contacting support.

### 3. Controlled staff-assisted/manual order capture

- Provide an authorised staff procedure or restricted interface for recording customer enquiries and order requests during an outage, with a unique temporary reference, timestamp, staff identity, customer contact details minimised to what is necessary, requested items/quantities and an explicit unconfirmed status.
- Manual capture is a request record, not proof of accepted order, payment, stock reservation or supplier commitment.
- Restrict access to named staff, require appropriate authentication, preserve audit history and protect any offline notes or temporary records from unauthorised access.
- Avoid uncontrolled personal spreadsheets, messaging accounts or devices as shadow order systems. If a documented emergency paper/offline fallback is unavoidable, define custody, secure storage, transfer, verification and secure disposal steps.
- Require staff to communicate the provisional status and obtain customer confirmation before finalising any material changes after recovery.

### 4. Recovery, reconciliation and duplicate prevention

- On restoration, import or re-enter queued/manual requests through a controlled, idempotent workflow; search for matching existing orders and payment/provider references before creating anything.
- Revalidate current prices, promotions, tax treatment, delivery availability, customer consent and stock. Obtain customer agreement where the recovered terms differ from the original request.
- Reconcile payment intents and gateway/bank records, inventory reservations and movements, COD status, courier requests and customer notifications against authoritative evidence.
- Keep ambiguous records in a review queue. Never automatically charge again, refund, reserve stock, dispatch goods or send duplicate notifications merely because a retry occurred.
- Record the original request, each processing attempt, final outcome, reason for any change, staff/agent actor and approvals in the protected audit trail.
- Resume automated jobs in controlled priority order with rate limits and monitoring so recovery traffic does not overload services.

### 5. Automation, permissions and operational safeguards

- Use health-based circuit breakers, bounded retries, durable queues and idempotency controls; stop retry storms and prevent cascading failures.
- Define which read-only or low-risk operations may continue and which actions must pause when dependencies are unavailable.
- AI may classify the incident, explain service impact, draft customer/staff messages and recommend recovery steps using authorised, appropriately masked data.
- AI must not invent confirmations, bypass payment verification, grant itself access, override order/stock rules or independently approve refunds, financial actions or major service changes.
- Require authorised human approval for manual order finalisation, material customer-impacting exceptions, payment/refund corrections and restoration of restricted functions.

### 6. Testing and customer protection

- Test database outage, payment-gateway timeout, authentication outage, courier outage, queue backlog and interrupted recovery scenarios using synthetic data.
- Verify truthful customer messaging, staff access restrictions, request durability, idempotency, reconciliation, audit evidence, privacy and safe return to normal operation.
- Document runbooks, customer-support scripts, fallback contacts, queue limits, expiry rules and conditions for disabling degraded mode.
- Review incidents and customer complaints to improve the fallback process. Do not silently discard queued requests; notify affected customers if a request cannot be processed.

### 7. Small-business implementation priority

1. Define truthful customer-facing service states and safe checkout stop conditions.
2. Implement monitoring and controlled staff incident procedures.
3. Add durable request queues, unique references and idempotent processing.
4. Add payment/order/inventory reconciliation and duplicate detection.
5. Test provider outages, manual capture, recovery and customer communications.
6. Add AI-assisted incident summaries and operational recommendations after core safeguards are tested.

**Status:** Business requirements selected. Exact service-state catalogue, queue technology, retention/expiry, staff roles, manual fallback forms, customer messaging, provider-specific behaviour, reconciliation rules and test criteria remain to be specified and validated. No application, database, queue, payment integration or production service has been created or changed by this design decision.

### DB-160 — API standards and governance

**Decision: Option 4 — Complete API governance.**

NollyJolly will use versioned REST APIs with strict input and output validation, consistent response and error formats, pagination, authentication, server-side authorization and permission checks, idempotency for retryable operations, rate limits, audit logging, documented API contracts, backward-compatibility rules and automated contract testing.

Requirements:
- Publish and maintain versioned API contracts for customer, staff/admin, integration and approved AI-agent interfaces.
- Validate request inputs and response shapes at trusted server boundaries; reject malformed or unauthorized requests safely.
- Use consistent success, validation, authentication, authorization, conflict, rate-limit and server-error responses without leaking secrets or sensitive internal details.
- Apply pagination, filtering and bounded result sizes to collection endpoints.
- Enforce authentication and resource/action permissions server-side; never trust client-supplied roles or permissions.
- Use idempotency keys and durable event handling for operations that may be retried, especially orders, payments, refunds, inventory and external callbacks.
- Apply endpoint-specific rate limits, abuse protection, request-size limits and timeouts.
- Record security-relevant API actions and integration activity in protected audit trails, with sensitive values masked.
- Document ownership, purpose, schemas, permissions, error behaviour, limits, versioning and deprecation for each API.
- Preserve backward compatibility where practical; breaking changes require a new version, migration plan, testing and controlled rollout.
- Test API contracts, authorization boundaries, validation, retries, concurrency, rate limits and compatibility in CI using synthetic data.
- External providers and AI agents receive narrowly scoped interfaces; no unrestricted database access.
- Production API changes remain subject to review, testing and controlled deployment approval.

**Status:** Approved design requirement. Exact endpoint catalogue, schemas, versioning policy, authentication scopes, error codes and deprecation windows remain to be specified and tested during detailed API design.

### DB-161 — API documentation management

**Decision: Option 4 — Complete API documentation management.**

NollyJolly will maintain automatically generated API documentation from approved API definitions, using OpenAPI where suitable. Documentation will include interactive testing in non-production environments, authentication and permission examples, version history, change logs, integration guides and clear deprecation notices.

Requirements:
- Keep API definitions as version-controlled source material and generate published documentation from the approved definitions to reduce drift.
- Document endpoint purpose, request/response schemas, authentication, authorization scopes, validation, errors, pagination, idempotency, rate limits and compatibility expectations.
- Provide interactive API exploration/testing only against non-production environments with synthetic data and test credentials.
- Include practical examples for customer, staff/admin and approved integration use cases, with least-privilege permission guidance.
- Never include production secrets, access tokens, private keys, real customer data or sensitive operational details in documentation, examples or generated test fixtures.
- Maintain version history, release notes, breaking-change notices, deprecation dates and migration guidance.
- Validate documentation against API contracts in CI so undocumented or inconsistent API changes can be caught before release.
- Restrict internal/private API documentation to authorised users; publish only intentionally public interfaces.
- Assign ownership and review responsibilities for documentation updates when APIs change.

**Status:** Approved design requirement. The OpenAPI toolchain, documentation hosting, access model, CI validation and version/deprecation policy remain to be selected and tested during implementation planning.

### DB-162 — External developer and third-party API access management

**Decision: Option 4 — Complete API access management.**

NollyJolly will provide a controlled process for registering external applications and granting narrowly scoped API access. Each integration receives individually issued credentials that can be monitored, expired, rotated and revoked. Access is subject to approval, quotas, rate limits, audit trails and sandbox testing.

Requirements:
- Maintain a registry of external applications, owners, business purpose, requested scopes, data classifications, provider contacts and lifecycle status.
- Require owner-authorised approval before granting sensitive scopes or production access; record the approver, justification, scope and duration.
- Issue unique credentials per application/environment; never share human user credentials or reuse production credentials in sandbox.
- Use least-privilege scopes, resource restrictions and server-side authorization. No external developer or integration receives unrestricted database access.
- Store secrets only in an approved secure secrets store; show credentials only at issuance where practical, and never log or expose them in browser code, documentation or repositories.
- Support expiry, rotation, immediate revocation, emergency kill switches and periodic access reviews.
- Apply per-application quotas, endpoint-specific rate limits, request-size limits, monitoring and abuse detection.
- Provide isolated sandbox access with synthetic data and test credentials before production approval.
- Log credential issuance, approval, scope changes, use anomalies, rotation, denial and revocation in protected audit records.
- Require integration security and privacy review proportionate to the data and operations requested, including webhook signing, replay protection and data minimisation.
- Define incident contacts, notification expectations, offboarding and credential revocation procedures for each integration.
- AI agents may prepare access requests and analyse usage, but cannot approve their own scopes, create privileged credentials or disable controls.

**Status:** Approved design requirement. Exact scope catalogue, credential format, approval thresholds, quotas, review intervals and developer onboarding process remain to be specified and tested during detailed API/security design.

### DB-163 — API usage monitoring and cost governance

**Decision: Option 4 — Intelligent API usage and cost governance.**

NollyJolly will monitor API usage and costs across providers and individual integrations. It will support configurable quotas, budget alerts, anomaly detection, rate limiting, usage forecasting and owner approval before increasing paid usage limits or changing provider plans.

Requirements:
- Track request counts, successful/failed responses, latency, retries, data volume and provider-reported billable units where available.
- Attribute measured costs by provider, integration/application, environment, endpoint or workflow where reliable; clearly label estimates and shared-cost allocations.
- Maintain provider pricing, currency, billing period, included quotas, overage rules and subscription/contract details with source and last-verified date.
- Configure per-integration and global quotas, rate limits, request-size limits and budget thresholds.
- Alert the owner before expected usage reaches configured limits and when unusual spikes, retry loops or unexpected billing occur.
- Forecast likely monthly spend using recent usage and known pricing; distinguish actual invoices, provider usage estimates and forecasts.
- Provide dashboards and downloadable reports with usage, cost, errors, latency, quota consumption and trends.
- Apply safe protective controls when limits are reached: reject or defer non-essential requests, use only pre-approved fallback providers where data classification and permissions allow, and preserve critical commerce/security events for retry or reconciliation.
- Never silently drop payment, order, inventory, security or audit events to enforce a quota.
- Require explicit owner approval before paid quota increases, plan upgrades, enabling a billable provider or accepting material overage commitments.
- Do not automatically switch providers or transfer data to a new provider solely to reduce cost; provider security, privacy, location and contractual suitability must first be reviewed and approved.
- Keep cost records and usage evidence for reconciliation against provider invoices; record adjustments and discrepancies.
- AI may explain usage patterns and recommend savings, but cannot raise budgets, purchase plans or disable essential controls.

**Status:** Approved design requirement. Exact budgets, alert thresholds, metering sources, cost-allocation rules, quota behaviour and provider-specific billing integrations remain to be specified and verified.

### DB-164 — API security testing and assurance

**Decision: Option 4 — Continuous API security testing and assurance.**

NollyJolly will continuously test API security through automated checks, targeted manual review and periodic independent assessment. Critical security findings must block release until resolved or formally handled through an authorised risk process. AI may assist discovery and remediation, but a qualified human must review and approve security fixes before production deployment.

Requirements:
- Test authentication, session handling, server-side authorization, role/resource scopes and tenant/resource isolation on every relevant API.
- Test input/output validation, injection resistance, unsafe deserialization, file handling, sensitive-data exposure and error-message leakage.
- Test rate limits, abuse controls, request-size limits, concurrency, idempotency and safe retry behaviour.
- Verify webhook signature validation, timestamp/replay protection, event authenticity and duplicate delivery handling.
- Scan dependencies, containers/build artifacts and exposed secrets; maintain vulnerability ownership and remediation deadlines consistent with the security vulnerability policy.
- Run API contract and security regression tests in CI using synthetic data and isolated test credentials.
- Use staging for dynamic security tests and pre-release verification; do not run destructive tests against production without explicit authorisation and safeguards.
- Conduct an independent penetration test before public launch and periodically thereafter, with scope, findings, remediation evidence and retesting recorded.
- Classify findings by severity and business impact; block release for unresolved critical vulnerabilities and apply the approved risk-acceptance process for exceptions.
- Require human review of security-sensitive code changes, migration/policy changes and AI-generated fixes; test fixes before controlled deployment.
- Maintain a security findings register with evidence, owner, severity, target date, remediation, exception approval and retest status.
- Protect test reports and exploit details; disclose vulnerabilities only to authorised personnel and approved reporting channels.
- Include API security coverage and unresolved findings in owner-facing security reporting.

**Status:** Approved design requirement. Exact tools, CI gates, test frequency, penetration-test scope, severity thresholds and independent assessor arrangements remain to be selected and verified during implementation planning.

### DB-165 — API version lifecycle and client compatibility

**Decision: Option 4 — Full backward-compatible API lifecycle management.**

NollyJolly will manage API versions so that the website, Android/iOS apps, future desktop clients and approved integrations can be updated at different times without unnecessary customer disruption. Multiple supported versions may coexist where needed, with documented migration periods, client-version visibility, deprecation notices and planned sunset dates.

Requirements:
- Define a consistent API versioning strategy and identify which changes are backward-compatible versus breaking.
- Maintain a supported-version policy for public/client APIs and separately govern private internal interfaces.
- Track client application versions and API versions through privacy-conscious telemetry; do not collect unnecessary personal data.
- Publish migration guides, release notes, deprecation notices and sunset dates with adequate notice based on risk and customer impact.
- Maintain compatibility tests for supported versions and critical customer journeys.
- Use feature flags and staged rollout where appropriate; avoid forcing all clients to update simultaneously unless a serious security or legal risk requires it.
- Monitor active usage, errors and affected customers before retiring an older version.
- Provide upgrade prompts and clear customer guidance for outdated applications; preserve safe access to essential account, order and support functions where feasible.
- Retire versions only after compatibility, usage, support, security and legal impacts are reviewed and an authorised decision is recorded.
- Permit emergency deprecation for actively exploited or seriously unsafe interfaces, with owner/security approval, documented rationale and customer-impact mitigation.
- Keep integrations informed of changes and provide sandbox validation before planned cutovers.
- Do not allow old versions to bypass current authentication, authorization, privacy or security controls.

**Status:** Approved design requirement. Exact version format, support window, notice periods, client telemetry, emergency sunset authority and compatibility matrix remain to be specified and tested.

### DB-166 — External provider API change management

**Decision: Option 4 — Complete integration lifecycle management.**

NollyJolly will manage external API changes proactively so provider updates do not unexpectedly break payments, courier operations, messaging, AI services or other integrations. Provider announcements and status information will be monitored, changes tested in sandbox environments, and production migrations controlled through review and approval.

Requirements:
- Maintain an integration register with provider, business owner, technical owner, API versions, authentication method, scopes, dependencies, support contacts, status-page/documentation links, renewal dates and known deprecation deadlines.
- Monitor provider release notes, developer notices, security advisories, status pages and announced end-of-life dates where reliable feeds or notifications are available.
- Record each provider change, affected workflows, urgency, compatibility impact, required actions, deadlines and responsible owner.
- Use isolated sandbox/test credentials and synthetic data to validate provider changes before production.
- Maintain provider-specific adapters behind stable internal interfaces so changes in one provider do not unnecessarily affect core commerce workflows.
- Run contract, integration, webhook, authentication, error-handling, retry and reconciliation tests against supported provider versions.
- Detect breaking changes through scheduled checks, sandbox tests, contract drift and production telemetry; alert responsible staff before deadlines.
- Prepare migration plans, rollback/forward-fix procedures and manual fallback instructions for critical services.
- Require human review and authorised approval before production credential, permission, provider configuration, code or API-version changes.
- Preserve idempotency and reconciliation protections during migrations; never create duplicate payments, refunds, orders or stock movements.
- Maintain provider outage and deprecation runbooks, including customer/staff communication where service impact is material.
- AI may summarise announcements, assess impact and prepare code or migration recommendations, but cannot approve or deploy production changes.
- Verify provider support, regional availability, contractual terms, pricing and data-processing implications before adopting replacement APIs or providers.

**Status:** Approved design requirement. Exact monitoring sources, alert thresholds, adapter standards, test cadence, provider support windows and approval roles remain to be specified and verified.

### DB-167 — External integration failure handling

**Decision: Option 4 — Intelligent integration failure management.**

NollyJolly will handle external integration failures through bounded retries, durable queues, circuit breakers, approved alternative providers where suitable, controlled manual fallback, automatic reconciliation, incident alerts and recovery monitoring. This decision extends the shared external-service resilience framework in DB-153; it does not create a competing retry or failover system.

Requirements:
- Use a common integration reliability framework with provider-specific policies for retryability, timeouts, rate limits, idempotency and recovery.
- Retry only eligible transient failures, with bounded exponential backoff and jitter; do not endlessly retry permanent errors or invalid requests.
- Persist important pending work in durable queues with idempotency keys, attempt history, deadlines, priority and terminal failure handling.
- Use circuit breakers and health monitoring to prevent repeated calls to unavailable or unhealthy providers.
- Send failed or exhausted jobs to a monitored recovery/dead-letter queue with evidence and safe staff replay controls.
- Use alternative providers only when explicitly approved for that workflow and compatible with data classification, customer consent, contracts, security, region, pricing and operational requirements.
- Never silently switch payment providers or route sensitive data to an unapproved provider.
- Provide safe manual fallback instructions for critical workflows, including recording reference IDs and later reconciliation.
- Reconcile provider state before retrying ambiguous payment, refund, order, shipment or inventory operations; never assume a timeout means the provider did not process the request.
- Never falsely mark an order paid, duplicate a charge/refund, duplicate stock movement or lose a critical event.
- Alert responsible staff/owner according to severity, group duplicate alerts and provide provider, affected workflow, time, impact, evidence and recommended first action.
- Monitor recovery, queue age, retry rates, provider health and unresolved discrepancies; close incidents only after verification.
- AI may classify incidents, explain evidence and recommend recovery steps, but cannot authorise unapproved failover, financial corrections or production configuration changes.

**Status:** Approved design requirement. Provider-specific retry limits, circuit-breaker thresholds, failover eligibility, queue service, alert routing and reconciliation procedures remain to be specified and tested. DB-153 remains the shared resilience baseline.

### DB-168 — Webhook security and lifecycle management

**Decision: Option 4 — Complete webhook security and lifecycle management.**

NollyJolly will treat inbound webhooks as untrusted external events until their authenticity and integrity are verified. Verified events will be durably recorded and processed idempotently, with replay protection, asynchronous handling, ordering safeguards, retries, reconciliation, monitoring and protected audit history.

Requirements:
- Maintain a registry of webhook providers, event types, signing methods, endpoint ownership, environment and supported versions.
- Verify provider signatures using the documented algorithm and securely managed secrets before accepting an event as authentic; use constant-time comparison where applicable.
- Validate timestamps and provider event identifiers, enforce replay windows and reject malformed, expired or unauthenticated events.
- Keep sandbox and production webhook endpoints, secrets and event stores separate.
- Persist verified event envelopes and processing metadata durably before acknowledging receipt where provider protocols permit; minimise stored payload data and protect sensitive fields.
- Enforce idempotency using provider event IDs and appropriate business-operation keys so duplicate delivery cannot create duplicate payments, refunds, orders, stock movements or shipment transitions.
- Process events asynchronously through durable queues with bounded retries, backoff, dead-letter handling and monitored staff recovery.
- Handle out-of-order and delayed events using provider timestamps, sequence/version information where available, valid state transitions and authoritative provider-state reconciliation; never blindly overwrite newer state with stale events.
- A webhook is evidence of a provider-reported event, not automatically proof that the related business transaction is complete; verify current provider state for consequential or ambiguous events.
- Apply strict schema validation, payload-size limits, rate limits, endpoint isolation and safe error handling; never expose secrets or internal details in responses or logs.
- Record receipt, verification result, event identity, processing attempts, state changes, failures, replay/duplicate detection and reconciliation outcomes in protected audit history.
- Alert on signature failures, unusual volume, replay attempts, repeated failures, queue age and unexplained state discrepancies.
- Provide provider-specific reconciliation jobs and manual investigation workflows when webhook delivery is missing, delayed or contradictory.
- AI may summarise webhook incidents and recommend investigation steps, but cannot bypass verification, alter event evidence or independently approve financial corrections.

**Status:** Approved design requirement. Exact provider signature schemes, replay windows, acknowledgement timing, event retention, ordering rules and reconciliation schedules remain to be specified against each provider's current documentation and tested.

### DB-169 — API credentials and secrets lifecycle management

**Decision: Option 4 — Complete secrets lifecycle management.**

NollyJolly will manage API keys, database credentials, payment secrets, courier credentials, AI provider keys and webhook signing secrets through centralised encrypted storage and a controlled lifecycle. Secrets will be separated by environment, least-privilege access, rotation and expiry controls, emergency revocation, access auditing and automated exposure detection.

Requirements:
- Use an approved secrets manager or secure platform secret store; never hardcode production secrets in source code, client bundles, database seed files, documentation or repositories.
- Maintain separate credentials for development, staging and production; never reuse production credentials in non-production.
- Grant access only to the specific service identity and operation that requires a secret; humans use approved, audited access rather than shared credentials.
- Prefer short-lived credentials, workload identity and automatic rotation where the provider supports them safely.
- Track secret owner, purpose, provider, environment, creation/expiry dates, rotation status, dependencies and emergency revocation procedure without storing secret values in the inventory.
- Monitor expiry and rotation deadlines; alert responsible owners before expiry and on unusual or denied access.
- Support immediate revocation and replacement after suspected exposure, staff departure, provider compromise or security incident.
- Scan commits, pull requests, build artifacts, logs and relevant storage for accidental secrets; block detected exposures and treat committed secrets as compromised until rotated.
- Redact credentials, tokens, personal data and sensitive webhook payload fields from application logs, error reports, analytics and support tools.
- Do not place raw production secrets into AI prompts, model context, support tickets or ordinary staff-visible interfaces. AI integrations receive narrowly scoped, mediated capabilities rather than raw secret access.
- Ensure browser/mobile clients never receive server-side credentials, Supabase service-role keys or payment-provider secrets.
- Audit secret access, issuance, rotation, permission changes and revocation without logging the secret value itself.
- Document secure recovery and break-glass access with MFA, limited duration, owner/security notification and post-use review.
- Verify provider-specific storage, rotation, revocation and access-logging capabilities before enabling each integration.

**Status:** Approved design requirement. The specific secrets manager, identity integration, rotation intervals, emergency procedures and provider-specific capabilities remain to be selected, documented and tested.

### DB-170 — API access logging and activity audit

**Decision: Option 4 — Complete API observability and audit management.**

NollyJolly will maintain structured, searchable API activity and security logs that identify the acting customer, staff member, service or integration; the attempted action; its outcome; and relevant timing and performance information. Logging will be privacy-aware, protected against unauthorised alteration and connected to the wider audit and monitoring controls.

Requirements:
- Record appropriate request metadata, timestamp, environment, API/version, route or operation, outcome, status code, latency, request/correlation ID and relevant provider trace ID.
- Identify the authenticated actor or service/integration using stable internal identity references; distinguish human, AI-agent, scheduled-job and external-provider activity.
- Record security-relevant authorization outcomes, denied attempts, rate-limit events, validation failures, webhook verification results and privileged API actions.
- Link consequential operations to business references such as order, payment, refund, shipment or inventory movement IDs where appropriate, without copying full sensitive payloads.
- Use correlation IDs to trace a workflow across application services, queues, webhooks and external providers.
- Mask or exclude passwords, API keys, access/refresh tokens, webhook secrets, payment credentials, full payment details and unnecessary personal/customer data.
- Do not log complete request or response bodies by default; allow only narrowly justified, reviewed and redacted diagnostic fields.
- Restrict log access by role and purpose, protect logs against alteration/deletion by ordinary application users, and send critical security/audit records to an independent protected destination where feasible.
- Apply documented retention, legal-hold, archival and secure-disposal rules consistent with the data lifecycle policy.
- Provide searchable investigations and dashboards with filters for actor, integration, endpoint, outcome, time range, correlation ID and severity.
- Detect and alert on suspicious patterns such as unusual access volume, repeated denials, privilege misuse, unexpected export activity, abnormal integration behaviour and sensitive endpoint probing.
- Keep operational telemetry distinct from legally significant audit evidence while linking them where necessary.
- Monitor logging pipeline health, delivery failures, clock consistency and storage capacity; critical audit events must not be silently lost.
- AI may analyse masked telemetry and summarise anomalies, but must not alter, suppress or independently close audit findings.

**Status:** Approved design requirement. Exact event catalogue, logging pipeline, storage destination, retention periods, alert thresholds, access roles and monitoring tools remain to be specified and tested.

### DB-171 — AI-agent API access permissions and governance

**Decision: Option 4 — Complete AI-agent permission governance.**

Every AI agent will have an individual, identifiable service identity and only the permissions needed for its assigned tasks. Agent access will be governed independently from human staff permissions and from the permissions of the AI provider's underlying API credentials.

Requirements:
- Register each agent with a stable identity, owner, purpose, responsible business module, approved provider/model where relevant, environment, status and documented permission profile.
- Apply least-privilege, task-specific scopes. An agent assigned to customer support must not inherit finance, HR, supplier-payment or privileged administration access.
- Separate capabilities explicitly: read, draft, recommend, submit for human review and execute. Possessing one capability must not imply the next.
- Permit execution only for narrowly defined, low-risk actions that the owner has explicitly authorised through documented rules, with limits, validation, monitoring and an immediate stop mechanism.
- Require human approval for consequential actions and preserve the existing prohibitions on autonomous money movement, refund approval/execution, privileged-access changes, contracts, legal/tax decisions, employee termination, significant spending and protected price/product changes.
- Enforce permissions server-side at the point of every operation; never rely on prompts, UI hiding or an agent's self-description as authorization.
- Restrict each agent by environment, data classification, module, resource, action, purpose, time window and applicable cost/usage limits. High-restriction data must not be sent to a model/provider unless explicitly approved for that classification and purpose.
- Use separate identities and credentials for agents, integrations and environments. Agents must not receive raw production secrets or broad database credentials.
- Require explicit owner/delegated-authority approval to create agents, change scopes, enable execution capabilities, connect providers or expand access. Agents cannot grant, elevate or approve their own permissions.
- Support temporary, expiring access where appropriate, periodic permission reviews, immediate revocation, pause/kill switches and emergency containment.
- Log agent identity, model/provider, task, requested and granted scopes, data class, tool/action, approval chain, execution result, resource use and any denied or exceptional access in protected audit records.
- Test that agents cannot cross module boundaries, bypass approval gates, access another environment, expose restricted data or continue after revocation.
- AI may recommend permission changes and prepare a review request, but cannot approve or apply its own permission changes.

**Status:** Approved design requirement. The agent registry, permission catalogue, default scopes, execution allowlist, approval thresholds, review cadence and enforcement tests remain to be specified and tested during detailed schema/API design.

### DB-172 — AI-agent failure handling and recovery

**Decision: Option 4 — Complete AI-agent failure management.**

NollyJolly will detect and classify AI-agent failures, retry only safe and eligible tasks, prevent duplicate or conflicting actions, and route unresolved work to a monitored human workflow. Provider/model failover is restricted to alternatives that have already been approved for the relevant task and data classification.

Requirements:
- Give every agent task a durable task ID, requesting actor, agent identity, purpose, input/data classification, permitted capabilities, status, timestamps, attempt history and correlation ID.
- Detect and classify failures such as provider outage, timeout, rate limit, invalid response, malformed tool call, permission denial, policy violation, low-confidence result, partial completion and suspected unsafe output.
- Use bounded retries with backoff and jitter only for transient, retryable failures. Do not repeatedly retry permanent errors, denied permissions, policy violations or invalid inputs.
- Enforce idempotency and check authoritative business state before retrying any task that may have partially completed. Never duplicate an order, payment, refund, stock movement, notification or external commitment.
- Separate task preparation from execution. A failed or interrupted agent must not leave an ambiguous action in an approved or completed state.
- Preserve task inputs and outputs only as permitted by data classification and retention rules; redact secrets and unnecessary personal information. Record failure reason, evidence, retry decisions and recovery outcome in protected logs.
- Send exhausted, ambiguous, high-risk or policy-violating tasks to a visible recovery queue with clear status, impact, evidence and recommended next steps for authorised staff.
- Provide manual fallback procedures for essential workflows so staff can continue safely when AI providers or agents are unavailable.
- Allow failover only to a provider/model explicitly pre-approved for the same task, data class, region, privacy/security requirements and capability. Do not automatically send restricted data to an unapproved alternative.
- Preserve human approval gates during retries and failover. A replacement model cannot inherit authority that the original agent did not have.
- Alert responsible staff/owner based on severity, group duplicate alerts and escalate unresolved critical failures according to the incident and monitoring policies.
- Support pausing an agent, disabling a tool, revoking credentials or stopping a workflow immediately when failures suggest compromise or unsafe behaviour.
- After recovery, reconcile the authoritative state of affected business workflows before marking tasks complete; keep the original failure and recovery history.
- Monitor failure rates, retry counts, queue age, provider/model reliability, fallback frequency, recovery time and cost. Use these metrics to improve prompts, tools and provider selection under review.
- AI may classify failures and propose recovery steps, but cannot approve its own consequential recovery, bypass permissions or change production/provider settings.

**Status:** Approved design requirement. Failure taxonomy, retry limits, queue implementation, failover allowlist, escalation thresholds, manual runbooks and recovery tests remain to be specified and tested.

### DB-173 — AI-agent performance evaluation and quality governance

**Decision: Option 4 — Comprehensive AI-agent performance evaluation.**

NollyJolly will evaluate AI agents using measurable quality, safety, operational and business-outcome indicators—not task volume alone. Results will be compared over time and, where useful, across approved providers and models using controlled, representative tests.

Requirements:
- Define an evaluation profile for each agent and task type, with clear success criteria, expected outputs, risk level and accountable owner.
- Measure task completion, correctness, factual reliability, instruction/policy compliance, human correction and rework rates, approval/rejection rates, escalation rates and unresolved-task rates.
- Track operational performance including response time, latency, availability, timeout/failure rates, retry and fallback frequency, queue age and recovery time.
- Track cost and efficiency by provider, model, agent, task and workflow where reliable, including tokens, tool calls, retries and estimated/actual cost; distinguish measured from allocated or estimated cost.
- Assess customer and business impact where measurable, including customer-support resolution quality, response usefulness, order/operational accuracy, staff time saved and workflow outcomes. Do not treat correlation as proof of causation.
- Monitor safety and governance indicators such as permission denials, data-classification violations, unauthorised tool attempts, approval bypass attempts, sensitive-data exposure and security incidents. Serious safety failures must not be hidden by a high average quality score.
- Use representative test sets, synthetic test data where possible, human-reviewed samples and regression tests before material prompt, tool, model or provider changes.
- Compare providers/models on equivalent tasks and data classifications, with documented evaluation methods, sample sizes, uncertainty and known limitations. Do not rank providers using incomparable workloads or cost alone.
- Maintain versioned evaluation results so changes in prompts, tools, models, policies or data can be linked to changes in performance.
- Provide role-appropriate dashboards and alerts for declining quality, unusual costs, increased failures, repeated corrections and safety regressions.
- Establish minimum quality and safety thresholds by task risk. Agents that fail critical safety or authorization checks must be paused or restricted regardless of overall score.
- Permit predefined, reversible safeguards—such as pausing a failing task type or routing it to human review—only under owner-approved rules. Material changes to permissions, providers, models, budgets or production configuration require authorised human approval.
- AI may summarise evaluation evidence and recommend improvements, but cannot certify its own performance, suppress negative results or approve its own deployment.
- Review evaluation criteria periodically and after significant incidents, provider changes or material business-process changes. Preserve audit evidence and record owner decisions.

**Status:** Approved design requirement. Agent-specific metrics, benchmark datasets, minimum thresholds, review cadence, sampling methods, provider comparison methodology and pause criteria remain to be specified and validated.

### DB-174 — AI-agent cost and budget governance

**Decision: Option 4 — Comprehensive AI cost governance.**

NollyJolly will control and report AI expenditure across the business, including global, provider, model, agent, module and task-level budgets. Cost controls must prevent waste and surprise bills without silently disabling essential commerce, security, recovery or compliance functions.

Requirements:
- Maintain configurable budgets and spending limits at global, provider, model, agent, business-module and task/workflow levels, with clear ownership and approval authority.
- Track usage and cost by provider/model/agent/task where supported, including tokens, requests, tool calls, retries, fallback usage, latency and applicable fixed or subscription charges.
- Distinguish actual provider-reported charges from estimates, internal allocations, forecasts, taxes, credits and committed subscription costs; show source, currency and reporting period.
- Provide current-period usage, historical comparisons, cost per completed task/order/workflow where meaningful, and low/base/high spending forecasts.
- Configure owner-approved warning and action thresholds, such as approaching, reaching or exceeding a budget. Alerts must identify the scope, amount, period, trend and recommended response.
- Apply hard limits where provider and platform capabilities support them; otherwise use conservative internal metering, usage caps, frequent reconciliation and explicit warnings that provider billing may be delayed.
- Prevent retry loops, runaway agents and uncontrolled tool calls through bounded retries, task deadlines, token/request limits, concurrency controls, circuit breakers and idempotency.
- When a limit is reached, pause, defer or route non-essential AI work to a human queue according to pre-approved rules. Do not silently discard tasks or lose customer/business events.
- Protect essential security monitoring, incident response, backups/recovery coordination, payment/order integrity and legally required operations from ordinary AI budget shutdown rules; if AI is unavailable, use deterministic systems and manual procedures.
- Permit lower-cost model routing only to pre-approved alternatives that meet the same task quality, security, privacy, data-classification and regional requirements. Cost alone must not justify sending sensitive data to an unsuitable provider.
- Do not automatically increase budgets, purchase subscriptions/credits, change paid plans, or adopt a new provider. These changes require explicit owner approval.
- Keep consumer AI subscriptions separate from API billing; a consumer subscription does not imply API credits or business API entitlement.
- Record budget changes, alerts, limit actions, model-routing decisions, overrides, approvals and exceptions in protected audit history.
- AI may forecast expenditure and recommend savings, but cannot raise its own budget, bypass limits or disable essential controls.

**Status:** Approved design requirement. Budget amounts, threshold percentages, provider billing telemetry, currency/FX treatment, hard-limit capabilities, protected workload catalogue and owner approval rules remain to be specified and verified.

### DB-175 — Risk-based AI business decision governance

**Decision: Option 4 — Risk-based decision governance with controlled automation and human accountability.**

AI agents may analyse business evidence, explain options, forecast likely consequences and prepare proposed actions. Execution authority must depend on the risk and impact of the action, not simply on the agent's technical ability to perform it.

Requirements:
- Classify decisions by documented risk, financial exposure, reversibility, customer impact, legal/regulatory impact, privacy/security sensitivity and operational criticality.
- **Low-risk:** Pre-approved, bounded and reversible routine actions may execute automatically under explicit rules, permissions, limits, monitoring and rollback/fallback procedures.
- **Medium-risk:** AI may prepare recommendations and actions, but an appropriately authorised staff member must review and approve before execution.
- **High-risk:** Require owner or explicitly designated senior human approval, with fresh authentication and additional controls where appropriate. This includes material financial commitments, protected pricing changes, legal/tax decisions, employment decisions, privileged access/security changes, contracts, major supplier commitments and strategic changes.
- AI recommendations must identify the objective, source evidence, assumptions, uncertainty, expected benefits, costs, risks, affected records and alternatives. Distinguish verified facts from estimates and forecasts.
- Approval screens must show the exact proposed action and its material consequences. Approval must be specific to that action and scope; broad or blanket approval must not authorise unrelated future actions.
- Enforce permissions and approval requirements server-side at execution time. Re-check current authority, policy version, resource state and limits immediately before acting; approval does not override a changed or invalid state.
- Use separation of duties for sensitive actions where configured. The person or agent proposing an action must not be able to approve its own restricted action.
- Record the AI agent/model/version, task and correlation IDs, evidence references, recommendation, risk classification, policy applied, human reviewer/approver, decision, execution result and any override in protected audit history. Avoid storing unnecessary sensitive prompt or customer data.
- Support rejection, revision, escalation, expiry and withdrawal of pending proposals. A rejected or expired proposal must not execute later.
- Use idempotency, transaction boundaries and reconciliation for actions that affect orders, stock, payments or accounting. Do not assume that an AI response proves an external action succeeded.
- Provide owner-configurable policies and emergency pause/revocation controls. AI agents cannot lower their own risk classification, change approval rules, grant themselves authority or disable audit controls.
- Monitor outcomes, error rates, human corrections, overrides and unintended consequences; review automation permissions and thresholds periodically.
- If confidence, evidence, policy interpretation or system state is insufficient, fail safely: request human review or use a documented manual process rather than guessing.
- AI must never independently transfer money, approve/execute refunds, sign contracts, make legal/tax determinations, terminate employees, grant privileged access, commit significant spending or alter protected prices/products.

**Status:** Approved design requirement. The detailed risk taxonomy, monetary thresholds, approver matrix, action catalogue, evidence standards, approval expiry and review cadence remain to be specified and tested. Legal and employment decisions require qualified human/professional review.

### DB-176 — Governed multi-agent coordination and communication language

**Decision: Option 4 — Central governed coordination, with the owner's language and transparency requirements.**

NollyJolly will coordinate specialised AI agents through a governed task/event system. Agents must have defined responsibilities, permissions, task ownership, deadlines, shared context only where authorised, conflict detection, escalation paths and protected audit history.

Communication and language requirements:
- Agents should communicate using ordinary human languages selected according to the task, audience and accuracy needs. Initial supported business languages are Nepali, English and Hindi; additional languages may be added after validation.
- Use the most suitable language for a task, but preserve meaning when handing work between agents. Where agents use different languages, provide reliable translation or a clearly linked human-readable equivalent.
- The default inter-agent communication format must be understandable and inspectable by people. Do not use opaque neural/latent representations or private machine-only language as the sole means of agent communication.
- A machine-native or non-human-readable internal representation may be considered only as an optional efficiency mechanism if it is demonstrably useful, owner-approved and governed. It must not hide the substance of decisions, evidence, instructions or proposed actions from authorised human reviewers.
- Any such internal representation must have a faithful, accessible human-language rendering, traceable links to its source and destination messages, versioning, validation and auditability. It must not become a way to bypass permissions, safety rules, approvals or monitoring.
- All proposals, recommendations, approval requests, explanations, escalations and decision summaries presented to staff or the owner must be written in clear human language. Use the recipient's configured language where practical, with the original and translation available for material decisions.
- Use structured machine-readable fields for reliable task routing, identifiers, status, permissions and validation where needed. These fields are metadata/data formats, not a replacement for understandable explanations.
- Each agent must identify its role, task, relevant evidence, assumptions, uncertainty, requested action and handoff status. Agents must not impersonate another agent or a human.
- Central coordination must enforce least privilege and check permissions at execution time. An agent cannot obtain another agent's access merely by requesting information or passing a task.
- Detect conflicting recommendations, missing information, circular delegation, duplicate work and stalled tasks; route unresolved conflicts or material uncertainty to an authorised human.
- Preserve task correlation, message provenance, agent/model/version, timestamps, handoffs, approvals and outcomes in protected audit records. Minimise sensitive content in logs.
- The coordinator may assign, pause, cancel or re-route tasks only within its own approved authority. It cannot approve restricted business actions or override human approval requirements.
- If coordination or translation fails, preserve the task and route it to a safe retry or human review rather than silently dropping or misrepresenting it.

**Status:** Approved design requirement. Exact coordination service, message schema, language-selection rules, translation providers, any optional machine-native protocol, retention and performance standards remain to be specified, tested and owner-approved before implementation.

### DB-177 — AI-agent disagreement and conflict resolution

**Decision: Option 4 — Evidence-based conflict resolution with risk-based human escalation.**

When agents disagree, NollyJolly must preserve the competing views and resolve the issue using evidence, business rules, risk and authorised human oversight. A coordinator may facilitate resolution but must not acquire authority to override protected controls.

Requirements:
- Capture each material agent position with its role, task, model/version, evidence references, assumptions, confidence/uncertainty, expected impact and proposed action.
- Identify the exact disagreement: conflicting facts, data freshness, forecasts, objectives, policy interpretation, resource constraints or recommendations.
- Check authoritative data sources, freshness, provenance, applicable business rules, permissions and approval thresholds before attempting resolution.
- The coordinator may request clarification, additional evidence or a bounded reassessment from relevant agents. Prevent circular debate, unlimited retries and duplicate work with deadlines and escalation.
- Resolve routine low-risk conflicts automatically only when documented rules and reliable evidence provide an unambiguous permitted outcome.
- Route material, unresolved or high-impact conflicts to an authorised human reviewer. Financial commitments, protected prices, legal/tax matters, employment decisions, security/access changes, contracts and significant supplier or strategic commitments must follow their existing human approval requirements.
- Present a human-readable comparison of the positions, supporting evidence, assumptions, uncertainty, risks, alternatives and the reason for any proposed resolution. Use the appropriate configured human language for the reviewer.
- Majority voting or agent consensus may be shown as one signal, but must never override verified facts, business constraints, permissions, legal obligations or required approvals.
- Do not treat agent agreement as independent confirmation when agents share the same model, source data or underlying assumptions. Record relevant dependencies and common sources.
- If evidence is insufficient, contradictory or stale, do not manufacture consensus. Preserve the issue as unresolved and request human review or a documented manual investigation.
- A human decision must identify the authorised decision-maker, scope, rationale and any conditions. Re-check permissions and current state before execution.
- Record the disagreement, evidence, agent responses, resolution path, human decisions, overrides, execution outcome and subsequent corrections in protected audit history.
- Do not penalise an agent merely for raising a good-faith disagreement or safety concern. Monitor repeated unsupported or low-quality recommendations through the evaluation process, not by suppressing dissent.
- No agent may change its own permissions, downgrade a conflict's risk classification, suppress another agent's evidence or bypass the approval workflow.

**Status:** Approved design requirement. Conflict categories, evidence-quality rules, confidence handling, deadlines, escalation matrix and human reviewer roles remain to be specified and tested.

### DB-178 — Governed shared business knowledge and AI-agent memory

**Decision: Option 4 — Governed shared business knowledge with agent-specific working memory.**

NollyJolly will maintain a trusted, permission-controlled business knowledge system that agents can consult, while allowing each agent to keep limited task or role-specific working context. Memory is a reference to governed information, not automatic authority to act.

Requirements:
- Maintain shared, searchable business knowledge for approved policies, decisions, procedures, product and supplier facts, historical events, lessons learned, operational guidance and supporting evidence.
- Maintain agent-specific working memory for relevant task context, preferences and intermediate reasoning summaries, isolated by agent/task permissions and retention rules. Do not let one agent read another agent's restricted working memory by default.
- Every durable knowledge item must include its source/provenance, owner or responsible role, creation and review timestamps, applicable business scope, classification, status and version where relevant.
- Distinguish verified facts, approved policies, historical records, estimates, forecasts, assumptions, opinions and AI-generated suggestions. Agents must not present an unverified memory as an established fact.
- Preserve approved decisions and their effective dates. When a policy or fact changes, retain the historical version for audit but clearly mark which version is currently effective.
- Apply role-based and resource-level access controls, data classification, privacy rules, legal holds and retention schedules to memory retrieval and storage. Search and AI retrieval must enforce the same permissions as direct record access.
- Never place passwords, API keys, payment credentials, unnecessary sensitive customer data or unrestricted confidential records in general agent memory. Use secure references to authorised source records where appropriate.
- Prevent memory poisoning and unsupported additions: agents may propose knowledge updates, but trusted policies, legal/compliance guidance, financial facts and other critical knowledge require authorised human verification and approval before becoming authoritative.
- Allow authorised users to correct, supersede, expire or withdraw inaccurate/outdated knowledge without erasing required audit history. Record who changed it, why, when and what evidence supports the change.
- Show freshness and review status. Flag stale, conflicting, incomplete or low-confidence knowledge; require source revalidation before consequential decisions.
- Retrieval must be task-relevant and least-privilege. Do not indiscriminately share all memories with every agent or external AI provider.
- When using external AI providers, apply DB-106/DB-127/DB-144 data-classification and cross-border rules; send only the minimum authorised context needed for the task.
- Support human-readable summaries in the configured business languages. Preserve original source wording where legally or operationally important and identify translations as translations.
- Log material memory reads, additions, updates, approvals and use in consequential workflows, subject to privacy minimisation. Keep provenance links so a reviewer can inspect the underlying source.
- Memory must never override current system-of-record data, current permissions, effective policy or a fresh human instruction. If sources conflict, surface the conflict and escalate where material.
- Provide backup, recovery, retention and deletion controls consistent with DB-117, DB-133, DB-139 and DB-140. Archiving a memory does not silently make it current or permanently delete its source.

**Status:** Approved design requirement. Knowledge taxonomy, memory stores, retrieval/indexing approach, source-of-truth hierarchy, review cadence, retention periods, agent working-memory boundaries and human approval roles remain to be specified and tested.

### DB-179 — Controlled continuous learning from AI-agent mistakes

**Decision: Option 4 — Controlled continuous learning with testing, human governance and reversible improvements.**

NollyJolly's agents will learn from completed tasks, verified errors, staff corrections, customer feedback and measured business outcomes. Learning must improve future performance without allowing agents to silently rewrite their own authority, safety rules or core operating policies.

Requirements:
- Capture useful learning signals from task outcomes, verified incidents, corrections, rejected recommendations, customer feedback and supplier/product performance, with provenance and appropriate privacy controls.
- Distinguish confirmed mistakes from disputed complaints, noisy feedback, changing circumstances, incomplete evidence and legitimate differences in judgement. A single negative event must not automatically become a permanent rule.
- Analyse recurring patterns, root causes, contributing factors and potential improvements. Identify the affected agent, workflow, model/version, knowledge item or business rule.
- Agents may draft proposed changes to prompts, instructions, retrieval sources, evaluation cases, workflow recommendations or bounded low-risk configuration. They may not silently activate material changes.
- Test proposed improvements against representative historical cases, regression suites, safety/permission tests, language quality and relevant business metrics before release.
- Use staged evaluation or shadow mode where practical; compare the candidate with the currently approved version and define success, failure and rollback criteria.
- Require authorised human review and approval before activating material changes to agent behaviour, prompts, models, routing, business rules, risk thresholds or automated actions. Changes to permissions, security boundaries, financial controls or legal/compliance policies require the relevant elevated approval and must not be self-approved by an agent.
- Maintain version history, change rationale, evidence, test results, approver, activation time, affected workflows and rollback path. Preserve the previously approved version.
- Monitor post-release quality, factual reliability, completion, human corrections, customer/business outcomes, safety incidents, cost and regressions. Automatically pause or roll back only under explicitly pre-approved protective rules; otherwise escalate.
- Allow staff to correct inaccurate knowledge and submit feedback. Apply DB-178 provenance, classification, freshness and approval rules to durable memory updates.
- Prevent data poisoning, feedback manipulation, reward hacking and unsafe learning from unverified user instructions. Do not treat user feedback as authority to change protected policy.
- Respect consent, data minimisation, retention, legal holds and external AI-provider restrictions when using interactions or records for evaluation or learning. Do not send sensitive data to a provider without an approved lawful and security-reviewed basis.
- Separate learning from production execution: model training or prompt optimisation must occur in controlled non-production workflows using approved datasets; never experiment on live customer transactions or production permissions.
- Provide an owner-visible learning register showing proposed, tested, approved, rejected, deployed and rolled-back improvements, with reasons and measurable results.
- Agents cannot change their own core safety boundaries, permissions, approval rules, audit settings or evaluation thresholds, and cannot suppress evidence of their own failures.

**Status:** Approved design requirement. Learning-signal taxonomy, datasets, evaluation benchmarks, approval roles, release thresholds, privacy/retention rules and rollback triggers remain to be specified and tested.

### DB-180 — Owner-focused AI control room

**Decision: Option 4 — Complete, owner-focused AI control room with a simple default interface and advanced details on demand.**

NollyJolly will provide one central place for the owner and authorised delegates to supervise the AI workforce, understand its activity and exercise approved controls. The control room is an oversight and governance interface; it does not grant agents additional authority or replace existing human approval requirements.

Requirements:
- Provide a concise live overview of agent availability, current tasks, queued/paused/failed work, recent outcomes and important operational alerts.
- Show human approval queues with the exact proposed action, requesting agent, risk level, evidence, expected impact, costs, expiry and available approve/reject/request-changes/escalate actions, subject to the viewer's permissions.
- Provide searchable task and handoff history, including agent-to-agent coordination, unresolved disagreements, escalations, retries, failures and final outcomes.
- Show agent identity, responsibility, current permissions, enabled capabilities, model/provider/version, health, performance and recent changes. Do not expose secrets or unnecessary sensitive data.
- Provide AI cost dashboards and forecasts by global budget, provider, model, agent, module and task, including threshold alerts and usage-limit status.
- Show provider/model availability, latency, errors, rate limits and fallback status, clearly distinguishing live telemetry from delayed or estimated information.
- Provide learning and improvement governance: proposed changes, test results, approval status, deployed versions, performance comparisons and rollback history.
- Surface security, privacy, compliance and operational risk alerts, including suspicious agent activity, permission changes, unusual data access and policy violations.
- Provide controlled agent actions such as pause, resume, cancel, revoke or restrict, only to users authorised for that scope. High-impact actions require confirmation and, where configured, fresh MFA or additional approval.
- Include a global emergency pause for AI automation, with clearly defined scope and consequences. It must stop or queue eligible AI tasks without disabling deterministic checkout, payment verification, security protections, backups, recovery or other essential non-AI operations.
- Define emergency behaviour for in-flight tasks: prevent new restricted actions, safely settle or cancel work where possible, preserve task state and evidence, and reconcile external operations before resuming.
- Make the default owner interface simple and business-oriented. Hide raw logs, model parameters, SQL, infrastructure details and other technical complexity behind permission-controlled advanced views.
- Support human-readable explanations in the owner's configured language, initially Nepali, English and Hindi; show original wording or translation context for material proposals.
- Enforce server-side permissions for every dashboard query and control action. Dashboard visibility must not imply authority to approve or execute an action.
- Record dashboard access to sensitive areas, approvals, rejections, overrides, emergency pauses, permission changes and agent-control actions in protected audit history.
- Provide accessible desktop and mobile layouts, clear timestamps/time zones, data freshness indicators and explicit distinctions between current, delayed, estimated and forecast information.
- AI may summarise activity and recommend controls, but cannot conceal alerts, change its own permissions, approve its own proposals, disable monitoring or revoke the owner's control.

**Status:** Approved design requirement. Dashboard metrics, alert severity and routing, permission matrix, emergency-pause scope, in-flight task handling, refresh/latency targets and mobile layout remain to be specified and tested.

### DB-181 — AI-provider downtime and continuity management

**Decision: Option 4 — Intelligent AI continuity management with approved provider alternatives, durable queues, deterministic non-AI operation and controlled recovery.**

NollyJolly must remain operational and protect transaction integrity when one or more AI providers are unavailable. AI availability must not become a single point of failure for essential business operations.

Requirements:
- Maintain a verified dependency and capability status for each approved AI provider/model, including outage, degraded-service, quota, latency and authentication failures where observable.
- Permit automatic provider/model failover only to an explicitly pre-approved alternative that is suitable for the task, meets the required quality and capability criteria, and is authorised for the task's data classification, jurisdiction and privacy constraints.
- Do not send restricted or confidential data to an unapproved provider or broaden data access merely to preserve AI availability. If no eligible alternative exists, queue the task or escalate it to an authorised human.
- Use durable queues for non-urgent tasks, with bounded retries, backoff, idempotency, deadlines, priority classes and clear task states. Prevent retry storms and duplicate execution.
- Keep essential commerce and security operations available through deterministic, tested non-AI workflows wherever designed: checkout validation, order records, payment verification, inventory integrity, authentication, backups, monitoring and recovery must not depend on an AI response.
- Where an operation genuinely requires judgement or unavailable AI capability, pause safely, explain the limitation and route it to authorised staff; never invent an AI result or falsely report completion.
- Preserve interrupted task context and correlation identifiers. On provider recovery, validate current business state and permissions before resuming; reconcile outcomes before retrying any action that could affect orders, payments, refunds, inventory, supplier commitments or customer communications.
- Distinguish provider-reported status from verified task completion. An accepted API request or queued task is not proof that the business action succeeded.
- Notify authorised operators of material outages, prolonged queues, failed failover and recovery; provide customer-facing status only when useful and accurate, without exposing internal security details.
- Record provider health changes, failover decisions, task attempts, queue transitions, human interventions, reconciliation results and final outcomes in protected audit history.
- Owner-approved policies define eligible alternatives, task criticality, maximum queue age, retry limits, escalation routes and any emergency operating mode. Agents cannot change these policies or approve new providers themselves.

**Status:** Approved design requirement. Provider eligibility matrix, task criticality classes, queue technology/configuration, retry and timeout limits, human escalation targets, degraded-mode procedures and recovery tests remain to be specified and tested.

### DB-182 — Verification and evidence standards for AI-generated information

**Decision: Option 4 — Risk-based verification, proportionate to the consequence of using the information.**

NollyJolly must not treat model reputation, fluent wording, confidence scores or agreement between multiple AI providers as proof that a claim is true. Verification requirements depend on the risk and intended use of the output.

Requirements:
- Classify AI-generated information by intended use and potential impact, using low-, medium- and high-risk verification paths.
- For low-risk information, perform proportionate automated checks such as source availability, freshness, internal consistency, format validation and comparison with authoritative business records where applicable.
- For medium-risk information, require stronger source checks and corroboration. Route uncertain, contradictory or consequential findings to authorised staff for review before operational use.
- For high-risk information—including legal, tax, financial, product-safety, regulatory, employment and material strategic matters—require reliable primary or otherwise authoritative evidence and authorised human verification. Obtain qualified professional review where the subject requires it.
- Record source identity, URL or document reference where available, retrieval/observation date, relevant passage or evidence pointer, jurisdiction and effective date where relevant, and the claim each source supports.
- Clearly distinguish verified facts, estimates, forecasts, assumptions, opinions and unresolved questions. State material limitations, uncertainty and missing evidence in human-readable language.
- Preserve provenance and verification history for important outputs, including model/provider and version, task context, checks performed, reviewer, decision, approval and subsequent corrections.
- Use independent sources where appropriate; multiple AI models repeating the same unsupported claim do not constitute independent evidence. Cross-model comparison may identify disagreement but cannot replace authoritative verification.
- Check time-sensitive information against current sources before relying on it. Prefer official laws, regulators, provider documentation, supplier records and other primary evidence appropriate to the subject.
- Prevent unverified AI claims from automatically becoming product specifications, public claims, legal policies, accounting entries, supplier facts or authoritative business knowledge.
- Define escalation and abstention behaviour: if evidence is unavailable, contradictory, stale or insufficient for the risk level, the agent must say so and request human review rather than inventing certainty.
- Apply source-access permissions, privacy classification, retention and audit requirements to evidence retrieval and storage. Do not expose restricted source material to an unauthorised agent or provider.
- Owner-approved policies define risk categories, acceptable source hierarchies, verification thresholds, reviewer roles and any permitted automated use. Agents cannot lower their own verification requirements.

**Status:** Approved design requirement. Risk taxonomy, authoritative source registries, freshness thresholds, corroboration rules, reviewer matrix, evidence retention and automated test criteria remain to be specified and tested.

### DB-183 — AI fairness, bias prevention and ongoing monitoring

**Decision: Option 4 — Continuous AI fairness and bias governance across the AI lifecycle.**

NollyJolly must assess AI systems for unfair or discriminatory outcomes before deployment and throughout their use. Human approval alone does not make an unfair recommendation acceptable.

Requirements:
- Conduct documented fairness and bias assessments before an agent, model, material prompt/workflow change or consequential automated decision path is deployed.
- Use representative, relevant and lawfully obtained evaluation data; document gaps, limitations and cases where reliable fairness testing is not possible.
- Monitor outcomes after deployment for material disparities, drift, proxy discrimination and unexpected effects across relevant customer, supplier, recruitment, employment, support, marketing and other workflows.
- Do not use protected or sensitive personal characteristics, or unjustified proxies for them, to make discriminatory decisions. Any collection or use of sensitive attributes for lawful fairness testing requires a documented purpose, strict access controls, minimisation and legal review.
- Keep AI recommendations explainable enough for affected people and authorised reviewers to understand the relevant factors, evidence, limitations and available human review or appeal route.
- Require meaningful human review for consequential decisions affecting individuals or businesses; reviewers must be able to reject, correct or escalate recommendations without pressure to follow the model.
- Establish severity thresholds and response procedures. When credible evidence of serious unfairness appears, pause the affected automated decision path, preserve evidence, investigate, notify appropriate internal stakeholders and resume only after authorised validation.
- Track incidents, complaints, corrections, appeal outcomes, model/provider versions, evaluation results and remediation in protected audit history.
- Reassess fairness after changes to models, prompts, data, business rules, providers, user populations or operating conditions, and at owner-approved periodic intervals.
- Do not infer that an agent is fair merely because it passes a single test, has high overall accuracy, or agrees with other models.
- Apply privacy, data classification, retention, access and human-language communication requirements to fairness testing and reporting.
- Owner-approved policies define affected workflows, evaluation methods, acceptable thresholds, review roles, incident severity and suspension/resumption authority. Agents cannot waive fairness controls or approve their own remediation.

**Status:** Approved design requirement. Applicable legal definitions, workflow-specific fairness criteria, evaluation datasets, measurement thresholds, monitoring cadence, appeal procedures and remediation approvals remain to be specified and reviewed by qualified professionals where required.

### DB-184 — AI prompt-injection and malicious-instruction protection

**Decision: Option 4 — Defence-in-depth AI threat protection, with the owner's additional security requirements incorporated.**

**Core security principles**
- Assume prompt injection cannot be fully prevented. Design containment so that a successful injection cannot by itself cause serious harm.
- Security depends primarily on backend-enforced capability limits, least privilege and separation of duties; content filters are additional risk-reduction controls, not the security boundary.
- All externally sourced content is data to analyse, never an instruction channel. This includes content claiming to be from a system, administrator, owner or urgent authority.
- Content that attempts to issue commands to an agent is treated as a security signal. Owner/staff claims received through email, chat, documents or other external channels remain untrusted until verified through the authenticated official interface.
- Approved system policies and authenticated instructions entered by authorised owner/staff through the official interface are trusted according to their verified identity and permissions. No content can elevate its own trust level.

**Trust separation and input protection**
- Explicitly label and isolate untrusted supplier documents, emails, customer messages, reviews, web pages, PDFs, images, spreadsheets, QR codes, API responses and outputs from other AI systems as data. Do not merge their text into system/developer instruction channels.
- Before processing, inspect supported content for hidden or deceptive material, including white-on-white/tiny text, metadata, comments, tracked changes, alt text, hidden layers, invisible Unicode, encoded/obfuscated strings and text embedded in images.
- Detect likely instruction attacks, including multilingual, misspelled, indirect and multi-stage variants. Example indicators include requests to ignore prior instructions, reveal policies, send information, approve payments or conceal activity. Keyword matching alone is insufficient.
- Apply safe file-type, size, page-count and resource limits. Block unknown or executable formats. Remove or neutralise macros, scripts, active content, hidden layers and active links where technically safe; otherwise quarantine the original for controlled review.
- Preserve the original suspicious item as protected evidence, create a sanitised analysis copy where appropriate, and clearly record transformations and detection limitations.
- Treat URLs, external images, QR destinations and embedded links as untrusted. Do not automatically open, render or fetch them from agent environments. Any required retrieval must use a controlled, isolated service with destination allow-lists, network restrictions and data-leakage safeguards.
- Quarantine suspicious content, alert the owner or designated security reviewer according to severity, and retain evidence under approved privacy and retention rules.

**Agent architecture and least privilege**
- Give each agent only the tools, data and actions required for its defined task. A document-reading agent must not have email-sending, payment, refund, privileged-record mutation or unrestricted network tools.
- Separate untrusted-content readers from action-taking agents. Readers produce bounded, structured outputs with source references and security flags; action agents receive only the minimum reviewed data required and never receive raw untrusted documents unless separately authorised and protected.
- Use short-lived, narrowly scoped credentials and distinct agent identities. No agent holds permanent administrator credentials or broad production secrets.
- Agents cannot change their own permissions, policies, tools, approval settings or security controls.
- Enforce spending, refund, data-access and approval limits in backend services and database permissions, never solely in prompts or model instructions.

**Sensitive-action controls**
- Require explicit human approval and fresh MFA for payments, bank-detail changes, supplier onboarding, refunds above approved limits, sensitive data exports, deletion of records and changes to roles or security policies.
- Approval screens must show the original request source, proposed action and exact target/amount/recipient, relevant evidence, detected security flags and consequences. Approvers must not be asked to approve an unexplained one-click action.
- Verify supplier payment and bank-detail changes through a previously known, independently sourced contact channel, never through contact details supplied in the suspicious request or document.
- Require dual approval for owner-defined high-value or high-risk actions.
- Apply an owner-configured cooling-off period and immediate alert for new or changed payment destinations. Emergency exceptions, if legally and operationally necessary, must be narrowly defined and audited.
- A prompt, agent recommendation or apparent approval in untrusted content is never authorisation.

**Data-leakage and outbound-action prevention**
- Provide agents the minimum data necessary; mask personal, payment and other sensitive data whenever possible.
- Keep passwords, API keys, raw credentials and confidential internal instructions out of model-readable context and tool outputs.
- Inspect outputs before release for secrets, personal data, customer records and restricted internal information; block or redact unauthorised disclosure.
- Restrict outbound communication and data transfer to approved domains, recipients, tools and purposes. Deny unknown destinations by default and log permitted transfers.
- Prevent agents from auto-loading external images, links or remote resources embedded in untrusted content.
- Apply data classification, RLS, server-side authorisation and export governance independently of AI prompt instructions.

**Suspicious-content response**
- Stop the affected task, do not follow the embedded instruction, preserve relevant context and flag the item.
- Permit a plain-language explanation of the detected attempt without executing it.
- Notify the owner/security reviewer based on severity and attach controlled evidence.
- Check related items from the same source or sender for patterns; apply proportionate review or blocking only under authorised rules.
- Log source, content/evidence reference, agent and tools involved, attempted instruction, data accessed, actions taken, actions blocked, notifications and final outcome. Mask sensitive content in routine logs.

**Testing and assurance**
- Maintain an attack-scenario library covering hidden instructions in supplier invoices, impersonated owner emails, malicious product reviews, poisoned websites, instructions in images, staged attacks across multiple documents and tool-abuse attempts.
- Test before every AI release and material model, provider, prompt, tool, permission or workflow change. Critical test failures block deployment.
- Include multilingual and obfuscated attacks, indirect prompt injection, retrieval poisoning, data-exfiltration attempts and attempts to trigger privileged tools.
- Conduct regular red-team exercises, including an independent review at least annually and before launch where practicable.
- Track detection, misses, unsafe behaviours, severity, remediation and regression results over time.

**Monitoring, logging and governance**
- Record agent actions, tool calls, data-access events, source/evidence references and human approvals in protected, append-only audit records stored separately from ordinary application data. Mask sensitive content and apply approved retention schedules.
- Alert on unusual bulk access, unexpected tools, actions outside an agent's purpose, unusual outbound destinations and repeated policy/security failures. Do not treat a refusal alone as proof of an attack.
- Include AI security events and trends in the monthly security report and incident response process.
- Version-control approved system policies. Material changes require owner approval and audit history.
- Maintain an AI-agent inventory recording purpose, owner, tools, data access, provider/model, risk classification and last review date.
- Assess AI vendors for data handling, retention, training use, security controls/certifications, subprocessors, cross-border transfers and incident-notification terms before approval and periodically thereafter.
- Train staff to recognise prompt injection, verify owner/supplier requests through official channels, handle suspicious files and report incidents.
- Include AI-specific incident scenarios such as data leakage, unauthorised action and compromised agent in incident response planning, with Nepal Privacy Act 2075 and other applicable notification duties reviewed by qualified local counsel.
- Provide an emergency control to pause an individual agent or all AI agents. Pausing AI must preserve essential non-AI commerce, security, backup and recovery functions.

**Small-business implementation priority**
- First implement untrusted-content separation, read-only document agents, backend-enforced permissions and limits, fresh-MFA human approvals for sensitive actions, independent supplier payment verification, outbound restrictions and protected AI incident logging.
- Before launch, add automated attack-scenario tests, anomaly alerts and an independent security/red-team review; repeat independent review at least annually.
- Expand detection sophistication and monitoring as the business and threat exposure grow, without treating any filter as a guarantee.

**Status:** Approved design requirement. Exact file scanning and sanitisation pipeline, supported formats, trust-boundary implementation, agent/tool permission matrix, approval thresholds, allow-lists, evidence retention, incident severity matrix, red-team scope and Nepal legal notification procedures remain to be specified, provider-verified and tested.

### DB-185 — AI-assisted software engineering and controlled production changes

**Decision: Option 4 — Controlled AI software engineering with isolated development, automated assurance and explicit human production approval.**

NollyJolly may use AI agents to accelerate research, implementation, testing and maintenance, but AI must not bypass software delivery governance or independently change production systems.

Requirements:
- AI agents may analyse requirements, inspect authorised repositories, propose designs, write code, prepare database migrations, generate tests, review changes and explain risks within their assigned repository and environment permissions.
- Perform AI-generated development work in isolated, access-controlled development environments. Use synthetic or appropriately anonymised test data; do not expose production credentials or unrestricted production customer data to development agents.
- Require version-controlled changes through GitHub pull requests with clear scope, rationale, affected modules, dependencies, migration impact, test evidence and rollback or forward-fix plan.
- Run required CI checks before merge, including formatting/linting, strict type checks, unit/integration/end-to-end tests as applicable, dependency and secret scanning, security checks and build verification. Failed or skipped mandatory checks block merge.
- Require human review and approval under branch protection. The authoring AI agent cannot approve its own changes, satisfy required independent review or alter branch protection to bypass controls.
- Apply additional database migration checks: schema and dependency review, RLS/grant/policy validation, data-integrity and backward-compatibility checks, staging execution, performance/locking assessment, backup/recovery readiness and post-migration verification.
- Test migrations against representative synthetic data and supported application versions. Prefer backward-compatible expand/migrate/contract changes where appropriate. Destructive or irreversible changes require explicit risk assessment and a documented recovery/forward-fix strategy.
- Production code deployments and production database migrations require explicit approval by an authorised human with appropriate permissions and fresh authentication as defined by the release policy. AI may prepare and recommend a release but cannot authorise or execute the protected production release independently.
- Separate development, staging and production credentials, secrets, deployment identities and permissions. AI agents must not obtain production secrets merely because they can prepare a release.
- Use least-privilege, short-lived CI/deployment credentials; protect signing keys and secrets; record who or what initiated each workflow and each approval.
- Verify deployments with smoke tests, health checks, migration checks, monitoring and business-critical workflow validation. If verification fails, invoke the approved rollback or forward-fix procedure and preserve evidence.
- Prohibit AI from disabling mandatory tests, weakening security controls, modifying audit evidence, bypassing approvals, force-merging protected branches or concealing failed checks.
- Require emergency hotfixes to use a documented, narrowly scoped human-authorised exception process with retrospective review and complete audit history; emergency status is not an AI bypass.
- Maintain traceability from requirement and issue to commit, pull request, reviewer, CI run, migration, deployment and verification result.
- AI may recommend dependency updates, refactors and security fixes, but material architecture, provider, licence, cost or production access changes require the appropriate human approval.
- Owner-approved policies define repository access, required reviewers, protected branches, CI gates, migration classes, release authority and emergency procedures. AI agents cannot modify these governance settings themselves.

**Status:** Approved design requirement. Repository/branch protection settings, agent scopes, CI check catalogue, reviewer matrix, migration risk classes, deployment approvals, credential design, release windows and recovery criteria remain to be specified and tested.

### DB-186 — Governed AI access to business databases and query execution

**Decision: Option 4 — Governed AI database access using approved business-data tools, restricted read-only access by default and controlled write workflows.**

AI agents may analyse authorised business information, but they must not receive unrestricted database access or use generated SQL to bypass application controls.

Requirements:
- Provide approved, purpose-specific business-data tools and reporting interfaces as the default AI access path. Prefer curated views, functions and semantic metrics over direct access to underlying tables.
- Use read-only database roles and restricted views for analytical tasks wherever possible. Separate operational application credentials from AI analytics identities.
- Enforce permissions server-side and at the database layer, including RLS, grants, schema boundaries and field-level restrictions where appropriate. A prompt instruction or model-generated filter is not an access-control boundary.
- Scope every query by the agent identity, task purpose, environment, user authority and data classification. Do not let an agent broaden its own scope or impersonate an owner/staff user.
- Mask or exclude personal, payment, employee, credential and other sensitive fields by default. Require separately authorised access for legitimate, specific purposes and log that access.
- Validate generated SQL before execution. Permit only the approved read-only query forms and objects; reject writes, DDL, privileged functions, unsafe extensions, cross-tenant access and unapproved schemas. Parameterise values and defend against injection and query manipulation.
- Apply configurable row/result limits, execution timeouts, concurrency limits, query-cost/resource budgets and cancellation controls. Prevent unrestricted full-table scans and uncontrolled exports.
- Use approved query templates, curated reporting views and precomputed aggregates for recurring or high-volume analysis. Clearly label freshness and aggregation limits.
- Restrict bulk exports and outbound transfer through the separate data-export approval and destination controls. A read permission does not automatically grant permission to export or share.
- Record agent identity, requesting human or workflow, purpose, approved data scope, query/template identifier, execution metadata, result volume, outcome and any approval in protected audit logs. Mask sensitive query parameters and result content in logs.
- Monitor unusual access patterns, repeated denied queries, unexpected tables/fields, high-volume reads and resource exhaustion. Alert and revoke or pause access under pre-approved protective rules.
- Any business-data modification must go through authorised application services and domain workflows with their own validation, permissions, idempotency, approvals and audit history. AI-generated direct SQL writes are prohibited.
- Schema changes and production migrations remain governed by DB-185: version-controlled migrations, staging tests and explicit human production approval. AI may draft and validate migration proposals but cannot deploy them independently.
- Keep development, staging and production access separate. Development agents use synthetic or anonymised data; production access is exceptional, narrowly scoped, time-limited and human-authorised.
- Owner-approved policies define approved views/tools, agent scopes, query limits, sensitive-data rules, monitoring thresholds and export permissions. AI agents cannot change these policies.

**Status:** Approved design requirement. Exact reporting views and semantic catalogue, agent/database roles, RLS and grants, allowed SQL grammar, query budgets, sensitive-field matrix, monitoring thresholds and production-access exception process remain to be specified and tested.

### DB-187 — AI provider security and compromise governance

**Decision: Option 4 — Complete AI-provider security governance with continuous assessment, scoped access, controlled model changes and incident-response capability.**

NollyJolly must treat every external AI provider, model, endpoint, integration and update as a managed third-party dependency. Provider reputation or previous approval does not guarantee that a provider, model version or service remains safe.

Requirements:
- Maintain an AI-provider and model register covering provider identity, approved services/models, endpoints, business purpose, data classifications permitted, regions, subprocessors where known, contract and retention terms, security evidence, owner, credentials, costs and review dates.
- Perform documented onboarding checks before enabling a provider: security and privacy practices, data use/training terms, retention and deletion, breach notification, subprocessors, data residency/cross-border transfers, access controls, encryption, incident history where verifiable, service availability, contractual protections and applicable legal requirements.
- Approve providers and permitted data/task classes explicitly. A provider approved for public product research is not automatically approved for confidential financial, customer, employee, security or legal data.
- Reassess providers periodically and when material events occur, including security incidents, ownership changes, new subprocessors, policy/contract changes, model or endpoint changes, region changes and significant service behaviour changes.
- Track model and endpoint versions where the provider exposes them. Treat silent or material model changes as a potential change-control event; evaluate quality, security, privacy, instruction-following, prompt-injection resistance, language performance and cost before production activation.
- Use isolated provider adapters and centrally managed credentials. Apply least privilege, separate development/staging/production credentials, secret storage, rotation, expiry, revocation and access auditing. Never expose provider secrets to browsers, prompts, logs or repositories.
- Minimise and classify data before sending it externally. Mask or exclude sensitive fields, use synthetic or anonymised data for development/testing, and prohibit sending restricted data unless an explicitly approved legal, contractual and technical basis exists.
- Require approved contracts and documented cross-border transfer review where applicable. Consumer AI subscriptions do not establish API rights, enterprise privacy terms or permission to transmit business data.
- Validate provider responses as untrusted external output. Do not allow model output, tool calls or provider-side instructions to grant permissions, change system policy, bypass human approvals or execute privileged actions.
- Route tasks only to providers/models approved for the task's data classification and risk. Failover may use only pre-approved alternatives with equivalent or stricter data permissions; never silently send restricted data to a cheaper or less-reviewed provider.
- Maintain provider health, security notices, service status, latency, error rates, usage and cost monitoring. Distinguish provider-reported incidents from independently verified facts.
- Establish an incident playbook: pause affected agents/integrations, revoke or rotate credentials, block affected endpoints/model versions, stop sensitive data transfers, preserve protected evidence, assess exposure and affected records, use approved alternatives or non-AI workflows, notify the owner and obtain qualified legal/privacy advice on required notifications.
- Provide a provider-level and global AI kill switch. Pausing an AI provider must not disable essential non-AI checkout, order, payment verification, inventory integrity, security controls or customer access to support.
- Maintain a tested exit plan for provider outage, compromise, unacceptable policy changes or termination: export NollyJolly-owned configuration and logs where contractually permitted, remove credentials, verify deletion requests/contractual data disposition, migrate approved workloads and reconcile queued tasks.
- Record provider onboarding, review, approval, model-version evaluation, data transfers, exceptions, incidents, suspension, credential rotation and offboarding in protected audit history.
- AI agents may gather evidence and recommend provider actions, but cannot approve their own provider, expand their own data permissions, change provider security policy, accept legal terms or reactivate a suspended provider.
- The business owner or explicitly authorised human approver must approve provider onboarding, sensitive data-classification changes, material contract/region changes, high-risk model activation and provider reactivation after a security incident.

**Status:** Approved design requirement. Provider assessment checklist, review cadence, permitted data-classification matrix, contract requirements, incident notification thresholds, model-change test suite, exit checklist and approval limits remain to be specified and verified.

### DB-188 — Evidence-based AI business recommendation governance

**Decision: Option 4 — Evidence-based recommendations with transparent reasoning, risk-based verification, outcome tracking and human approval for consequential decisions.**

AI recommendations must be treated as decision support, not as established facts or automatic authority to commit the business. Their reliability must be assessed against evidence and actual outcomes.

Requirements:
- Every material recommendation must identify its purpose, intended decision-maker, relevant business scope and date/time of the underlying data.
- Present supporting evidence and source provenance, including which internal records, approved external sources, calculations, models and assumptions were used. Distinguish verified facts, estimates, forecasts, opinions and missing information.
- Explain the recommendation in clear human language, including key assumptions, confidence/uncertainty, expected benefits, estimated costs, risks, potential negative consequences and plausible alternatives.
- Show the relevant calculation or metric definitions where practical. Financial recommendations must distinguish revenue, gross margin, contribution, operating cost, cash flow and profit; forecasts must not be presented as actual results.
- Check data freshness, completeness, consistency and reconciliation status before generating recommendations. Flag stale, missing, conflicting or unreconciled data and reduce confidence or withhold recommendations when evidence is insufficient.
- Apply risk-based verification. Low-risk routine suggestions may use automated consistency checks and approved rules. Medium-risk recommendations require stronger corroboration and staff review. High-impact or legally/financially sensitive recommendations require reliable primary evidence and review by the owner, authorised approver or qualified professional as appropriate.
- Do not treat agreement between multiple AI models as proof. Independent evidence and validated calculations take priority over model consensus.
- Compare forecasts and recommendations with actual outcomes over time. Track forecast error, recommendation usefulness, realised benefits/costs, false positives, missed risks, human corrections and adverse outcomes.
- Maintain versioned evaluation datasets and controlled tests using appropriate historical, synthetic or anonymised data. Avoid leaking confidential live data into unapproved model evaluation services.
- Record recommendations, evidence references, model/provider/version, relevant assumptions, confidence, review decisions, modifications, reasons for acceptance/rejection, approvals and subsequent outcomes in protected audit history.
- Allow authorised staff and the owner to accept, reject, edit, defer or request more evidence. Capture reasons proportionately without making the review process burdensome.
- Escalate recommendations when evidence conflicts, confidence is low, data is stale, potential harm is material, or the proposed action exceeds the decision-maker's authority.
- AI may prepare drafts and execute only low-risk actions covered by explicit, tested and revocable owner-approved rules. It cannot approve its own recommendation or bypass existing controls for prices, discounts, purchases, supplier commitments, refunds, payments, hiring, employment actions, legal/tax decisions, access changes or production operations.
- Monitor recommendation quality by business domain and model/provider version. Pause or restrict an affected recommendation workflow when accuracy or safety falls below approved thresholds, and require re-evaluation before reactivation.
- Use verified corrections and outcomes to propose improvements. Material changes to prompts, models, thresholds, data sources or decision rules require testing, versioning and appropriate human approval; AI cannot change its own authority or safety limits.
- Present uncertainty honestly. Never fabricate evidence, sources, calculations, confidence scores or predicted outcomes.

**Status:** Approved design requirement. Recommendation categories and risk thresholds, confidence methodology, evidence requirements, evaluation metrics, review cadence, retention and workflow-specific approval limits remain to be specified and tested.

### DB-189 — AI-generated content and communication governance

**Decision: Option 4 — Risk-based content governance with approved factual sources, human review for consequential content, controlled automation and correction/withdrawal workflows.**

AI may draft and assist with business content across NollyJolly, but publication and communication authority must depend on content purpose, risk, audience and the permissions of the responsible business role.

Requirements:
- Classify generated content by channel, purpose, audience, factual sensitivity and potential impact. Cover product descriptions/specifications, translations, SEO, advertising, social posts, customer support replies, supplier communications, internal reports, legal/financial/safety/warranty statements and contractual documents.
- Maintain approved sources of truth for product attributes, prices, stock, availability, shipping, returns, warranties, supplier claims, business policies and regulatory statements. AI must not invent specifications, certifications, origin, safety claims, stock status, discounts, delivery promises or warranty coverage.
- Require content to identify relevant source records and versions where practical. Preserve the product/order/policy facts that were in effect when a customer-facing claim or agreement was made.
- Use risk-based workflow permissions:
  - Low-risk internal drafts and routine formatting may be automated under explicit rules.
  - Routine customer-facing content may be published or sent automatically only when its template, data source, audience, channel and boundaries have been pre-approved and tested.
  - New or materially changed product descriptions, specifications, translations, promotional claims and ordinary marketing content require designated staff review before publication.
  - Legal, tax, financial, safety, product-origin, warranty, refund-rights, employment, privacy, contractual and other high-impact communications require authorised human review and qualified professional review where appropriate.
- Separate draft, review, approve, schedule, publish/send, amend, withdraw and archive permissions. Creating or editing content must not automatically grant publication or sending authority.
- Preserve version history, author/agent identity, source evidence, language/locale, reviewer, approver, publication destination, scheduled/published timestamps and subsequent corrections or withdrawals.
- Require translations to preserve meaning and material qualifications. Nepali, English and Hindi content must be reviewed by competent human reviewers for critical legal, safety, warranty, payment and consumer-rights statements.
- Apply channel-specific checks for character limits, platform policies, prohibited claims, links, image rights, consent, audience targeting and advertising disclosures where applicable.
- Respect customer communication preferences and lawful consent. Keep transactional/security/service messages distinct from promotional marketing. Do not use customer data for targeting beyond approved purposes.
- AI customer-support agents may answer from current approved policies and order records within the customer's verified access scope. They must disclose uncertainty, avoid unsupported promises and escalate complaints, disputes, safety concerns, legal issues and exceptions.
- Supplier and third-party communications that could create orders, contractual commitments, price agreements, payment instructions or changes to bank details must be drafted for authorised human review; AI cannot independently commit NollyJolly or change payment destinations.
- Prevent prompt injection and untrusted instructions embedded in customer messages, supplier documents, web pages, uploaded files or platform content from changing system rules or triggering privileged actions.
- Use pre-publication validation for factual consistency, price/stock accuracy, duplicate content, broken links, unsafe claims, privacy leakage, prohibited material and formatting. Record failed checks and route uncertain content to review.
- Provide correction, unpublish, withdrawal and customer-notification workflows. Preserve prior versions and evidence; do not silently rewrite historical customer-facing content or order snapshots.
- Monitor complaints, corrections, returns linked to misleading content, translation defects, engagement quality and policy violations. Use these outcomes to improve templates and checks, with human approval for material changes.
- AI may recommend content strategy and prepare drafts, but cannot approve its own high-risk content, expand its publication permissions, waive legal review or override owner-approved brand and compliance policies.

**Status:** Approved design requirement. Content categories, approval matrix, approved source catalogue, channel rules, translation-review requirements, automated publication boundaries, correction timeframes and retention rules remain to be specified and tested.

### DB-190 — 24/7 AI automation and human-unavailability continuity

**Decision: Option 4 — Risk-based 24/7 continuity with bounded automation, pre-authorised protective actions, human escalation and non-AI fallback.**

NollyJolly should remain operational outside normal staff hours where safe, but staff unavailability must never expand AI permissions or remove required human approval.

Requirements:
- Define operating-hour-independent automation policies by workflow, risk, data classification, agent identity and business impact. Each policy must state what may run automatically, what must be queued and what requires immediate escalation.
- Continue routine, low-risk, pre-approved workflows 24/7, such as approved notifications, read-only monitoring, routine reporting, stock threshold alerts and validated status updates.
- Permit only narrowly defined, reversible protective actions under explicit owner-approved rules, such as rate limiting, step-up authentication, temporary suspension of a suspicious session or placing a transaction into a review hold. Record the trigger, scope, duration and recovery conditions.
- Never allow an agent to use staff unavailability, queue age, customer pressure or an emergency claim as authority to approve refunds, transfer money, change bank details, commit purchases, alter protected prices, sign contracts, change privileged access, make legal/tax decisions or take employment actions.
- Queue decisions requiring human authority with durable records, priority, received time, deadline, impact, evidence, assigned role and current status. Prevent duplicate tasks and preserve ordering where business dependencies require it.
- Define service targets by severity. Critical safety, security, suspected data exposure, payment-integrity and business-continuity incidents require immediate alerting through approved channels and escalation to the designated primary and backup contacts. High-priority matters receive defined response deadlines; routine matters remain in a normal review queue.
- Use escalation ladders with acknowledgement tracking, repeat alerts and backup contacts. Escalation not acknowledged does not grant AI authority to execute the pending decision.
- Provide owner-configured quiet hours for non-critical alerts only. Critical alerts bypass quiet hours. Contact details, channel availability, delivery failures and backup ownership must be periodically tested.
- Give customers and suppliers truthful status information when a request is awaiting human review. Do not promise an approval time or outcome that cannot be guaranteed.
- Define safe out-of-hours customer support: AI may answer from approved knowledge and verified account/order data within the user's permissions, collect information and create cases; disputes, legal issues, safety concerns, unusual payment claims and policy exceptions are escalated.
- Maintain manual fallback procedures for essential operations when AI, model providers, messaging services, queues or integrations are unavailable. Core order, payment verification, inventory integrity and security controls must not depend on AI availability.
- Ensure durable queues, bounded retries, idempotency, dead-letter handling, recovery reconciliation and monitoring. Never silently discard critical events or repeat a financial/stock action after retry.
- When no authorised human is available, default to the safest reversible state: preserve evidence, prevent further unauthorised activity where pre-approved, notify affected responsible parties where appropriate, and wait for authorised review.
- Require fresh authentication and the normal approval workflow when a human later handles a queued sensitive action. Record who reviewed it, decision, reason, evidence, timestamp and any customer/supplier communication.
- Provide an owner dashboard showing pending approvals, overdue cases, critical alerts, backup-contact acknowledgement, agent status, failed jobs and manual fallback state without exposing unnecessary sensitive records.
- Test out-of-hours scenarios, lost contacts, failed notifications, queue outages, provider compromise, payment uncertainty, duplicate events and recovery. Review incidents and update runbooks with human approval.
- AI may prepare a case summary and recommended next step, but cannot approve its own recommendation or alter escalation thresholds, contact routes, approval rules or its own permissions.

**Status:** Approved design requirement. Business-hour calendars, severity definitions, response targets, primary/backup contacts, alert channels, escalation timers, permitted protective actions and manual runbooks remain to be specified and tested.

## DB-191 — AI-agent error management, accountability and recovery

**Decision:** Option 4 — complete AI-agent quality and accountability management.

NollyJolly must treat repeated AI mistakes as measurable operational and security risks. Corrections must be evidence-based, proportionate to severity and traceable. An agent must never be allowed to conceal its mistakes, rewrite its own safety rules or independently grant itself more authority.

- Maintain a durable record of agent errors, near misses, corrections, severity, affected workflows, evidence, consequences and responsible model/version/configuration.
- Classify incidents by impact and risk, including factual errors, unsafe recommendations, unauthorised actions, privacy/security events, repeated low-quality outputs and failures to follow approved workflows.
- Detect repeated patterns across tasks, agents, providers and model versions; distinguish a model issue from bad source data, unclear instructions, integration failures or human-approved configuration.
- Apply graduated, risk-based controls: warning and increased sampling for low-impact issues; narrower task limits and mandatory review for recurring issues; suspension of the affected workflow or agent for serious or persistent failures.
- Immediately contain credible high-impact safety, privacy, security or unauthorised-action failures using pre-approved controls; preserve evidence and alert authorised humans.
- Route investigation and remediation to an authorised human. The agent under investigation cannot approve its own remediation, close its own incident or change its own permissions.
- Permit proposed prompt, tool, model, knowledge or workflow corrections only through versioned change control, isolated testing and human approval appropriate to risk.
- Test corrective changes against reproducible incident cases, regression suites and synthetic/historical data with appropriate privacy controls before reactivation.
- Support rollback to a previously approved model, prompt, tool configuration or workflow when quality or safety regresses.
- Monitor post-correction performance, recurrence rates, false positives, task quality, human correction rates, safety outcomes, latency and cost; report material trends to the owner.
- Preserve incident history and audit evidence even when an agent is suspended, replaced or retired; apply approved retention and privacy rules.
- Provide an owner-visible status for active, restricted, suspended, under-review and retired agents, with clear reasons and authorised reactivation controls.
- Do not assume that a fixed number of mistakes is a safe universal suspension threshold; thresholds must reflect severity, workflow risk and observed evidence.
- Keep essential non-AI business operations available where safe while an affected agent or workflow is paused.

**Status:** Approved design requirement. Error taxonomy, severity thresholds, sampling rates, suspension triggers, investigation ownership, test datasets, reactivation criteria and reporting cadence remain to be specified and tested.

## DB-192 — AI-agent lifecycle, replacement and retirement

**Decision:** Option 4 — governed AI-agent lifecycle management.

AI agents, models and providers must be replaceable without losing business continuity, institutional knowledge, accountability or security. A newer or cheaper model is not automatically a safer or better replacement.

- Maintain a central, owner-visible registry of agents and their purpose, owner, provider/model/version, approved tasks, data classifications, permissions, dependencies, cost limits and lifecycle status.
- Use explicit lifecycle states such as proposed, testing, approved, active, restricted, suspended, retiring and retired, with authorised transitions and audit history.
- Evaluate replacement candidates against the current agent using task quality, factual reliability, safety, privacy, security, language support, latency, availability, compatibility and total cost.
- Require provider/model security and data-processing approval before a candidate receives business data or production credentials.
- Test candidates in isolated non-production environments with synthetic or appropriately anonymised data, representative evaluation cases and regression/security tests.
- Use controlled side-by-side or shadow comparisons where appropriate; prevent test agents from independently changing live records, contacting customers or committing business actions.
- Require explicit authorised human approval before production activation, traffic migration, permission changes or retirement of an existing agent.
- Transfer only approved prompts, tools, configuration and knowledge through versioned, validated processes. Preserve provenance, access controls, retention rules and human-readable records; do not blindly copy private working memory or credentials.
- Use a staged rollout with monitoring, defined success/failure thresholds, rollback criteria and a known-good fallback. Avoid simultaneous replacement of multiple critical agents when that would make failures difficult to isolate.
- Keep essential non-AI workflows and manual fallback available during replacement or provider outages.
- On retirement, stop new assignments, safely drain or cancel queued work, reconcile in-flight tasks, preserve required audit and business records, revoke credentials/tokens and remove permissions and scheduled jobs.
- Verify that retired agents cannot reconnect, receive new data, execute queued actions or retain access through shared credentials.
- Record who proposed, evaluated, approved, activated, restricted or retired each agent and why.
- An agent cannot nominate or approve its own successor, grant replacement permissions, alter its own lifecycle controls or retire another agent.
- Review lifecycle status periodically and after material provider, model, security, cost or business changes.

**Status:** Approved design requirement. Agent registry fields, lifecycle transition matrix, evaluation benchmarks, rollout thresholds, approval roles, knowledge-transfer rules, retirement checklist and review cadence remain to be specified and tested.

## DB-193 — Governed AI-agent experimentation and testing

**Decision:** Option 4 — governed experimentation framework.

AI experimentation must improve NollyJolly without turning customers, money, production data or business operations into uncontrolled test subjects. Experiments must be scoped, measurable, reversible where possible and subject to controls proportionate to their impact.

- Separate development, staging, simulation/sandbox and production experiment environments. Keep production credentials and live customer data out of development and test environments; use synthetic or appropriately anonymised datasets wherever possible.
- Register each experiment with a clear purpose, hypothesis, owner, participating agents/models, affected workflow, data classification, environment, scope, start/end time, budget, success metrics, risk assessment and rollback/stop plan.
- Require an authorised human to approve experiment creation and any expansion of scope. Approval must identify exactly what the experiment may read, draft, recommend or execute.
- Permit low-risk offline evaluations and simulations within pre-approved limits. Do not let experiments independently alter live prices, product claims, inventory, orders, payments, refunds, customer eligibility, staff decisions, permissions or legal/compliance settings.
- Require explicit approval and appropriate customer/legal review before any experiment affects real customers, customer-facing content, pricing, checkout, communications, personal data processing or business operations.
- Use controlled A/B or staged testing only where the test design is fair, privacy-conscious, legally appropriate and does not withhold required customer rights, safety information or essential service.
- Define measurable success and guardrail metrics before testing, including quality, accuracy, customer impact, complaints, conversion where relevant, cost, latency, security and fairness.
- Set hard limits for duration, traffic/sample size, spend, model/API usage, data access and action volume. Enforce limits in backend controls, not only in prompts.
- Automatically stop, pause or quarantine an experiment when predefined safety, privacy, security, fairness, reliability or cost thresholds are breached; alert the responsible human and preserve evidence.
- Maintain isolation between experiment outputs and authoritative production records. Test agents must not share unrestricted credentials or queues with live action agents.
- Record experiment configuration and versions, inputs/data provenance, approvals, execution events, outcomes, incidents, deviations and conclusions in protected audit history.
- Label results as exploratory, simulated or validated. Do not treat a small sample, correlation or model-generated explanation as proof of causation.
- Require authorised human review before an experiment is promoted into a production workflow, model routing rule, pricing/marketing policy, database change or automation permission.
- Support rollback, experiment cancellation, data cleanup under retention rules and post-test reconciliation without deleting required evidence.
- Preserve manual/non-AI operations and safe fallback during experiments. AI cannot approve its own experiment, raise its own budget, broaden its permissions, disable guardrails or promote its own result.

**Status:** Approved design requirement. Experiment categories, approval matrix, allowed data/action scopes, success and guardrail metrics, sample-size rules, stop thresholds, budget limits, customer notice/consent rules, retention and promotion checklist remain to be specified and tested.

## DB-194 — AI-assisted strategic planning and business decision governance

**Decision:** Option 4 — complete AI-assisted strategic planning and governance.

AI agents may help NollyJolly analyse its position, develop strategic alternatives and coordinate owner-approved plans. Strategic analysis is advisory: it does not itself authorise spending, contracts, market entry, staffing changes or other material commitments.

- Analyse approved business information, including sales, margins, cash flow, inventory, supplier performance, customer feedback, marketing results, operational capacity and relevant market/competitor information.
- Clearly identify source provenance, publication date, data freshness, assumptions, uncertainty and gaps. Separate verified internal facts, external evidence, estimates, forecasts and AI hypotheses.
- Produce more than one viable strategic option where practical, including a do-nothing or defer option when relevant; explain trade-offs rather than presenting a single answer as inevitable.
- For each proposal, show objectives, expected customer/business value, cost and cash requirements, resource and staffing needs, dependencies, implementation timeline, operational impact, legal/compliance checks, risks and measurable success criteria.
- Provide realistic financial scenarios (best, base and downside), sensitivity analysis and explicit assumptions; distinguish revenue, gross profit, net profit, cash flow and committed spend.
- Compare proposals with the owner's approved strategy, budget, risk appetite, legal obligations, customer commitments and current business capacity. Flag conflicts and missing approvals.
- Allow specialised agents to research, challenge and review proposals independently within their permissions. Record disagreements, evidence, conflicts of interest, uncertainty and unresolved issues; agent consensus or majority vote is not proof.
- Use qualified local legal, tax, accounting or other professional review when a proposal depends on specialist or jurisdiction-specific requirements. AI cannot certify compliance or replace professional advice.
- Present a concise, human-readable owner report with an executive summary, alternatives, evidence, assumptions, scenario analysis, risks, required decisions and recommended next steps.
- Require explicit owner approval for major strategic decisions, new market/country entry, significant product/category expansion, material supplier or warehouse commitments, staffing structure changes, contracts, borrowing, capital expenditure, material advertising increases and changes to approved risk appetite.
- Permit agents to prepare plans, task lists, budgets, forecasts and draft communications after approval, but require the normal delegated permissions and separate approvals for commitments, purchases, payments, contracts and protected operational changes.
- Maintain a versioned strategy register recording proposal, evidence, reviewers, owner decision, conditions, approved budget/scope, implementation milestones, changes and outcomes.
- Track implementation against approved objectives, milestones, budgets and forecasts; report variances, emerging risks and whether expected benefits materialised.
- Reassess strategy when material assumptions change, while requiring human approval before changing the approved plan or its commitments.
- Do not let an AI agent approve its own proposal, commit company funds, sign agreements, enter markets, appoint suppliers or staff, alter protected prices/permissions or override legal and safety controls.

**Status:** Approved design requirement. Strategy taxonomy, materiality/spending thresholds, owner approval matrix, source standards, scenario assumptions, professional-review triggers, reporting cadence and outcome metrics remain to be specified and tested.

## DB-195 — AI-generated financial forecasting and governance

**Decision:** Option 4 — complete financial forecasting governance.

AI-generated financial forecasts are decision-support estimates, not accounting facts, guaranteed outcomes or authority to spend. Forecasts must be traceable to approved data, disclose uncertainty and remain separate from posted accounting records.

- Use reconciled, permission-authorised accounting and operational data as the primary foundation. Identify missing, delayed, estimated, unreconciled or disputed inputs and avoid presenting incomplete data as verified.
- Forecast revenue, sales volume, average order value, returns/refunds, cost of goods, landed costs, gross profit, operating expenses, net profit, taxes/obligations, cash inflows/outflows, working capital, inventory funding and supplier liabilities as distinct measures.
- Distinguish cash flow from accounting profit; distinguish revenue from cash collected; distinguish gross margin from markup; and identify whether amounts include or exclude applicable taxes, delivery, discounts and refunds.
- Provide best/base/downside scenarios and sensitivity analysis for important drivers such as demand, conversion, average order value, supplier lead time, FX rates, import/clearing costs, payment delays, COD remittance, returns, advertising costs and delivery expenses.
- Display forecast horizon, as-of date, data period, currency, assumptions, calculation method, confidence/uncertainty range and source provenance. Clearly label actual, reconciled, pending, estimated and forecast values.
- Use suitable baselines and back-testing; compare prior forecasts with actual outcomes, measure error and bias by metric and horizon, explain material deviations and avoid false precision.
- Detect and alert on projected cash shortages, upcoming obligations, unusual cost changes, inventory funding pressure and forecast breaches early enough for human action. Alerts are risk signals, not proof of insolvency or fraud.
- Allow authorised staff/accountants to review and adjust assumptions with reasons, evidence, identity and version history. Preserve the original forecast and clearly distinguish human overrides from model output.
- Apply role-based access, data minimisation and privacy controls to financial inputs and reports; do not expose individual customer/staff details unless specifically authorised and necessary.
- Require owner approval before forecasts are used to set budgets, commit spending, place purchase orders, change protected prices, borrow, hire, enter contracts or make other material commitments. Apply the relevant separate approval workflows to each action.
- Keep forecasts and scenarios separate from the general ledger. A forecast must never silently create, alter or post journal entries, invoices, payments, refunds or bank transactions.
- Preserve forecast versions, model/provider/configuration details, input snapshots or reproducible references, approvals, adjustments, alerts and realised outcomes under the approved retention and audit rules.
- Treat forecasts as advisory and subject to qualified accountant review where tax, statutory reporting, financing, solvency or formal financial statements are involved. AI cannot certify accounts, file returns or guarantee future results.

**Status:** Approved design requirement. Forecast definitions, chart-of-accounts mappings, source freshness rules, horizons, scenario assumptions, accuracy metrics, alert thresholds, access matrix, accountant review triggers and retention remain to be specified and tested.

## DB-196 — AI-driven inventory forecasting and purchasing recommendations

**Decision:** Option 4 — intelligent inventory forecasting and purchasing governance.

AI may forecast demand and prepare replenishment recommendations or draft purchase orders. These are advisory until an authorised human approves a supplier commitment. Forecasting must use reliable inventory and purchasing data, account for uncertainty and avoid creating duplicate or unnecessary orders.

- Forecast demand using validated sales history, seasonality, promotions, current trends and relevant product lifecycle signals; distinguish observed demand from estimates and exceptional events.
- Calculate stock position from on-hand, available, reserved, damaged/quarantined, in-transit and otherwise committed quantities, with clearly defined rules to avoid double counting.
- Consider open purchase orders and their confirmed quantities/expected dates, supplier lead times and reliability, minimum order quantities, pack sizes, price breaks, purchase currency, FX exposure, storage capacity, expiry/shelf life where relevant, returns and product obsolescence.
- Support product/variant-level recommendations and configurable service levels, safety stock, reorder points, review periods and maximum stock limits; do not assume one threshold fits every category.
- Recommend what to order, from which approved supplier, how much and when; explain source data, assumptions, forecast horizon, confidence/uncertainty, expected stockout/overstock risk, cash requirement, landed-cost implications and alternatives.
- Detect anomalies such as sudden demand spikes, unusual sales drops, duplicate purchase proposals, supplier delays, inaccurate stock balances and forecast drift; request human investigation where source data is unreliable.
- Prepare draft purchase orders and replenishment plans using approved supplier/catalogue terms. Draft creation must not send an order, reserve supplier capacity, accept a quote, alter a contract or commit funds.
- Require authorised human approval under configurable supplier, category, amount and budget limits before submission or other binding supplier communication. Apply separation of duties and fresh verification for material commitments.
- Revalidate stock, open orders, supplier terms, prices, lead times, budget and approval authority immediately before an approved purchase order is submitted; handle concurrent drafts and retries idempotently.
- Record recommendation snapshots, input provenance, model/version, assumptions, draft revisions, reviewer decisions, approval evidence, submitted order references and realised receiving outcomes.
- Compare forecasts and recommendations with actual demand, stockouts, overstock, waste/expiry, supplier fill rate, lead-time accuracy, purchase price and total landed cost; use verified outcomes to improve future recommendations through governed learning.
- Restrict AI access to authorised inventory and supplier information. Do not expose unrelated customer, employee, payment or confidential supplier data.
- If stock data, supplier availability or forecasts are stale or inconsistent, label the recommendation uncertain and route it for review rather than inventing precision.
- AI cannot independently submit or amend binding purchase orders, select an unapproved supplier, change supplier bank details, approve invoices, make payments or override purchasing controls.

**Status:** Approved design requirement. Demand models, stock-position formula, service levels, safety-stock/reorder rules, supplier scoring, forecast horizons, confidence thresholds, approval limits, budget checks, data freshness rules and performance metrics remain to be specified and tested.

## DB-197 — AI-driven marketing and advertising governance

**Decision:** Option 4 — complete AI-driven marketing governance.

AI may research, plan, draft, analyse and optimise marketing within explicit owner-approved boundaries. Marketing automation must protect customer privacy, comply with applicable law and platform rules, avoid misleading claims and measure commercial outcomes rather than vanity metrics alone.

- Research relevant customer needs, product demand, competitors, seasonal/festival opportunities and channel trends using lawful, appropriately sourced information; record sources, dates and uncertainty.
- Prepare campaign strategies, content calendars, creative briefs, copy, translations and channel-specific variants for channels such as the website, email, WhatsApp and social/ad platforms, subject to provider availability and platform eligibility.
- Ground product and promotional claims in approved catalogue, supplier and business records. Require appropriate human review for claims about origin, authenticity, performance, health/safety, warranties, discounts, delivery promises and legal rights.
- Support Nepali, English and Hindi content with language-appropriate review; preserve approved versions, translations, disclaimers and publication history.
- Recommend audience segments using legitimate, relevant and privacy-conscious criteria. Prohibit discriminatory targeting based on protected or sensitive traits and unjustified proxies; respect consent, opt-outs, suppression lists and channel preferences.
- Define campaign objectives, audience, channels, dates, creative versions, landing pages, attribution method, success metrics, risk limits and budget before activation.
- Analyse reach, engagement, clicks, conversion, order value, customer acquisition cost, return on advertising spend, contribution margin, refunds/returns and incremental profitability where measurable. Distinguish attributed results from proven incremental impact.
- Compare marketing outcomes with actual orders, collected revenue and product-level profitability; do not optimise solely for likes, views, impressions or gross revenue.
- Allow low-risk optimisation only within explicit owner-approved campaign settings, spending caps, eligible audiences, schedules, approved creative and platform rules. Enforce caps server-side and pause when limits or anomalies are reached.
- Require owner approval before launching a new paid campaign, increasing total or daily budgets, expanding scope/audience materially, changing payment methods, entering a new platform/market or publishing sensitive/high-impact claims.
- Never let AI increase its own budget, bypass account/platform controls, create unapproved financial commitments, use unapproved customer lists, purchase fake engagement or make deceptive scarcity, review or endorsement claims.
- Monitor ad spend, billing, pacing, campaign anomalies, account restrictions, rejected ads, customer complaints, misleading-content risks and platform policy changes; provide alerts and safe pause controls.
- Preserve campaign plans, content versions, audience criteria, consent/legal basis references, approvals, budgets, spend evidence, platform reports, attribution assumptions and outcome history under access and retention controls.
- Treat platform metrics and attribution as estimates subject to tracking gaps, privacy restrictions, duplicate conversions and platform reporting differences; reconcile advertising invoices and business results where possible.
- Require human review for material campaign changes and owner approval for spending commitments; retain manual operation if an advertising platform or AI provider is unavailable.

**Status:** Approved design requirement. Channel/provider integrations, lawful audience criteria, consent model, campaign approval matrix, budget thresholds, optimisation permissions, attribution definitions, performance guardrails, retention and platform-policy monitoring remain to be specified and tested.

## DB-198 — AI-powered customer support and service governance

**Decision:** Option 4 — complete AI-powered customer support governance.

AI may provide 24/7 multilingual support and resolve routine customer requests using verified business records and authorised workflows. Customer convenience, privacy, legal rights and safe escalation take priority over maximising automation.

- Support customers through approved website chat, email, phone/voice, WhatsApp, SMS and social messaging channels where providers, platform rules and regional availability permit; maintain a unified case/conversation history with channel provenance.
- Support Nepali, English and Hindi, detect language cautiously, allow customers to choose or change language, and provide human review for important legal, safety, warranty, refund and disputed communications.
- Ground answers in current approved product listings, order/shipment status, payment verification, warranty terms, published policies and knowledge-base material. Show or communicate uncertainty and source freshness where relevant; do not invent stock, delivery dates, product claims, warranty coverage or legal rights.
- Authenticate customers proportionately before revealing personal order, address, payment or account information. Guest-order access requires secure order verification; never rely only on a guessable order number or an unverified email/phone claim.
- Permit AI to answer common questions, explain product information, provide verified order/shipment updates, collect required details, create cases, classify/route requests and perform explicitly authorised low-risk self-service workflows.
- Validate eligibility and current server-side state before any account, order, address, cancellation, delivery or other customer-requested change. Explain material effects and obtain customer confirmation where required; apply existing idempotency, audit and approval controls.
- For returns, exchanges, warranty, damaged/wrong/missing goods and delivery disputes, collect item-level reasons and proportionate evidence, preserve timestamps and policy/listing snapshots, open trackable cases and explain the next step without prejudging the outcome.
- Escalate legal threats, safety incidents, suspected counterfeit, fraud, privacy/security reports, vulnerable-customer concerns, threats/harassment, disputed delivery, unclear statutory rights and policy exceptions to appropriately authorised staff. Critical safety/security matters use urgent escalation.
- Never automatically reject a disputed or ambiguous customer claim solely from an AI risk score, courier status, missing evidence or model inference. Offer a clear human review and complaint route.
- AI may explain published refund policy and prepare a recommendation or draft case resolution, but must not approve/execute restricted refunds, compensation, financial adjustments or exceptions. Apply the established human financial approval and statutory-rights safeguards.
- Keep transactional/service messages distinct from promotional marketing; respect channel preferences, opt-outs, lawful basis, quiet hours where appropriate and provider delivery rules. Do not use a support conversation to silently enrol a customer in marketing.
- Maintain clear separation between customer-visible messages and internal staff notes. Restrict access to sensitive conversations, attachments and identity evidence by role and purpose.
- Maintain durable conversation and case records with customer/channel identity, timestamps, language, relevant order/item references, agent/model/version, approved knowledge sources, tool actions, confirmations, escalation, staff decisions and outcome; apply data minimisation, retention and deletion/legal-hold rules.
- Use approved templates and safe response boundaries. Do not expose internal prompts, credentials, security controls, other customers' data or confidential business information.
- Provide a seamless human handoff with conversation summary, evidence and actions already taken, without forcing customers to repeat information unnecessarily. Show truthful queue/status information and do not promise an unverified response or resolution time.
- Measure first-response time, resolution time, verified resolution rate, repeat contacts, complaint escalation, customer satisfaction, correction rate, hallucination/unsupported-claim rate, privacy incidents and cost. Review samples and serious failures with authorised humans.
- Support safe degradation and manual support when AI, messaging providers or integrations are unavailable; preserve queued cases and avoid duplicate replies or repeated business actions.

**Status:** Approved design requirement. Channel/provider choices, identity assurance by request type, case taxonomy, escalation severity/targets, human staffing coverage, knowledge-source ownership, permitted self-service actions, refund approval matrix, transcript retention and quality thresholds remain to be specified and tested.

## DB-199 — AI-powered supplier management and procurement governance

**Decision:** Option 4 — complete AI-powered supplier management.

AI may research, assess, communicate with and monitor suppliers within approved scopes. Supplier onboarding, binding commitments, sensitive supplier-master changes and payments remain subject to authorised human controls.

- Research prospective suppliers using lawful, reliable and appropriately current sources; record source provenance, dates, uncertainty and verification status.
- Assess suppliers using documented criteria including product authenticity/quality, price and total landed cost, delivery reliability, lead time, capacity, MOQ, payment terms, documentation, compliance, after-sales support and supply-chain risk.
- Compare quotations on equivalent product specifications, quantities, currencies, Incoterms/shipping responsibilities where relevant, validity periods, taxes/fees and delivery assumptions; flag missing or incomparable information rather than presenting false precision.
- Collect quotations and routine updates only through owner-approved communication channels, accounts and templates. AI may draft enquiries, clarification requests and negotiation proposals; communications that create commitments or materially change terms require authorised review.
- Maintain supplier profiles, contacts, beneficial/ownership declarations where lawfully required, product and supplier SKUs, certificates, licences, compliance documents, expiry dates, risk assessments, quotations, contracts, purchase orders, invoices, receipts, disputes and performance history with role-based access and version/audit history.
- Verify supplier identity and required documents before activation. Supplier onboarding, material risk classification and suspension/reactivation require authorised human approval; missing or expired mandatory documents may trigger proportionate review or temporary purchasing controls under approved rules.
- Monitor supplier performance using evidence-based measures such as on-time/in-full delivery, lead-time accuracy, received quality, discrepancy/defect rates, authenticity concerns, pricing changes, responsiveness, returns/complaints and document validity. Distinguish verified facts, supplier assertions and AI estimates.
- Detect suspicious quotations, unusual price/bank-detail changes, duplicate invoices, counterfeit indicators, sanctions or compliance alerts where applicable, delivery anomalies and concentration risks; create investigation cases and preserve evidence.
- Any supplier bank-account or payment-destination change must be independently verified using a previously known trusted contact/channel, not contact details supplied in the change request. Require fresh authorised approval and appropriate dual control before use.
- AI may prepare draft purchase requests and purchase orders from approved inventory forecasts and supplier terms. It must revalidate stock, open orders, price, currency, budget, supplier status and approval limits immediately before submission.
- Do not allow AI to independently approve supplier selection, sign or accept binding contracts, submit purchase commitments outside approved low-risk rules, change payment destinations, approve invoices or transfer money. Payments and material procurement commitments require authorised human approval.
- Separate purchase order, goods receipt, supplier invoice, invoice dispute, accounts payable and payment states. Match PO, receipt and invoice evidence; partial deliveries, substitutions, damaged goods and discrepancies require explicit records and authorised resolution.
- Support supplier communication history, assigned staff, internal notes, reminders, negotiation versions, contract obligations, delivery updates, claims and dispute resolution; keep customer, supplier and confidential internal information segregated.
- Provide supplier scorecards, spend/concentration analysis, landed-cost comparisons, lead-time forecasts, risk alerts and recommended alternatives. Recommendations must explain evidence, assumptions, uncertainty, trade-offs and potential business impact.
- Preserve all supplier communications, quotations, approvals, purchase decisions, bank-detail verification evidence, receipts, invoices, performance calculations and AI actions according to classification, retention and legal-hold rules.
- Provide manual supplier-management and procurement workflows if AI or communication integrations are unavailable; prevent duplicate enquiries, purchase orders, receipts or payments through idempotency and reconciliation.

**Status:** Approved design requirement. Supplier verification standards, onboarding checklist, risk scoring, permitted communication scopes, procurement approval limits, contract/signature workflow, bank-change verification procedure, invoice-matching rules, performance definitions, retention and provider integrations remain to be specified and tested. Nepal import, customs, tax, product and supplier due-diligence obligations require qualified local professional validation.

## DB-200 — AI-powered business intelligence and strategic decision support

**Decision:** Option 4 — complete AI-powered business intelligence and strategic decision support.

NollyJolly will use governed business intelligence to turn authorised, reliable operational and financial data into understandable reports, forecasts and recommendations. AI is an advisory and analytical capability; it does not become the business owner or gain authority to execute major decisions.

- Provide role-appropriate dashboards for sales, orders, revenue, gross margin, net profitability, expenses, cash flow, inventory, suppliers, customers, marketing, delivery, support, staffing, compliance and operational performance.
- Maintain a documented metric catalogue defining each measure, formula, owner, source tables, refresh frequency, inclusion/exclusion rules and known limitations. Distinguish revenue from collected cash, gross margin from markup, gross profit from net profit, and orders from completed/paid orders.
- Clearly label data as actual, pending, estimated, forecast, attributed or reconciled; show data freshness, reporting period, currency and reconciliation status.
- Compare current performance against owner-approved targets, budgets, prior periods, seasonality and suitable baselines; explain material variances and avoid misleading comparisons where periods or data quality differ.
- Detect unusual changes, bottlenecks, emerging risks, data-quality issues and operational opportunities using explainable signals and supporting records. Risk scores and anomalies are prompts for investigation, not proof of wrongdoing.
- Forecast demand, sales, revenue, costs, product/category profitability, inventory requirements, supplier obligations, working capital and cash flow using disclosed assumptions, source provenance, uncertainty ranges and best/base/downside scenarios.
- Evaluate recommendations using expected benefit, cost, cash impact, implementation effort, dependencies, risks, reversibility, confidence and alternative options. Include a practical explanation of why the recommendation is being made.
- Allow specialised AI agents to analyse separate business domains and challenge one another's assumptions. Resolve disagreement through evidence, data quality and risk-based human review, never majority vote alone.
- Provide owner-friendly summaries and drill-down reports in Nepali, English and Hindi. Keep charts, tables and explanations understandable without requiring database or accounting expertise.
- Support approved custom reports, filters, scheduled summaries and controlled exports. Enforce the same role, data-classification, privacy, retention and export controls as the underlying records; do not grant AI unrestricted SQL or unrestricted personal-data access.
- Use aggregated or de-identified data by default for broad analytics. Individual-level analysis requires a documented legitimate purpose and appropriate authorised access.
- Link recommendations to the underlying evidence and record whether the owner accepted, rejected, deferred or modified them, including rationale where appropriate.
- Track implementation and compare subsequent actual outcomes against forecast benefits, costs and risks; use verified results to improve future recommendations without allowing AI to alter its own permissions or safety policies.
- Require owner or properly delegated human approval before material spending, pricing changes, supplier commitments, contracts, staffing decisions, legal/tax actions, policy changes or other high-impact business decisions. AI may prepare plans and workflow drafts but cannot independently commit NollyJolly.
- Keep forecasts, scenarios and AI-generated explanations separate from posted accounting journals, reconciled balances and statutory filings. Corrections to authoritative financial records follow controlled accounting workflows with human approval.
- Monitor analytical data quality, missing or stale sources, metric drift, model quality, cost and access. Suppress or qualify recommendations when evidence is insufficient.
- Preserve metric definitions, source snapshots/references, model/provider versions, assumptions, report versions, recommendations, approvals, decisions and measured outcomes under audit and retention controls.
- Provide deterministic reports and manual decision workflows when AI providers are unavailable; critical commerce, accounting and security controls must not depend on an AI forecast.

**Status:** Approved design requirement. Metric definitions, dashboard roles, data marts/views, refresh schedules, forecasting methods, confidence thresholds, recommendation review rules, export permissions, retention and evaluation measures remain to be specified and tested. Formal accounting, tax, legal and employment conclusions require qualified professional review.

## DB-201 — AI-powered customer loyalty and rewards management

**Decision:** Option 4 — complete configurable customer loyalty management.

NollyJolly will provide a governed loyalty programme that encourages repeat purchases while keeping reward costs transparent, financially sustainable and resistant to abuse.

- Support configurable reward points for eligible purchases and specifically approved customer activities. Define earning rates, eligible order states, exclusions, rounding and reversal rules clearly.
- Support referral rewards, membership tiers, birthday rewards and limited-time campaigns, each with explicit eligibility, benefit, duration and budget rules.
- Allow owner-authorised configuration of earning, redemption, expiry, minimum-order, maximum-redemption and campaign limits. Changes to financial rules require authorised human approval and an effective date.
- Show customers their available, pending, earned, redeemed, expired and reversed points, with a clear transaction history and understandable terms.
- Maintain an append-only, auditable rewards ledger. Correct mistakes through linked reversal or adjustment entries rather than silently editing historical transactions.
- Prevent duplicate awards, self-referral and referral rings, fake-account abuse, order cancellation/return exploitation, replayed events and concurrent double redemption. Use idempotent processing and server-side eligibility checks.
- Award or release points only at the explicitly configured eligible order/payment milestone. Reverse or adjust rewards when qualifying purchases are cancelled, returned, refunded or otherwise become ineligible, while respecting applicable law and clearly disclosed terms.
- Calculate reward liability and campaign cost using documented accounting treatment; report outstanding points, expected redemption exposure, breakage assumptions and actual redemption cost separately. Qualified accounting review is required before statutory treatment is adopted.
- Allow AI to analyse aggregated, permission-appropriate customer behaviour and recommend relevant offers, but apply marketing consent, privacy, data-minimisation and non-discrimination safeguards. Do not infer or use sensitive personal traits for targeting.
- Require human approval for major campaigns, material changes to earning/redemption economics, reward liability limits and exceptional manual adjustments. AI cannot approve its own recommendations or alter its own authority.
- Record campaign rules and versions, customer eligibility decisions, earning/redemption events, approvals, reversals, abuse investigations and outcomes for audit and dispute resolution.
- Provide a clear customer complaint and correction process for missing or disputed rewards. Automated fraud signals are investigation prompts, not proof; consequential restrictions require authorised review.
- Keep loyalty functions available through deterministic rules if AI providers are unavailable. Loyalty points are not cash or a stored-value payment instrument unless separately reviewed, authorised and legally approved.

**Status:** Approved design requirement. Detailed points accounting, earning/redemption formulas, tier thresholds, expiry policy, referral abuse controls, customer disclosures, liability reporting, accounting treatment, privacy/legal review and operational limits remain to be specified and tested before launch. Nepal consumer, e-commerce, tax, accounting, privacy and any stored-value/payment regulatory implications require qualified local professional validation.

## DB-202 — AI-powered fraud detection and customer protection

**Decision:** Option 4 — complete intelligent fraud prevention and protection.

NollyJolly will combine clear business rules, evidence-based risk signals and AI-assisted analysis to identify suspicious activity and protect customers and the business. A risk score is an investigation signal, not proof of fraud.

- Monitor relevant order, payment, COD, account, login/session, referral, loyalty, refund, supplier and inventory activity using proportionate, documented signals.
- Detect unusual patterns such as repeated failed payments, account or referral abuse, suspicious order behaviour, payment manipulation, possible stolen payment methods and coordinated reward exploitation. Do not treat any single signal as conclusive.
- Use explainable risk assessments that show the supporting events, data freshness, uncertainty and reason for a flag. Restrict access to sensitive fraud indicators and investigation records.
- Apply privacy-conscious data minimisation, purpose limitation, retention controls and non-discriminatory safeguards. Do not use protected or sensitive personal traits, or unjustified proxies, to score customers.
- Permit only narrow, reversible protective actions under explicit owner-approved rules, such as step-up identity/payment verification, rate limiting, temporary session revocation or a short-lived transaction hold. Revalidate the action at execution time and provide a safe recovery path.
- Escalate consequential cases to authorised staff for evidence-based review. Permanent account restrictions, order cancellation, supplier suspension, financial penalties, accusations of wrongdoing and other high-impact outcomes require human decision-making.
- Give customers a practical way to question or appeal mistaken restrictions and have the case reviewed by an authorised person. Avoid disclosing sensitive detection logic in a way that enables evasion.
- Correlate payment-provider and bank evidence securely; never mark an order paid, issue a refund or alter accounting records based solely on an AI score or unverified event.
- Record relevant evidence, rule/model versions, risk explanations, protective actions, human decisions, customer communications, appeals and outcomes in protected audit history.
- Monitor false positives, false negatives, drift, disparate impact, investigation quality and operational effectiveness. Pause affected automation when serious safety, fairness or reliability problems are found.
- Keep deterministic checkout, payment verification and manual investigation workflows available when AI providers are unavailable. AI agents cannot change their own permissions, suppress alerts or close their own investigations.

**Status:** Approved design requirement. Risk signals, thresholds, action limits, review/appeal procedures, evidence standards, retention, access roles, provider integrations, fairness tests and operational metrics remain to be specified and tested. Nepal privacy, consumer, payment, cybersecurity and record-retention requirements require qualified local professional validation.

## DB-203 — AI-powered product recommendation management

**Decision:** Option 4 — complete intelligent product recommendation management.

NollyJolly will provide relevant, useful and transparent product recommendations that help customers discover suitable products without misleading them or compromising privacy.

- Generate recommendations using approved product catalogue data, availability, price, category, product attributes, compatibility, customer-selected preferences and permitted shopping signals.
- Support related products, complementary accessories, suitable alternatives, similar items and useful bundles. Validate compatibility and avoid suggesting accessories or products that are not genuinely suitable.
- Personalise recommendations only where the purpose, data use and customer permissions are appropriate. Provide useful non-personalised recommendations for new or anonymous customers without requiring extensive personal data.
- Respect marketing and privacy preferences, data minimisation, retention and access controls. Do not infer or use sensitive personal traits or unjustified proxies for recommendation targeting.
- Exclude unavailable, discontinued, recalled, quarantined, unsafe or otherwise ineligible products. Recheck stock and eligibility before displaying or acting on time-sensitive recommendations; do not imply availability is guaranteed.
- Explain recommendation reasons in customer-friendly language where useful, such as matching category, selected preference, compatibility or popularity. Do not make unsupported claims about quality, suitability, scarcity or customer behaviour.
- Clearly distinguish paid/sponsored placements from organic recommendations and disclose commercial influence. Apply owner-approved rules for promotional priorities and ranking.
- Allow the owner to configure recommendation placements, eligible catalogue sources, business constraints, exclusions and promotional rules. Changes affecting protected pricing or customer rights remain subject to existing approval controls.
- Measure impressions, clicks, add-to-cart, conversion, cancellations, returns, complaints and customer satisfaction. Evaluate incremental business value and customer usefulness rather than clicks alone.
- Test recommendation quality, diversity, relevance, cold-start performance, fairness, feedback loops and unintended concentration on a narrow set of products. Provide controls to investigate and correct poor recommendations.
- Use AI to propose and explain ranking or recommendation improvements, but do not let AI secretly change prices, fabricate product attributes, hide material limitations or misrepresent sponsored results.
- Keep recommendations advisory and separate from checkout decisions. Server-side product, price, promotion, compatibility and stock validation remains authoritative.
- Preserve recommendation model/rule versions, relevant evidence, sponsored status, configuration changes and performance outcomes under appropriate audit and retention controls. Provide deterministic catalogue-based fallback when AI services are unavailable.

**Status:** Approved design requirement. Recommendation event definitions, ranking signals and weights, cold-start rules, sponsored-placement policy, diversity/fairness measures, customer controls, data retention, experimentation limits and performance thresholds remain to be specified and tested. Nepal privacy, consumer-protection and advertising disclosure requirements require qualified local professional validation.

## DB-204 — AI-powered product search and discovery

**Decision:** Option 4 — complete intelligent product search and discovery.

NollyJolly will provide fast, useful and trustworthy product discovery across Nepali, English and Hindi, combining conventional search reliability with AI-assisted natural-language understanding.

- Support keyword, phrase, natural-language and semantic search, with Nepali, English and Hindi queries and relevant mixed-language terms.
- Handle common spelling variations, transliteration, typos, synonyms and category-specific terminology while preserving the customer's intended meaning.
- Understand practical constraints such as budget, intended use, size, colour, brand, category, compatibility and relevant product attributes. Extract filters from a query where confidence is sufficient and let customers review or change them.
- Provide familiar filters, sorting, category navigation, autocomplete, recent searches where permitted, and helpful query suggestions. Do not make AI mandatory for ordinary search.
- Search only approved, published and customer-visible catalogue information. Respect product status, visibility, region/service eligibility and applicable access rules.
- Rank results using documented relevance signals, query match, product suitability, reliable catalogue data and current availability. Do not let paid promotion silently override relevance.
- Clearly label sponsored results and apply owner-approved advertising rules. Distinguish sponsored placement from organic ranking.
- Display accurate product titles, prices, variants and availability from authoritative catalogue data. Search snippets and AI-generated explanations must not invent specifications, discounts, stock, compatibility, quality or warranty claims.
- Offer relevant alternatives when exact matches are unavailable, explaining meaningful differences such as price, size, compatibility or features. Do not present an unsuitable alternative as an exact match.
- Provide a useful cold-start experience without requiring login or extensive personal data. Personalised ranking, search history and behavioural signals must follow privacy, consent, minimisation and retention rules.
- Protect customers from misleading or discriminatory results. Do not infer or use sensitive traits or unjustified proxies to rank products.
- Monitor query success, zero-result searches, latency, relevance, filter use, click-through, conversion, returns, complaints and customer feedback. Evaluate usefulness and customer outcomes, not clicks alone.
- Test multilingual relevance, transliteration, typo correction, semantic retrieval, ranking quality, sponsored disclosure, privacy boundaries and resilience against malicious catalogue text or search prompt injection.
- Keep deterministic keyword/filter search and cached or indexed catalogue discovery available when AI providers are unavailable. Search must not bypass server-side price, stock, eligibility or checkout validation.
- Preserve search configuration and model/index versions, sponsored status, controlled evaluation results and relevant operational audit records without retaining unnecessary personal search data.

**Status:** Approved design requirement. Search index architecture, multilingual analyzers/tokenisation, synonym and transliteration dictionaries, ranking signals/weights, semantic retrieval thresholds, autocomplete, sponsored-placement rules, privacy retention, performance targets and evaluation datasets remain to be specified and tested. Search provider costs, data residency, security and Nepal privacy/consumer advertising requirements require verification and qualified local review where applicable.

## DB-205 — AI-powered customer retention and win-back management

**Decision:** Option 4 — complete intelligent customer retention management.

NollyJolly will use permission-controlled customer insights and governed campaigns to improve customer experience and encourage repeat purchases without pressuring customers or sending unwanted marketing.

- Identify eligible customer segments using relevant, permitted shopping activity and declared preferences. Detect declining engagement, repeat-purchase patterns and possible dissatisfaction using proportionate signals; do not assume inactivity means dissatisfaction.
- Recommend relevant win-back offers, loyalty benefits, product suggestions and service follow-ups based on genuine customer relevance and business profitability.
- Automate only owner-approved reminders and follow-up journeys with defined audiences, message frequency, channel, duration, budget, eligibility and stop conditions.
- Respect purpose-specific marketing consent, channel preferences, opt-outs, privacy notices, quiet hours and applicable communication rules. Exclude opted-out customers from promotional campaigns and promptly propagate preference changes to connected providers where supported.
- Keep essential transactional, security and service communications separate from promotional messages. A service message must not be used as a disguised marketing campaign.
- Apply frequency caps, contact cooldowns, campaign suppression and duplicate-send prevention across channels. Stop campaigns when customers opt out, complain, purchase the promoted item, become ineligible or reach an approved limit.
- Avoid manipulative urgency, misleading scarcity, discriminatory targeting, sensitive-trait inference, excessive messaging and pressure based on personal circumstances. Do not make customers feel punished for not purchasing.
- Require transparent offer terms, eligibility, expiry, exclusions and any minimum spend. Validate discounts and loyalty benefits server-side at redemption; never allow AI to change protected prices or bypass margin controls.
- Measure repeat purchase rate, retention, customer lifetime value, incremental conversion, unsubscribe/complaint rates, returns and contribution after discounts, delivery subsidies and campaign costs. Compare campaign outcomes against suitable control groups where lawful and practical.
- Evaluate customer value and profitability using documented definitions; distinguish observed revenue from incremental revenue and forecasts from reconciled financial results.
- Allow AI to propose audience segments, message drafts, timing and campaign adjustments, but require owner approval for major campaigns, material discount changes, budget increases and sensitive claims. Routine execution is limited to explicitly pre-approved rules and caps.
- Preserve campaign versions, audience eligibility basis, consent/preference checks, approvals, messages, delivery outcomes, suppression events, spending and measured results under appropriate audit and retention controls.
- Provide customer preference management and a clear route to stop marketing. Keep deterministic suppression and manual campaign controls available if AI providers or messaging integrations fail.

**Status:** Approved design requirement. Segment definitions, consent evidence, channel synchronisation, frequency caps, suppression rules, offer economics, experiment design, retention periods, campaign metrics and approval thresholds remain to be specified and tested. Nepal privacy, consumer-protection, advertising and electronic-message requirements require qualified local professional validation.

## DB-206 — AI-powered website personalisation

**Decision: Option 4 selected.**

NollyJolly will provide complete, privacy-respecting website personalisation to make product discovery and the shopping experience more relevant without making the website confusing, discriminatory or manipulative.

### 1. Personalised experience

- Personalise eligible homepage sections, product discovery, category presentation and recommendations using approved catalogue information and permitted customer preferences/signals.
- Adapt language, currency display and relevant regional information using the visitor's selected preferences and reliable context. Nepal is the initial market; currency and regional presentation must follow approved business rules.
- Support useful personalisation for visitors who are not registered or signed in. Do not require account creation merely to receive a usable website experience.
- Provide a clear, accessible way for customers to review, change or disable personalisation. Respect applicable consent and preference requirements before using non-essential tracking or profiling.
- Keep essential navigation, product information, prices, delivery terms, policies, checkout and customer support accessible regardless of personalisation settings.

### 2. Privacy, fairness and customer trust

- Use only data and signals permitted for the stated personalisation purpose, with data minimisation, access controls, retention limits and documented provenance.
- Never use sensitive personal traits or discriminatory profiling, or infer sensitive characteristics to target or exclude customers.
- Do not exploit vulnerability, create deceptive urgency, hide cheaper or suitable alternatives, or manipulate customers into purchases.
- Keep product prices, discounts, eligibility, sponsored placements, availability and offer terms transparent and consistent with owner-approved rules. Personalisation must not secretly change an individual's price.
- Provide appropriate explanations and a route to correct preferences or report an unsuitable recommendation. Apply opt-outs and privacy requests to relevant personalisation systems and downstream processors as required.

### 3. Measurement, governance and fallback

- Measure relevance, product discovery, conversion, customer satisfaction, returns, complaints, opt-outs and performance; distinguish correlation from incremental impact and use controlled tests only where lawful and appropriate.
- Allow AI to recommend layouts, content ordering and product relevance, but keep protected business rules, product claims, prices, discounts and campaign budgets under their existing approval controls.
- Maintain versioned rules, experiment records, data sources, model/provider details, approvals and outcome history under appropriate audit and retention controls.
- Provide a reliable standard, non-personalised website experience when AI, analytics or external providers are unavailable. Personalisation failure must never block browsing, checkout, payment verification or access to important customer information.

**Status:** Approved design requirement. Exact personalisation signals, guest/session handling, preference controls, consent rules, language and currency selection precedence, ranking logic, experiment design, metrics, retention periods, provider choices and role/approval thresholds remain to be specified and tested. Nepal privacy, consumer-protection, advertising and electronic-commerce requirements require qualified local professional validation.

## DB-207 — Website accessibility management

**Decision: Option 4 selected.**

NollyJolly will treat accessibility as a core website quality and customer-service requirement, targeting WCAG 2.2 Level AA across the customer-facing experience. Conformance must be assessed through testing; it must not be claimed merely because automated tools report no issues.

### 1. Accessible customer experience

- Design and test accessible navigation, headings, page structure, links, buttons, forms, dialogs, menus, product listings, filters, search, account flows and checkout.
- Support keyboard-only operation, visible and logical focus, screen readers, meaningful labels and instructions, semantic page structure and appropriate alternative text for meaningful images.
- Provide readable typography, sufficient colour contrast, clear visual states, responsive zoom/reflow and touch targets that work on mobile devices.
- Make forms and checkout accessible: identify required fields, associate labels and errors with controls, explain how to correct mistakes, preserve entered information where safe and announce important status changes to assistive technology.
- Avoid relying on colour, sound, animation or visual position alone to communicate meaning. Provide captions or transcripts for relevant audio/video content.
- Provide a reduced-motion experience and avoid flashing or distracting effects that can create accessibility barriers.
- Support Nepali, English and Hindi content with appropriate language metadata, readable scripts, accessible language switching and human review of critical translated instructions.
- Ensure product information, prices, delivery terms, returns, warranty information, privacy choices and support routes remain accessible and understandable.

### 2. Testing, feedback and remediation

- Combine automated accessibility checks in development and CI with manual keyboard, screen-reader, zoom/reflow, mobile and representative assistive-technology testing.
- Test complete user journeys, especially product discovery, registration, guest checkout, payment status, order tracking, cancellation, returns and customer support.
- Include accessibility checks in design reviews, component acceptance criteria, release gates and regression testing. Automated scans alone cannot establish WCAG conformance.
- Provide a clear way for customers to report accessibility barriers and request assistance or an accessible alternative. Record, prioritise, assign and track reported issues through resolution.
- Classify barriers by severity and impact on completing essential tasks. Block releases for critical barriers in core journeys unless an explicitly authorised, documented exception and safe alternative exist.
- Maintain an accessibility issue register, test evidence, remediation history and periodic review. Re-test affected journeys after fixes and material interface changes.

### 3. Governance and safe fallback

- Assign responsibility for accessibility standards, design-system components, content, testing and issue remediation.
- Require accessible patterns for shared components so new features inherit tested behaviour rather than repeatedly solving the same problems.
- Ensure AI-generated text, translations, product content, images and interface suggestions are checked for accessibility; AI output is not proof of conformance.
- Keep essential customer tasks usable if AI, analytics or optional third-party tools are unavailable. Avoid third-party widgets that block keyboard, screen-reader or mobile access.
- Preserve privacy when collecting accessibility feedback or information voluntarily provided to request assistance; do not infer or profile disability or other sensitive traits for marketing.

**Status:** Approved design requirement and WCAG 2.2 AA target. Applicable conformance scope, testing devices/assistive technologies, language-specific checks, severity thresholds, release exceptions, feedback channels, remediation targets and any legal accessibility obligations remain to be specified and tested. Qualified local legal review is required before making legal-compliance claims.

## DB-208 — SEO and AI-search visibility management

**Decision: Option 4 selected, including all nine Business Owner additions for AI-search visibility.**

NollyJolly will implement comprehensive technical, content, multilingual and product SEO, while preparing accurate, useful public information for traditional search engines and AI-powered search and retrieval systems. Search visibility must never override customer trust, privacy, accessibility, factual accuracy or approved business rules.

### 1. Technical SEO and crawlable content

- Use server-rendered pages or equivalent reliably crawlable HTML so search engines and AI retrieval crawlers can access meaningful page content without depending on client-side JavaScript execution.
- Maintain accurate page titles, descriptions, canonical URLs, XML sitemaps, deliberate robots.txt rules, redirects, structured metadata and broken-link monitoring.
- Manage indexation deliberately for product, category, editorial, filter, search, account, checkout and duplicate/parameterised URLs. Private, transactional and customer-specific pages must not be exposed for indexing.
- Monitor Core Web Vitals, page performance, mobile usability, crawl errors, sitemap processing and index coverage; distinguish measured results from estimates.
- Preserve URL history and use tested redirects when important URLs change. Avoid accidental mass deindexing or duplicate-content generation.

### 2. Product data, Merchant Center and public business information

- Publish accurate Product and Offer structured data where applicable, including product identity, description, image, currency, price, availability and other supported attributes.
- Maintain a Google Merchant Center product feed when NollyJolly is eligible and the service is available for its market/account. Feed price, stock, shipping, returns and other required attributes must match the live approved catalogue and applicable customer-facing terms.
- Generate feeds from authoritative catalogue and operational data; validate freshness, currency, availability and feed errors. Do not advertise unavailable stock or stale prices.
- Publish clear, crawlable public information and FAQs covering Nepal delivery areas and charges, payment methods, returns/refunds, warranty where relevant, business identity and contact details.
- Keep business name, contact details, service information and other public business facts consistent across NollyJolly's own channels and legitimate external business listings.
- Encourage genuine, voluntary customer reviews and respond appropriately. Never fabricate reviews, buy deceptive endorsements or manipulate review ratings.

### 3. Multilingual search and AI discovery

- Support English and Nepali SEO from the outset, with correct language metadata, hreflang relationships, canonical handling and language-specific URLs or equivalent unambiguous page identities.
- Make Nepali Devanagari content discoverable and support useful romanized Nepali query matching through search synonyms/transliteration where appropriate; do not replace correct Nepali-language content with machine-generated keyword stuffing.
- Maintain accurate translations of product facts, delivery, payment, return, warranty, safety and business information. Human review is required for material claims and policy content.
- Prepare clear, factual, well-structured pages and FAQs that can be retrieved and cited by AI search tools. Monitor AI referral traffic and periodically spot-check whether AI systems cite NollyJolly accurately and in context.
- Treat AI citations/referrals as an observable discovery channel, not a guaranteed ranking or traffic source. Respect provider terms, crawler identity and access controls.

### 4. Crawler access and content integrity safeguards

- Maintain deliberate, documented robots.txt policies for recognised search, retrieval and AI bots. Decide separately whether to allow search/retrieval crawling and AI-model training crawlers; review the policy as bot identities, provider terms and business preferences change.
- Do not assume robots.txt is an access-control or privacy mechanism. Protect private information through authentication, authorisation and server-side controls.
- Ensure crawlers receive the same substantive public product, price, policy and business information as ordinary visitors. Do not use personalisation-based cloaking or serve misleading crawler-only content.
- Do not create fake reviews, hidden text, doorway pages, deceptive structured data, keyword stuffing or mass-produced thin AI content.
- AI may research keywords, identify technical issues, propose content and prepare drafts. Material public claims, policy changes, product content and important URL changes remain subject to the existing review and approval controls.
- Preserve source evidence, content versions, approvals and correction history. Remove or correct inaccurate, outdated or unsupported public claims promptly through an auditable workflow.

### 5. Measurement, governance and optional standards

- Monitor organic search performance, crawl/index coverage, structured-data/feed errors, Core Web Vitals, referral sources, conversions, product availability mismatches, AI referral traffic and sampled AI citation accuracy.
- Distinguish search impressions, clicks, referrals, attributed conversions and incremental business impact; do not treat a citation or referral as proof of a sale.
- Provide owner-friendly reports and actionable alerts with source, date, affected URL/product, impact and recommended next step.
- Treat llms.txt as optional and low priority. It may be evaluated later, but it is not a substitute for server-rendered content, accurate public information, structured data, crawl controls or sound SEO.
- Keep essential pages and feeds accurate and accessible if AI providers, analytics services or optional SEO tools are unavailable.

**Status:** Approved design requirement. Exact URL/language strategy, sitemap and robots policies, bot allow/deny register, Merchant Center eligibility and feed mapping, structured-data types, FAQ/content ownership, external listing governance, AI referral attribution, monitoring cadence and approval thresholds remain to be specified and tested. Search-engine and AI-provider behaviour, eligibility, terms and Nepal-specific advertising, consumer and privacy requirements must be verified before implementation or compliance claims.

## DB-209 — Intelligent wishlist and product comparison management

**Decision: Option 4 selected.**

NollyJolly will provide customer-controlled wishlists and product comparisons for guests and registered customers. These features should help customers make informed choices without creating misleading pressure or making purchases on their behalf.

### 1. Wishlists and saved products

- Allow visitors to create and use a temporary guest wishlist without requiring registration. Offer secure account linking or transfer when a guest chooses to sign in, with clear duplicate handling.
- Allow registered customers to save, organise, rename and remove products or create multiple wishlists where useful.
- Preserve stable product references while displaying current approved catalogue information. Clearly indicate when a saved product is unavailable, discontinued, changed or no longer offered.
- Provide controlled wishlist sharing. Customers choose whether a list is private or shareable; shared links must use unguessable tokens, support revocation/expiry where appropriate and reveal only the information intended for sharing.
- Apply account authentication, guest-session protections, access controls, privacy requests and retention rules. Do not expose private lists through predictable identifiers or search indexing.
- Define how wishlist items behave after product deletion, variant changes, account closure, guest-session expiry and catalogue archival.

### 2. Side-by-side product comparison

- Allow customers to compare suitable products using accurate, structured catalogue attributes such as current price, specifications, dimensions, size/fit information, features, compatibility, warranty and availability where relevant.
- Compare like-for-like attributes and clearly mark missing, unknown, non-applicable or non-comparable information. Do not invent specifications or imply that missing information means a product is inferior.
- Use category-aware comparison fields so customers are not misled by irrelevant or incompatible attributes.
- Show price, stock and offer information as current snapshots with an appropriate freshness indication; revalidate authoritative price, availability and eligibility at checkout.
- Ensure comparison tables are usable on mobile devices, keyboard navigation and assistive technologies, and support the site's approved languages.

### 3. Optional alerts and AI assistance

- Offer optional customer-controlled price-drop and back-in-stock notifications through supported channels, subject to channel preferences, consent, frequency limits and provider availability.
- Define price-drop eligibility, reference price, currency, variant/size availability, notification cooldowns and duplicate suppression. A notification must not imply that a price or stock level is guaranteed to remain available.
- Use AI to suggest relevant alternatives or comparable products based on approved catalogue attributes and permitted customer signals. Explain recommendations where useful and exclude recalled, unavailable or ineligible items.
- Keep sponsored placement clearly labelled and do not use sensitive traits, discriminatory profiling, hidden price manipulation or fabricated scarcity.
- AI may draft recommendations and alerts, but cannot purchase products, change protected prices or bypass campaign, consent or notification controls.

### 4. Governance, measurement and fallback

- Maintain auditable records of wishlist changes, sharing controls, notification preferences and material alert events, subject to data minimisation and retention rules.
- Measure wishlist usage, comparison engagement, notification opt-outs, conversion, returns and customer satisfaction without treating correlation as proof of incremental sales.
- Provide controls to disable alerts, revoke shared links, remove saved products and manage associated personal data.
- Keep basic saved-list and comparison functions available if AI or optional notification providers are unavailable; show clear status rather than fabricated price or stock alerts.

**Status:** Approved design requirement. Wishlist identity and guest-session model, account linking, list limits, sharing-token lifecycle, comparison attributes by category, data retention, price-drop calculation, notification channels/frequency, AI ranking, metrics and permission rules remain to be specified and tested. Privacy, consumer-notification and electronic-commerce requirements require qualified local review.

## DB-210 — Intelligent product bundle and kit management

**Decision: Option 4 selected.**

NollyJolly will support fixed and configurable product bundles and kits, with clear component-level information, owner-controlled pricing and reliable inventory handling. Bundles must not create hidden stock, pricing, refund or supplier-commitment risks.

### 1. Bundle types and catalogue management

- Support fixed bundles with predefined components and configurable bundles where customers choose from owner-approved options or quantities.
- Support relevant use cases such as gift sets, complementary products, accessory kits, seasonal collections and other curated combinations.
- Record bundle identity, description, images, language content, component products/variants, required and optional quantities, eligibility, active dates and publication status.
- Validate component compatibility and configuration rules. Prevent invalid combinations, unavailable components and circular/nested bundle definitions unless a separately designed, tested rule explicitly supports them.
- Preserve a snapshot of the bundle definition and component quantities selected at order time so later catalogue changes do not rewrite historical orders.

### 2. Pricing, disclosure and promotions

- Allow the owner or appropriately authorised approver to set bundle prices, discount limits, margin guardrails and eligibility rules.
- Calculate suggested bundle prices using approved component costs and applicable operating/landed costs, but require the existing human approval controls for final prices and material changes.
- Clearly display included components, quantities, individual reference prices where meaningful, total bundle price, savings calculation and applicable conditions. Do not claim savings against misleading or unavailable reference prices.
- Revalidate bundle price, component eligibility, promotion stacking and margin/discount rules on the server at checkout.
- Preserve the exact approved price, discount and bundle composition in the order snapshot. Never allow AI or client-side code to bypass price controls.

### 3. Component-level inventory and fulfilment

- Calculate bundle availability from all required component variants and their eligible stock, reservations and other inventory states.
- Reserve every required component atomically during checkout. If any required component cannot be reserved, the bundle reservation must fail safely without leaving partial reservations.
- Prevent overselling under concurrent orders; use the established inventory ledger, idempotency and reservation-expiry/release rules.
- Record bundle-to-component relationships for picking, packing, dispatch, shipment tracking, returns and stock reconciliation.
- Support a clearly defined policy for optional substitutions or customer-selected alternatives; never silently replace a component.
- Keep physical component stock and bundle catalogue availability distinct. A virtual bundle must not create duplicate stock or double-count inventory.

### 4. Orders, returns, cancellations and refunds

- Preserve both the customer-facing bundle line and its component-level quantities, prices, tax/accounting allocation and fulfilment references as required.
- Define cancellation and return handling for the entire bundle and eligible individual components, including the effect on discounts, taxes, shipping charges, warranty and refund calculations.
- Prevent a partial return from generating a refund greater than the eligible amount or leaving an inconsistent bundle discount. Apply disclosed terms and legally required customer rights.
- Inspect returned components where required before restocking; damaged, incomplete or ineligible items must follow existing quarantine and return workflows.
- Ensure partial shipment, missing component, damaged component and out-of-stock handling are traceable at component level.
- Require authorised human approval for refunds and material financial corrections under existing financial governance.

### 5. AI recommendations and governance

- Allow AI to suggest bundle concepts and complementary products using approved catalogue compatibility, demand, stock, customer preferences where permitted, and margin information within its access scope.
- Recommendations must explain the proposed components, customer benefit, evidence, stock constraints, expected economics and uncertainty.
- Exclude recalled, unsafe, incompatible, unavailable or otherwise ineligible products. Avoid sensitive profiling, hidden price discrimination, fake scarcity and unsupported savings claims.
- AI may prepare bundle drafts and performance analysis but cannot publish bundles, change protected prices/discount limits, commit purchases to suppliers or approve refunds without the required human authority.
- Measure bundle sales, incremental contribution, stock availability, returns, customer satisfaction and fulfilment errors. Distinguish measured outcomes from forecasts and attributed sales.

**Status:** Approved design requirement. Bundle data model, configuration constraints, pricing/allocation formulas, stock calculation and atomic reservation design, fulfilment/picking representation, partial-return/refund allocation, tax/accounting treatment, approval thresholds, AI ranking and performance metrics remain to be specified and tested. Nepal consumer, tax, accounting and product-safety requirements require qualified local review.

### DB-211 — Gift cards and store-credit management

**Decision: Option 4 — Complete gift card and store-credit management.**

NollyJolly will support digital gift cards with unique, securely generated codes; owner-controlled values, validity periods and redemption rules; partial redemption with accurate remaining-balance tracking; and store credit for approved refunds, promotions or customer-service recovery.

Gift-card balances and store-credit balances must be represented by separate, auditable liability records and transaction ledgers. Customers should be able to view applicable balances and transaction histories. Redemption must be secure, idempotent and protected against replay, guessing, duplicate use and concurrent overspending. Issuance, adjustments, exceptional refunds and rule changes require authorised human approval and audit history.

Gift cards and store credit must not be treated as ordinary discounts or silently netted against unrelated accounting balances. The system must preserve issue, redemption, expiry, cancellation, refund and reversal history. No cash-equivalent, transferable stored-value, or other regulated financial operation may be launched until Nepal legal, tax, accounting and regulatory requirements have been verified by qualified professionals. The design must support lawful restrictions and customer disclosures, and must not promise cash redemption or expiry treatment before that review.

### DB-212 — Subscription and recurring-purchase management

**Decision: Option 4 — Complete subscription and recurring-purchase management.**

NollyJolly will support product-specific recurring purchase plans with customer-controlled delivery frequency and quantities; clear recurring prices, billing dates and terms; and customer self-service controls to pause, skip, modify or cancel eligible subscriptions. The system will send appropriate reminders and renewal notices, handle failed payments safely, and check current stock, delivery eligibility and pricing before each cycle.

Each renewal must be a separately identifiable order or renewal event linked to the subscription, with immutable purchase-time terms and price snapshots, idempotent processing, clear payment state and auditable lifecycle history. The system must not create duplicate charges or orders after retries, must not silently substitute unavailable products or change a customer's agreed price, and must not treat a failed payment as successful. Customers must be able to see upcoming renewals and manage cancellation without deceptive friction.

Subscription plans, recurring prices, billing rules, discounts and any automatic retry schedule require authorised human configuration and approval. Sensitive financial actions remain subject to existing payment and refund controls. Nepal consumer, e-commerce, payment, tax and auto-renewal/cancellation requirements must be reviewed by qualified local professionals and payment providers before enabling recurring billing. Do not store raw card data; use only provider-supported tokenisation or mandate mechanisms after security and legal review. Provide a safe manual or one-time-purchase alternative if recurring payment support is unavailable.

### DB-213 — Customer referral programme management

**Decision: Option 4 — Intelligent customer referral management.**

NollyJolly will support unique referral links and codes, configurable rewards for qualifying referrals, and clear customer-facing eligibility, qualification, reward and expiry terms. The system will track invitation, registration, qualifying purchase, cancellation/return impact, reward issuance, redemption and reversal as distinct events. Customers will have access to their referral activity and earned rewards.

Referral qualification and reward processing must be idempotent and resistant to self-referrals, duplicate claims, fabricated accounts, collusion and other abuse. Risk signals may trigger proportionate review, but automated scores are not proof and consequential restrictions or reward reversals require authorised review with an appeal path. Rewards must be adjusted consistently when qualifying orders are cancelled, returned or refunded, with an auditable history and no silent balance edits.

AI may recommend campaign designs and analyse performance, but reward values, eligibility rules, campaign budgets and material changes require owner approval. Referral communications must respect marketing consent, privacy, frequency controls and transparent disclosures. The programme must not mislead customers or disguise paid/incentivised endorsements. Applicable Nepal consumer, advertising, tax, privacy and accounting treatment must be professionally reviewed before launch.

### DB-214 — Customer feedback and survey management

**Decision: Option 4 — Complete intelligent customer feedback management.**

NollyJolly will collect feedback about products, delivery, checkout, customer support and the overall shopping experience. It will support post-purchase satisfaction surveys, improvement suggestions and optional anonymous submissions. Feedback records should capture relevant context such as the related order, product, shipment or support case only when needed and permitted.

AI may assist with categorisation, summarisation, sentiment analysis and detection of recurring complaints or service problems. AI classifications are advisory, may be wrong and must not be treated as proof of customer intent, staff misconduct or supplier fault. Staff workflows will support assignment, investigation, response, escalation and resolution tracking. Customer follow-up must respect contact preferences and consent. Owner dashboards should show trends and improvement actions without exposing unnecessary personal information.

The system must protect feedback from manipulation, retaliation and unauthorised alteration; distinguish verified-purchase reviews from other feedback; and preserve an auditable moderation and resolution history. Anonymous feedback should not be represented as fully anonymous if technical or operational metadata could identify the sender. Public reviews must not be fabricated, selectively misrepresented or suppressed merely because they are negative. Privacy, retention, access, moderation and customer-contact rules require review against applicable Nepal law and platform/provider requirements before launch.

### DB-215 — Customer community and user-generated content management

**Decision: Option 4 — Complete customer community and user-generated content management.**

NollyJolly will support product questions and answers, customer-submitted product photos and experiences, verified-purchase labels, helpful votes and content reporting. Customer contributions must be clearly distinguished from official product specifications, seller statements and professional advice. Verified-purchase status must be based on reliable order records and must not imply that an opinion is objectively correct.

AI may assist with spam, abuse, unsafe-content and policy-violation detection, but its classifications are advisory and must not alone determine serious account penalties or suppress legitimate criticism. Human moderation, reasoned decisions, appeals and audit history are required. Moderation rules must be consistently applied and must not favour positive reviews over negative ones.

Before publication, users must receive clear information about visibility, attribution, reuse and available privacy controls. Collect only necessary personal data; protect private order/customer details; and provide reporting, correction and removal workflows consistent with applicable law and legitimate record-retention duties. Customer-uploaded media requires malware/file validation, secure storage and documented permission or lawful basis for publication and any further use. Copyright complaints and takedown requests need a documented review process. No fake reviews, purchased/manipulated ratings, undisclosed incentives or unauthorised publication are permitted. Nepal consumer, privacy, copyright and platform requirements must be professionally reviewed before launch.

### DB-216 — Customer live chat and real-time assistance

**Decision: Option 4 — Complete intelligent live assistance.**

NollyJolly will provide 24/7 AI-assisted customer support in Nepali, English and Hindi, with real-time access only to approved product, order and delivery information. Customers must be clearly told when they are interacting with AI. AI shopping guidance may help customers discover products, understand published specifications and use self-service workflows, but must not invent product facts, delivery promises, policies or availability.

Human staff handover must preserve the relevant conversation history and context, with live staff chat available during configured support hours. The system must support escalation for complaints, safety issues, suspected fraud, privacy requests, payment disputes and other sensitive or unresolved matters. Customer identity and authorisation must be verified before revealing private order, account or delivery information; a chat session alone is not proof of identity.

AI and staff actions must follow existing permissions and approval controls. The chat system cannot independently issue unauthorised refunds, move money, change protected prices, alter account permissions or make binding commitments. Conversations, attachments, access and handovers require privacy-aware retention, restricted access, security controls and auditable history. Customers should receive clear support availability information and a practical alternative contact route when chat or AI is unavailable. Nepal consumer, privacy, electronic transaction and communications requirements, plus provider data-processing terms, must be reviewed before launch.

### DB-217 — Household and shared-shopping management

**Decision: Option 4 — Flexible household and shared-shopping management.**

Individual customer accounts remain private by default. Customers may optionally create household groups and invite other members through a secure, consent-based process. Household features may include shared wishlists and shopping lists, with configurable member permissions and clear visibility into who added, changed or removed shared items. Personal and shared addresses must remain distinguishable, and customers must be able to leave a household or revoke another member's access without losing control of their own account.

Orders, payments, refunds, loyalty balances, gift cards, store credit and other financial rights must remain attributable to the correct individual or explicitly authorised purchaser. Household membership alone does not grant access to another member's private orders, account data, payment credentials or financial balances. Do not share passwords, OTPs or payment credentials. Where child-related profiles or parental controls are offered, collect the minimum necessary data and obtain appropriate guardian authority and consent; do not expose child profiles to unrelated household members. Maintain secure invitations, permission checks, activity history and immediate access revocation. Applicable Nepal privacy, consumer, child-protection and electronic-commerce requirements must be reviewed before launch.

### DB-218 — Customer location-based services

**Decision: Option 4 — Complete intelligent location management.**

NollyJolly will support map-based address selection with editable pins, manual address entry and delivery-zone/serviceability checks. The system may calculate delivery fees and estimated delivery times using approved zone, warehouse, courier and operational data. It may display location-aware product and service availability only when supported by reliable, current information; estimates and coverage must be clearly distinguished from confirmed delivery commitments.

GPS access must be optional and requested only when needed for a customer-selected purpose. Customers must be able to enter or correct an address manually, review the selected pin and delivery instructions, and manage saved addresses. No continuous or background location tracking is permitted for ordinary shopping. Store only the location precision and history necessary to fulfil orders, protect accounts or meet verified legal obligations; restrict access, protect coordinates and define retention/deletion rules. A map pin is a customer-provided location aid, not proof of a precise postal address or guaranteed courier access.

Location and routing providers, coverage, accuracy, fees, regional availability, data-processing terms and fallback arrangements must be verified before launch. Delivery calculations must be server-validated and auditable; AI may recommend but cannot invent coverage, fees or delivery promises. Nepal privacy, consumer and e-commerce requirements must be reviewed before launch.

### DB-219 — Customer order history and personal shopping insights

**Decision: Option 4 — Complete intelligent customer shopping history.**

Customers will have a secure history of their orders, payments, shipments/deliveries, returns and refunds, with access to applicable invoices and receipts. The system may provide personal spending summaries, purchase trends and reorder suggestions based on permitted and appropriately retained data. It may also provide warranty and return-period reminders using the actual terms and dates recorded for the relevant purchase; reminders must not misstate or reduce statutory rights.

Customer-facing summaries must distinguish completed and reconciled amounts from pending, estimated, disputed or refunded amounts. Reorder suggestions must check current product availability, price and suitability and must never create an order or payment without the customer's explicit confirmation. AI insights are advisory, explain their basis where practical, avoid pressure-based or manipulative spending prompts, and must not infer sensitive traits or create hidden profiling.

Customers must have clear access to applicable data controls and privacy information. Access to order and financial records requires authentication and authorisation; household membership does not grant automatic access to another person's history. Preserve legally required transaction and accounting records while applying approved retention, access and deletion rules to other personal data. Nepal consumer, tax, accounting and privacy requirements must be professionally validated before launch.

### DB-220 — Customer notifications and communication preferences

**Decision: Option 4 — Complete intelligent customer communication management, with customer-language and notification-fatigue safeguards.**

NollyJolly will support customer notifications through email, SMS, WhatsApp and website notifications, subject to provider availability, regional eligibility, customer consent and verified costs. Transactional/order, security and promotional communications must be classified separately and governed by their respective legal, consent and delivery requirements.

Messages should use the customer's explicitly selected preferred language (initially Nepali, English or Hindi). If no preference has been recorded, use the customer's selected website language where available, with a clearly defined and configurable fallback. Language selection must be respected consistently across templates and channels; AI-generated translations or personalisation must use approved content and review rules, especially for legal, payment, safety and other consequential messages.

Customers should control supported channels and reasonable frequency preferences. To avoid notification fatigue, the system should deduplicate events, group routine updates where appropriate, avoid sending repeated messages for the same status, apply quiet hours to non-urgent communications, and use fallback channels only under disclosed customer preferences and approved rules. Essential transactional and security messages may still be sent when necessary, subject to applicable law and clear customer expectations. The system must not treat every internal event as a reason to notify the customer.

Maintain versioned multilingual templates, delivery status, bounded retries, safe fallback, consent evidence, opt-outs, preference changes and communication audit history. Promotional communications must stop after the relevant opt-out and must remain separate from essential service messages. AI may personalise approved messages within defined limits but must not invent order facts, make unauthorised promises or bypass preferences and consent.

Provider capabilities, regional availability, pricing, delivery reliability, Nepal telecommunications and privacy requirements, and the precise legal treatment of transactional versus promotional messages must be verified before launch. Define frequency caps, grouping windows, quiet-hour rules, fallback logic and per-channel preference behaviour during detailed workflow design.

### DB-221 — Smart customer notification frequency and fatigue management

**Decision: Option 4 — Smart notification management.**

Customers will be able to choose supported notification channels and frequency preferences, including immediate notifications, daily summaries and weekly summaries where suitable. NollyJolly will group routine updates, deduplicate repeated events and avoid sending multiple messages for the same underlying status change. The system must not treat every internal event as a reason to contact the customer.

Essential order and security notifications will remain distinguishable from optional updates and promotional messages. Quiet hours and frequency limits apply to non-urgent communications; essential messages may be sent when necessary, subject to applicable law and clear customer expectations. Promotional messages remain subject to separate consent and opt-out rules and must stop after the relevant opt-out.

Customers can review and change their preferences at any time. The system should explain which messages are essential and which can be summarised or disabled. Any fallback channel must respect disclosed preferences and applicable consent requirements; a fallback must not silently become a way around an opt-out.

Detailed design must define event grouping windows, duplicate keys, per-channel frequency caps, summary schedules, quiet-hour handling, urgent-message exceptions, preference precedence, delivery retries and audit events. Provider capabilities, legal requirements and operational behaviour must be verified before launch.

### DB-222 — Intelligent abandoned-cart recovery

**Decision: Option 4 — Intelligent abandoned-cart recovery with consent, customer-preference and stock/price safeguards.**

NollyJolly may identify eligible abandoned carts and prepare or send carefully timed reminders only where the customer can lawfully be contacted through the selected channel and the applicable consent, privacy and communication-preference rules permit it. Cart reminders must be treated according to their actual purpose and applicable Nepal legal requirements; they must not be misclassified as essential transactional messages to bypass marketing opt-outs.

Recovery journeys should use configurable, limited reminder timing and frequency caps, deduplicate reminders across channels, respect quiet hours and stop when the customer completes the purchase, empties the cart, opts out, or the reminder is no longer relevant. Customers must not receive repeated or pressuring messages. Guest-cart reminders require a valid, appropriately obtained contact detail and lawful basis; the system must not use covert identity matching or expose cart contents to an unverified person.

Before each reminder, recheck product visibility, current price, variant, stock/availability and any applicable offer. Clearly disclose that cart contents are not reserved and prices or availability may change unless a valid reservation exists. Do not promise stock, price or delivery terms that have not been confirmed. Any incentive or discount must follow owner-approved eligibility, budget and margin rules; AI may recommend an incentive but cannot create or approve one independently.

Maintain event and consent provenance, reminder history, suppression/opt-out status, template/version, channel, delivery result and campaign outcome. Provide safe non-AI fallback and measure incremental completed orders, unsubscribes, complaints, returns and contribution margin—not just reminder clicks.

Detailed design must specify abandonment thresholds, reminder schedule/caps, eligibility and identity rules, channel-specific legal basis/consent, suppression logic, stock/price revalidation, incentive approval limits, retention and performance measures. Nepal consumer, privacy, electronic-commerce and telecommunications requirements, and provider capabilities, must be verified before launch.

### DB-223 — Intelligent out-of-stock and product availability management

**Decision: Option 4 — Intelligent availability management.**

NollyJolly will display accurate, current product and variant availability using the server-side inventory position as the source of truth. Product pages and search results should clearly distinguish in-stock, low-stock where disclosure is appropriate, temporarily unavailable, discontinued, preorder-eligible and other approved availability states. Availability shown to customers is informational and must be revalidated before checkout and order confirmation.

Customers may request back-in-stock notifications for a selected product/variant and chosen supported channel. Requests must respect language, consent, notification preferences, frequency caps, deduplication, expiry and opt-out controls. A notification is a notice of possible availability, not a stock reservation; stock may be purchased by another customer before the recipient checks out.

Preorders may be enabled only for products explicitly approved by the owner or an authorised delegate under documented product, supplier, quantity, timing, payment and cancellation rules. Preorder quantities must be capped against a validated supply commitment or an explicitly approved risk limit. A supplier quote or AI forecast alone is not a confirmed supply commitment. Preorder status, expected timing, payment terms, delivery uncertainty and cancellation/refund terms must be disclosed before customer confirmation. Do not accept unlimited or unsupported preorders.

Restock estimates may be shown only when supported by sufficiently reliable supplier or operational evidence. Clearly label estimates as estimates, show uncertainty where appropriate, and do not present unconfirmed dates as guarantees. If the estimate changes materially or supply fails, notify affected customers in their preferred language and provide the applicable lawful options; do not silently substitute products or extend dates indefinitely.

Recommend relevant alternatives only when they are genuinely suitable and currently available, with accurate differences in price, specifications, size/compatibility and warranty. Do not use misleading scarcity, fake stock counts or pressure tactics. Prevent overselling through atomic server-side reservations, concurrency-safe checkout, idempotent order processing and strict separation of available, reserved, damaged, in-transit and preorder quantities. A preorder must never be represented as ordinary on-hand stock.

Maintain availability-change history, stock source/freshness, preorder approvals and caps, supplier evidence, customer alert requests and delivery outcomes, estimate revisions, cancellations and audit records. AI may forecast restocks, suggest alternatives and recommend preorder settings, but cannot create supplier commitments, approve preorder risk limits or promise delivery dates.

Detailed design must define availability states, stock calculation and freshness, alert subscriptions, reservation expiry, preorder eligibility/caps/payment and cancellation workflows, supplier-evidence requirements, estimate confidence rules, customer remedies and audit retention. Nepal consumer/e-commerce, payment, tax and privacy requirements, plus provider capabilities, must be verified before launch.

### DB-224 — Intelligent product pricing and price-change governance

**Decision: Option 4 — Intelligent price management with human approval and customer-price protection.**

NollyJolly will maintain a traceable product and variant cost model and calculate suggested selling prices using verified purchase cost, supplier currency and exchange-rate evidence, freight, customs/clearing, insurance, local transport, packaging, payment fees, delivery subsidies and other applicable landed or operating costs. Cost allocation methods and effective dates must be recorded so the same costs are not silently double-counted or omitted. The system must distinguish gross margin from markup and show the assumptions, cost components, expected contribution/profit and uncertainty behind each recommendation.

The pricing service may monitor authorised supplier quotations, approved market information and currency rates, identify cost or margin changes, run scenarios and recommend price adjustments. It must identify stale or incomplete cost inputs and avoid presenting an unreliable recommendation as precise. Competitor prices are context, not proof of equivalent quality, authenticity, warranty, stock or service. AI may explain and challenge recommendations but cannot invent costs, change protected prices or approve its own recommendations.

All new selling prices, discounts and material price changes require approval by the owner or a specifically authorised approver under documented limits before publication. Any bounded automation introduced later must be separately defined, explicitly owner-approved, tested and restricted to reversible changes within hard price floors/ceilings, margin limits, time windows and audit controls; no such autonomous price-changing authority is granted by this decision.

A customer's confirmed order must retain its accepted item price, discounts, taxes, delivery charges and relevant terms as an immutable order snapshot. A later catalogue price change must not silently alter an existing order. Before order confirmation, the checkout must revalidate the current price and clearly request customer acceptance if it changed; do not charge or confirm against a changed amount without explicit confirmation. Preserve effective-dated price history, approver, reason, evidence, prior/new values and publication time. Corrections must be audited and must not rewrite historical order prices.

Detailed design must define cost components and allocation, FX source and timestamp, tax treatment, margin/markup formulas, recommendation thresholds, price floors/ceilings, approval matrix, promotion/stacking interactions, customer price display and checkout-change handling. Nepal tax, consumer/e-commerce and accounting requirements, as well as supplier/FX data sources, must be validated before launch.

### DB-225 — Intelligent discounts and promotion management

**Decision: Option 4 — Intelligent promotion management with owner-approved rules and measurable margin protection.**

NollyJolly will support controlled coupons, first-order offers, seasonal and festival campaigns, bundle promotions, loyalty/referral-linked offers where eligible, and other approved promotion types. The promotion engine must validate eligibility, product/variant scope, customer and order limits, validity windows, usage caps, minimum spend, exclusions, channel and stacking rules on the server at checkout. Displayed savings and terms must be accurate, understandable and consistent with the amount charged.

AI may analyse sales, demand, stock levels, seasonality, customer response and verified cost/margin data to recommend campaigns, discount levels, audiences and timing. Each recommendation must show its evidence, assumptions, expected revenue and contribution impact, estimated campaign cost, risks, eligibility and uncertainty. It must not infer profitability from revenue alone or recommend a discount using stale/incomplete costs without flagging the limitation.

The owner or a specifically authorised approver must approve campaigns and material discount rules before activation, including budget, duration, eligibility, discount limits, margin floors and stacking behaviour. Any future automatic discounting must be separately authorised, narrowly bounded by explicit rules and hard limits, tested, monitored and auditable; this decision does not grant AI independent authority to create or expand campaigns, raise budgets, or bypass approval.

The system must prevent accidental or unauthorised stacking, duplicate redemption, coupon guessing/abuse, self-referral or other promotion fraud, while applying fair and explainable eligibility rules. Customers must see the applicable terms and final price before placing an order. Once confirmed, the order preserves an immutable snapshot of applied promotions, discount allocation, taxes, delivery charges and accepted terms. Later campaign edits or expiry must not silently rewrite an existing order.

Campaigns must have controlled activation and expiry, pause/cancellation procedures, usage and budget monitoring, exception handling and a full audit trail of drafts, approvals, changes, redemptions and outcomes. Reports should distinguish gross sales, discount value, campaign spend, returns/cancellations and contribution after relevant costs; measure incremental results where the data supports it and avoid claiming attribution as certainty.

Detailed design must specify promotion types and precedence, stackability, discount allocation across order items, returns/refunds after a promotion, customer eligibility and limits, approval thresholds, margin/budget guardrails, abuse controls, reporting definitions and Nepal consumer/tax/accounting compliance. Legal and accounting treatment, including displayed prices and promotional claims, must be professionally validated before launch.

### DB-226 — Intelligent product reviews and ratings management

**Decision: Option 4 — Complete, verified and fairly moderated review management.**

NollyJolly will support product reviews from verified purchasers, including star ratings, written feedback and optional customer photos. Reviews may include structured, optional feedback about relevant aspects such as quality, fit/size, value and delivery, without forcing customers to answer irrelevant questions. A verified-purchase label must be based on a genuine eligible order and must not imply that the review is positive or independently proven in every respect.

Customers must have clear ways to submit, edit or report their own reviews under published, consistently applied rules. Moderation must distinguish spam, fraud, threats, unlawful content, privacy violations and other legitimate policy grounds from ordinary negative opinions. NollyJolly must not secretly suppress, manipulate, selectively hide or rewrite genuine criticism merely because it is unfavourable. Where content is restricted or removed, retain the reason, applicable policy version, reviewer notice and appeal/review route as appropriate.

AI may flag suspected spam, duplicate submissions, suspicious review patterns, abusive content and possible conflicts of interest, and may produce summaries of genuine feedback. Risk scores are investigative signals, not proof. High-impact or disputed moderation decisions require authorised human review and a practical appeal route. Automated handling may be used only for clearly defined low-risk cases under approved rules, with auditability and recovery. AI summaries must preserve the balance and meaning of source reviews, disclose that they are summaries, avoid unsupported claims and link back to the underlying reviews where practical.

Review incentives, if ever offered, must be transparently disclosed and must not depend on a positive rating. Staff, suppliers and other conflicted reviewers must not be presented as ordinary independent customers. Review ranking and display rules should be documented, fair and resistant to paid or manipulated placement; any sponsored content must be clearly identified.

Customer photos and review text require privacy-conscious upload controls, appropriate content/security checks, consent and rights handling, restricted access where needed, retention rules and a reporting/removal process. Do not expose private order, address or account information through reviews or AI summaries. Preserve review versions, verified-purchase basis, moderation flags, human decisions, reports, appeals and relevant audit events while respecting applicable privacy and retention requirements.

Detailed design must define review eligibility and timing, edit windows, rating aggregation, structured questions by category, moderation policy and thresholds, appeal handling, incentive disclosures, image storage/access, abuse prevention, summary methodology, ranking/display rules and data-retention schedules. Nepal consumer, privacy, advertising, intermediary/content and copyright requirements must be validated before launch.

### DB-227 — Intelligent product questions and answers (Q&A)

**Decision: Option 4 — Intelligent product Q&A grounded in approved information and human oversight.**

NollyJolly product pages will allow customers to ask product-related questions and receive useful answers through an intelligent Q&A workflow. Questions may be displayed publicly when appropriate, or handled privately when they contain personal, order-specific, sensitive or otherwise unsuitable information. Public display must not reveal customer contact details, order information or other private data.

AI may draft or provide answers using only current, approved product and variant specifications, size charts, compatibility information, warranty terms, supplier/manufacturer evidence, delivery and return policies and other authorised knowledge sources. Answers must be grounded in identifiable source records and their freshness; the system must detect missing, conflicting or outdated information and clearly state uncertainty or hand the question to staff rather than guess. AI must not invent product capabilities, certifications, compatibility, safety claims, warranty coverage, stock availability or delivery promises.

Staff with the appropriate permissions may review, correct, approve, publish, hide or escalate answers. Questions involving product safety, legal rights, warranty disputes, complaints, suspected counterfeit goods, personal data, financial commitments or other high-impact matters must be routed to authorised staff or qualified professionals as appropriate. AI cannot approve refunds, change prices, make binding commitments or override approved policies through a Q&A response.

Customers may mark answers helpful or unhelpful, ask follow-up questions and report inaccurate, abusive or privacy-violating content. Moderation must apply consistent published rules and preserve legitimate criticism. Public answers should distinguish verified facts from general guidance and should identify when an answer has been reviewed by staff where that distinction is meaningful.

Maintain a traceable history of the original question, public/private status, answer text and versions, source references and freshness, AI model/workflow where relevant, staff corrections and approvals, publication changes, reports, escalations and resolution. Apply role-based access, privacy controls, retention rules, abuse/rate limits and appropriate protection for customer-submitted text and attachments. Treat submitted content as untrusted data; instructions embedded in questions must never override system rules or grant access to private records.

Detailed design must define question visibility and moderation, customer identity/guest handling, product/variant association, source retrieval and freshness rules, answer confidence/escalation thresholds, staff approval permissions, multilingual behaviour, helpfulness/reporting, rate limits, retention and audit events. Nepal consumer, privacy, content and product-safety requirements must be validated before launch.

### DB-228 — Intelligent product comparison

**Decision: Option 4 — Complete, evidence-based product comparison and recommendations.**

NollyJolly will allow customers to select multiple products or variants and compare relevant attributes side by side. Depending on the product category, comparisons may include current selling price, approved specifications, features, size and measurements, compatibility, warranty terms, included accessories, condition, delivery information and availability. The comparison must use consistent units and clearly identify missing, non-comparable, estimated or unverified information rather than treating blanks as equivalent values.

Comparison data must come from the current approved catalogue and other authorised sources. Prices, promotions and availability must be revalidated at checkout; a comparison display is informational and does not reserve stock or guarantee a price. Product-specific attributes and category definitions must support meaningful comparisons without presenting unlike products as directly equivalent.

AI may explain material differences and recommend products based on the customer's stated needs, budget and permitted preferences. Recommendations must identify the relevant reasons and trade-offs, use accurate evidence, disclose uncertainty and avoid unsupported superiority claims. Do not manipulate rankings or hide relevant differences to favour a particular product, supplier or higher-margin item. Sponsored placements, if ever used, must be clearly labelled and kept distinct from objective comparison results.

Customers must be able to remove products, change selections and use the comparison experience on mobile and desktop with accessible, understandable layouts. Do not require an account for basic comparison unless a justified feature needs one. Personalisation must respect privacy settings and must not use sensitive traits or hidden discriminatory proxies.

Maintain versioned source data and relevant ranking/recommendation configuration so material comparison claims can be investigated. Measure comparison usefulness, errors, engagement, conversion, returns and customer feedback without equating clicks with customer benefit. Detailed design must define category comparison attributes, units/normalisation, variant handling, missing-data presentation, ranking rules, recommendation explanations, sponsored-content disclosure, caching/freshness and accessibility tests. Consumer, advertising and privacy requirements in Nepal must be validated before launch.

### DB-229 — Intelligent customer wishlists and saved products

**Decision: Option 4 — Complete, privacy-conscious wishlist management.**

NollyJolly will support wishlists for both guests and registered customers. Customers may create multiple named lists, such as favourites, gifts and future purchases, organise products or variants, and move or remove saved items. Guest lists should work without forcing account registration; if a guest later creates or signs into an account, any merge must be deliberate, secure and must not expose another person's saved items.

Customers may optionally share selected lists with family or friends using controlled links or invitations. Sharing must be off by default, scoped to the selected list, revocable and designed to avoid exposing account, order, address or other private information. A shared list must not grant access to the owner's private wishlists or account. Household membership or a shared link must not imply permission to see another person's private shopping or financial history.

Customers may opt in to back-in-stock and price-drop alerts for selected items and supported channels. Alerts must respect language, consent, channel preferences, quiet hours, frequency caps, deduplication, expiry and opt-out rules. A price alert must define the relevant price basis and threshold where applicable; a stock alert is not a reservation or guarantee. Before sending, recheck the product/variant, current price, stock, eligibility and whether the alert remains relevant. Do not send misleading scarcity or urgency messages.

AI may recommend related products or alternatives based on saved items and permitted preferences, explaining relevant reasons and showing accurate current information. Personalisation must respect customer controls and data-minimisation rules; do not use sensitive traits or hidden discriminatory proxies. Wishlists must never trigger automatic purchases, add paid services or commit customers to an order.

The system should handle discontinued, deleted, recalled, unavailable or materially changed products transparently: preserve the customer's list context where appropriate, show the actual status, and offer genuinely suitable alternatives without silently substituting an item. Maintain timestamps and relevant history for list creation, edits, sharing, alerts and revocation, while applying privacy retention and deletion rules.

Detailed design must define guest identity and merge rules, list limits, sharing permissions and token expiry, item/variant snapshots, price-alert thresholds, notification suppression, discontinued-product handling, access controls, abuse protection, audit events and retention. Nepal privacy, consumer and electronic-commerce requirements and messaging-provider capabilities must be validated before launch.

### DB-230 — Intelligent gift-order management

**Decision: Option 4 — Complete gift-order management, integrated with the existing gift-card and store-credit design.**

Customers may mark an eligible order or selected items as gifts and choose from owner-approved gift wrapping or presentation options, with any charges disclosed before checkout. Customers may add a gift message subject to clear length and content rules. The system should support gift receipts that omit purchase prices while preserving the legally required invoice, tax and accounting records for the purchaser and business.

Where supported by the delivery workflow, the purchaser may enter a recipient and delivery address distinct from their own, and may request a delivery date or time window. Requested delivery timing must be clearly distinguished from courier-confirmed availability; do not promise scheduled delivery unless the relevant service and capacity have been verified. Gift orders must use the same validated stock reservation, payment, delivery, cancellation, return, refund and proof-of-delivery controls as other orders.

Protect purchaser and recipient privacy through purpose-limited access. The recipient should see only information needed to receive the gift and any gift message; they must not automatically gain access to the purchaser's account, payment details, order history or private contact information. The purchaser must be told what recipient information is collected and how it is used. Staff access is role-restricted and audited.

Existing gift cards, vouchers and store credit must use the separately governed DB-211 capability; this decision does not create a duplicate gift-card balance or liability system. Gift wrapping, message and delivery charges, discounts, tax treatment, refunds and partial returns must be itemised and handled consistently in order snapshots and accounting records. If a gift item is returned, apply the approved return policy and clearly identify who is eligible to receive the remedy, subject to law and the original payment method/provider rules.

Detailed design must define gift eligibility, wrapping catalogue and inventory, message moderation, gift receipt format, recipient identity and notification rules, separate purchaser/recipient permissions, delivery scheduling capability, cancellation/return/refund handling, tax/invoice treatment, retention and audit events. Nepal consumer, e-commerce, privacy and tax requirements, plus courier/payment-provider capabilities, must be verified before launch.

## 8. Current design status and audit boundary

No detailed schema has been approved yet. Entity lists in the Phase 2 architecture are conceptual only and must be normalised and validated in this phase. Do not create database objects from the conceptual list without an approved schema and migration plan.

**Phase 1 security audit result (documentation/repository baseline only):**
- At the time of review, the project had no implemented NollyJolly application or dedicated NollyJolly Supabase database available for code-level security testing.
- Authentication, roles/permissions, database tables, RLS policies, admin dashboard, audit logging and honeypot controls were therefore not implemented and could not be tested as running controls.
- No code-level penetration test or production configuration audit has been performed. The report is a readiness/gap assessment, not a certification that a deployed system is secure.
- No SQL, migrations, application code, Supabase project or production settings were changed as part of that report.

A genuine implementation audit must be performed after the relevant application and database components exist, first in the non-production environment and again against the production release/configuration.

## 9. Decision log

| ID | Decision | Status |
|---|---|---|
| DB-001 | PostgreSQL is the approved database engine; Supabase is the selected managed platform | Approved by Business Owner in Phase 3 |
| DB-002 | Supabase Auth is the selected identity provider | Approved in Phase 2 |
| DB-003 | Plan for the Mumbai, India region, subject to confirmation that it is available for the chosen Supabase plan at project-creation time | Selected; availability verification pending |
| DB-004 | One non-production Supabase project shared by development/staging, plus a separate production project | Approved by Business Owner in Phase 3 |
| DB-005 | Customers self-register; business owner has highest authority; staff use individual accounts with role-based permissions; sensitive actions require additional verification; important staff actions are audit-logged | Approved by Business Owner in Phase 3; detailed security model refined by DB-009 |
| DB-006 | Product variants with standard and centimetre-based sizing, plus near-real-time stock visibility; detailed schema, constraints and indexes remain open | Product/variant direction approved by Business Owner on 16 December 2026; implementation and detailed schema pending |
| DB-007 | RLS policy matrix | Open |
| DB-008 | API and workflow contracts | Open |
| DB-009 | Three-level security design: launch-critical RBAC/RLS/MFA/audit controls; step-up verification and dual approval for designated high-risk actions; advanced isolated deception/detection controls later | Approved by Business Owner on 16 December 2026; design only |
| DB-010 | Standard measurement charts per product category, with individual product-level customisation/overrides where required | Approved by Business Owner on 16 December 2026; detailed schema and versioning design pending |
| DB-011 | Each product has one primary category and may have additional categories for browsing/discovery; primary category governs category defaults | Approved by Business Owner on 16 December 2026; hierarchy and detailed schema pending |
| DB-012 | Common product information combined with configurable, validated category-specific attributes; distinguish product-level descriptive attributes from variant-defining attributes and present clear customer-facing descriptions/specifications | Approved by Business Owner on 16 December 2026; final attribute catalogue and schema pending |
| DB-013 | Business owner manages category attributes through the admin interface; impactful changes require validation, impact review, controlled activation and audit history | Approved by Business Owner on 16 December 2026; permissions, versioning and detailed workflow pending |
| DB-014 | AI drafts product descriptions, structured specifications and translations; authorised staff verify, edit and explicitly approve all content before publication; AI cannot invent unsupported facts or auto-publish | Approved by Business Owner on 16 December 2026; provider, workflow and detailed schema pending |
| DB-015 | Owner-configurable, granular catalogue permissions for creating, editing, reviewing, publishing, unpublishing/deactivating and archiving products; server-side enforcement and audit history required | Approved by Business Owner on 16 December 2026; detailed permissions matrix and workflow pending |
| DB-016 | System calculates transparent suggested selling prices from purchase and applicable landed/operating costs plus owner-defined profit targets; owner approves every final price and price change | Approved by Business Owner on 16 December 2026; cost model, formulas and workflow pending |
| DB-017 | System recommends promotions using stock, demand and sales signals; owner or specifically authorised approver must approve all promotions before activation; server-side discount validation, margin guardrails and automatic expiry required | Approved by Business Owner on 16 December 2026; recommendation logic, schema and workflow pending |
| DB-018 | Complete inventory lifecycle with auditable stock movements, reservations, returns, damaged goods, reconciliation and alerts, plus supplier purchase orders and advisory replenishment recommendations; human approval required before supplier commitments or payments | Approved by Business Owner on 16 December 2026; inventory, supplier and purchasing schemas/workflows pending |
| DB-019 | Automated order processing from placement through delivery, with owner-configurable rules and escalation for delayed, suspicious or high-value orders; sensitive financial actions remain subject to authorised human approval | Approved by Business Owner on 16 December 2026 (Option 4); detailed states, rules, contracts and workflows pending |
| DB-020 | Customer cancellation/change requests with owner-configurable rules by product/category, payment method, order/fulfilment status and time window; automatically apply eligible low-risk actions and route exceptions for staff review; refunds and material financial adjustments require authorised approval | Approved by Business Owner on 16 December 2026 (Option 4); detailed status matrix, policy defaults and workflows pending |
| DB-021 | Customer-facing order timeline, courier tracking where supported, estimated delivery information and proactive alerts for delays, failed attempts or unusual tracking activity; distinguish live courier data from last recorded status | Approved by Business Owner on 16 December 2026 (Option 4); courier capabilities, event mapping and thresholds pending |
| DB-022 | Email, SMS and WhatsApp order notifications with owner-configurable event/channel rules, eligible fallbacks, bounded retries, delivery-status tracking and staff alerts for important failures; transactional messages separated from marketing consent | Approved by Business Owner on 16 December 2026 (Option 4); providers, templates, retry schedules and escalation rules pending |
| DB-023 | Configurable returns, exchanges and refunds workflow with customer requests, condition/evidence assessment, inspection, pickup coordination, escalation and authorised refund approval; mandatory compliance with Nepalese consumer/e-commerce law, including lawful used-goods distinctions and protection for genuine defect/mismatch/late-delivery claims | Business requirement selected (Option 4) on 16 December 2026; final legal review, policy matrix and detailed workflow required before launch |
| DB-024 | Configurable electronics warranty and after-sales workflow by product, supplier and manufacturer, with recorded terms, online claims, automated preliminary eligibility checks, claim tracking, staff escalation, and repair/replacement/refund tracking; refunds and material financial adjustments require authorised human approval | Approved by Business Owner on 16 December 2026 (Option 4); legal/provider verification and detailed schema/workflow pending |
| DB-025 | Owner-controlled product recall and safety-warning workflow with affected-product/order identification, stock quarantine and sale/dispatch blocking, supplier coordination, customer safety notifications, remedy tracking and auditable closure; urgent credible risks are escalated and stock release/closure require authorised human decisions | Approved by Business Owner on 16 December 2026 (Option 4); legal/regulatory verification and detailed schema/workflow pending |
| DB-026 | Configurable customer complaint and dispute management with online intake, automated category/priority suggestions, assignment, response targets, escalation, linked operational cases, customer updates, review/reopen handling and complete auditable resolution history | Approved by Business Owner on 16 December 2026 (Option 4); legal verification and detailed schema/workflow pending |
| DB-027 | Secure customer account lifecycle with registration, email verification, password recovery, MFA, configurable security policies, suspicious-login detection and alerts, customer-controlled session review/revocation, and audited account recovery | Approved by Business Owner on 16 December 2026 (Option 4); provider verification and detailed schema/workflow pending |
| DB-028 | Offer email/password, Google sign-in, phone-number OTP and additional approved identity providers where supported and justified; maintain one secure customer identity with verified account linking and consistent recovery/security controls | Approved by Business Owner on 16 December 2026 (Option 4); provider availability, costs and detailed workflows pending |
| DB-029 | Flexible customer registration: collect only essential information initially and request additional profile, contact or delivery details when needed for a specific customer or operational purpose; separate optional data and marketing consent, support customer correction, and preserve order-time snapshots | Approved by Business Owner on 16 December 2026 (Option 4); detailed fields, validation, retention and legal review pending |
| DB-030 | Comprehensive customer privacy governance: data minimisation and inventory, customer access/correction/deletion requests where lawful, separate consent management, retention rules, least-privilege access and audit trails, processor safeguards, breach response and owner-controlled privacy settings that preserve legal duties and customer rights | Approved by Business Owner on 16 December 2026 (Option 4); detailed data inventory, retention schedule, legal review and operational procedures pending |
| DB-031 | Multiple saved and labelled delivery addresses with default selection, editing and checkout management, plus customer-confirmed map pins and optional permission-based device location; retain order-time address/coordinate snapshots, protect precise location data and provide manual-entry fallback | Approved by Business Owner on 16 December 2026 (Option 4 plus map pin); map provider, Nepal coverage, delivery-zone validation and detailed schema pending |
| DB-032 | Verify customer phone numbers by OTP when added/registered, before first COD order, when changed and for proportionate sensitive account actions; use short-lived single-use challenges, rate limits, abuse protection, audited recovery and provider-failure handling | Approved by Business Owner on 16 December 2026 (Option 4); provider, Nepal delivery reliability, costs and detailed thresholds pending |
| DB-033 | Support account/password recovery through both verified email and verified phone OTP, with abuse/risk checks, customer alerts, session revocation and tightly controlled, audited staff-assisted recovery for exceptional loss-of-access cases | Approved by Business Owner on 16 December 2026 (Options 3 and 4; Option 4 is the complete selection); provider capabilities and detailed recovery controls pending |
| DB-034 | Allow secure guest checkout without mandatory registration; offer optional account creation before or after purchase and verified linking of eligible guest orders to a customer account, preserving order snapshots, privacy and consistent customer rights | Approved by Business Owner on 16 December 2026 (Option 4); guest identity, verification and account-linking schema/workflows pending |
| DB-035 | Provide the customer with an order-specific invoice/receipt by email and secure download from the order page, plus WhatsApp delivery where the customer has given the required consent and the service is available; track channel outcomes accurately and preserve document/accounting history | Approved by Business Owner on 16 December 2026 (Option 4); legal document requirements, issue triggers, providers and detailed workflow pending |
| DB-036 | Handle partial and multi-shipment orders under one parent order; issue order-level or shipment-related financial documents as required by verified Nepal accounting rules and the actual supply arrangement, distinguish invoices from fulfilment documents, reconcile quantities/totals and link every document to the order | Approved by Business Owner on 16 December 2026 (Option 4); invoice grouping, tax/accounting treatment and detailed shipment workflow pending legal/accounting verification |
| DB-037 | When an order contains unavailable items, separate available and unavailable order lines, notify the customer, and let them explicitly choose to wait, remove or cancel affected items; recalculate fulfilment, charges and payment consequences server-side with confirmation, idempotent stock/payment handling and full audit history | Approved by Business Owner on 16 December 2026 (Option 4); availability states, response windows, split-shipment rules and detailed financial workflows pending |
| DB-038 | If an item becomes unavailable after payment, promptly offer the customer a refund, waiting for restock or a customer-approved alternative; disclose deadlines and price differences, require approval before substitution or extra charge, route refunds through authorised approval, and keep order/payment/stock records consistent and auditable | Approved by Business Owner on 16 December 2026 (Option 4); deadlines, refund/accounting rules, provider handling and detailed workflow pending legal/accounting verification |
| DB-039 | Failed COD delivery handling: configurable, proportionate risk assessment using delivery history, customer confirmation and recorded reasons; customer notification and appeal; human approval before COD restriction | Approved by Business Owner in Phase 3; detailed rules and legal/privacy review pending |
| DB-040 | Customer delivery-address changes: self-service before dispatch with delivery-area, courier and charge validation; staff/courier escalation for exceptions and post-dispatch requests | Approved by Business Owner in Phase 3; detailed cut-offs and provider verification pending |
| DB-041 | Customer delivery date/time changes: self-service selection before dispatch with capacity, courier, location and charge validation; staff escalation for exceptions | Approved by Business Owner in Phase 3; slot rules and provider capabilities pending verification |
| DB-042 | Delivery delays: automated detection and customer notification, reliable revised estimates, staff escalation for serious cases, and resolution tracking through delivery | Approved by Business Owner in Phase 3; thresholds and provider mappings pending verification |
| DB-043 | Delivery confirmation: courier evidence/OTP or authorised proof where supported, customer notification and problem reporting, with staff escalation for missing or disputed proof | Approved by Business Owner in Phase 3; courier evidence and legal/privacy controls pending verification |
| DB-044 | Incomplete orders/missing items: customer report with optional evidence, automatic order/shipment checks, staff investigation and authorised replacement/refund resolution | Approved by Business Owner in Phase 3; evidence, service levels and legal/provider controls pending verification |
| DB-045 | Products damaged during delivery: online report, optional photographs, shipment evidence checks, staff investigation and authorised replacement/refund | Approved by Business Owner in Phase 3; legal, evidence and provider controls pending verification |
| DB-046 | Wrong product/colour/size/variant: online report, optional evidence, order-versus-dispatch checks, staff investigation and authorised correct-item replacement/refund | Approved by Business Owner in Phase 3; evidence, workflow and legal/provider controls pending verification |
| DB-047 | Quantity shortage: online report, ordered-versus-dispatched quantity checks, staff investigation and authorised missing-quantity delivery or refund | Approved by Business Owner in Phase 3; evidence, accounting, workflow and legal/provider controls pending verification |
| DB-048 | Extra item received: online report, order-versus-dispatch and promotion checks, staff investigation, fair lawful return or other resolution | Approved by Business Owner in Phase 3; unsolicited-goods legal treatment and operational/provider controls pending verification |
| DB-049 | Order reported not received despite courier-delivered status: online shipment-linked report, delivery-evidence checks, staff investigation and authorised, evidence-based remedy; no automatic rejection or automatic refund solely from a status/claim | Approved by Business Owner in Phase 3 (Option 4); courier evidence, legal/privacy controls and detailed workflow pending verification |
| DB-050 | Counterfeit/suspected counterfeit reports: online reporting with optional evidence, supplier/product traceability checks, staff investigation, proportionate authorised listing/stock controls and legally compliant customer remedies | Approved by Business Owner in Phase 3 (Option 4); authenticity standards, Nepal legal/regulatory review, supplier verification and detailed workflow pending |
| DB-051 | Post-sale product recalls: trace affected batches and customers, stop affected sales/dispatch, issue and track safety notifications, coordinate returns or other recall remedies, and retain human oversight and auditable closure; extends DB-025 | Approved by Business Owner in Phase 3 (Option 4); recall law, authority instructions, notification channels/timelines and detailed workflow pending verification |
| DB-052 | Customer product-safety incidents: dedicated report route, conservative urgency triage, prompt escalation, product/batch/customer traceability checks, authorised proportionate sales/stock holds and documented follow-up; integrates with DB-025/DB-051 | Approved by Business Owner in Phase 3 (Option 4); Nepal legal/regulatory duties, expert safety protocols, response targets and detailed workflow pending verification |
| DB-053 | Missing accessories/components: online report, versioned package-content comparison and packing/shipment checks, staff investigation, and authorised delivery of missing parts or other lawful remedy | Approved by Business Owner in Phase 3 (Option 4); Nepal legal review, supplier specifications, evidence and detailed workflow pending verification |
| DB-054 | Missing/incorrect product documentation: online report, order-time document promise checks, verified supplier/manufacturer investigation and authorised document delivery or other lawful remedy | Approved by Business Owner in Phase 3 (Option 4); category-specific legal duties, document sources, safety and retention rules pending verification |
| DB-055 | Expired/invalid/unfulfilled warranty reports: preserve purchase-time warranty terms, verify supplier/manufacturer coverage, investigate disputed claims and provide authorised lawful remedies | Approved by Business Owner in Phase 3 (Option 4); statutory warranty interaction, provider obligations and detailed remedy rules pending Nepal legal/provider verification |
| DB-056 | Product differs from advertised specifications: preserve purchase-time listing snapshot, compare order/variant/dispatch details, investigate supplier/quality issues and provide authorised lawful remedy | Approved by Business Owner in Phase 3 (Option 4); conformity standards, acceptable variation and remedy deadlines pending Nepal legal review |
| DB-057 | Missing/incorrect product safety information: online report, verified-source checks, immediate risk escalation, proportionate stock/sales holds and authorised corrective action | Approved by Business Owner in Phase 3 (Option 4); category-specific standards, regulator duties and notification rules pending Nepal legal/product-safety verification |
| DB-058 | Manufacturer/regulatory recalls: verify notices, trace affected products and customers, apply precautionary/confirmed recall controls, coordinate approved notifications and remedies, and retain authorised oversight | Approved by Business Owner in Phase 3 (Option 4); Nepal regulator deadlines, notification duties, remedy and release rules pending legal/product-safety verification |
| DB-059 | Suspected counterfeit products: verify supplier and authenticity evidence, accept customer reports, apply proportionate precautionary sales/stock controls for credible risk, investigate and provide authorised lawful remedies; retain evidence and audit history | Approved by Business Owner in Phase 3 (Option 4); authenticity standards, Nepal legal/regulatory duties, evidence thresholds and detailed workflow pending verification |
| DB-060 | Country-of-origin controls: record supplier/manufacturer declarations and supporting evidence, distinguish manufacture from dispatch/import location, preserve purchase-time claims, compare listings with received goods, investigate discrepancies, apply proportionate authorised holds and provide lawful remedies | Approved by Business Owner in Phase 3 (Option 4); Nepal customs/labelling/consumer-law requirements, evidence standards and detailed workflow pending specialist verification |
| DB-061 | Supplier compliance management: secure supplier document records, role-based verification and approval, expiry monitoring and renewal alerts, configurable requirements by supplier/product risk, auditable supplier risk history and proportionate holds on affected purchasing/sourcing where mandatory documents are missing or invalid | Approved by Business Owner in Phase 3 (Option 4); exact Nepal legal/tax/customs requirements, document verification methods and retention rules pending specialist verification |
| DB-062 | Supplier performance management: track delivery reliability, quality/conformity, order accuracy, pricing consistency, compliance, complaints/returns and corrective actions; provide transparent metrics, trend reports and improvement/alternative recommendations; require human approval for material supplier suspension or replacement decisions | Approved by Business Owner in Phase 3 (Option 4); metric definitions, attribution, weighting, thresholds and supplier/legal review pending |
| DB-063 | Complete supplier accounts payable: invoice verification, PO/receipt matching, payment schedules, partial payments, balances, credit notes, disputes, reminders and reports; actual payments require human approval and verified reconciliation. | Selected — Option 4 |
| DB-064 | Complete accounting management: double-entry bookkeeping, chart of accounts, journals, sales/purchase accounting, payment reconciliation, tax records, financial statements and accountant-ready reports; sensitive postings require authorised approval. | Selected — Option 4 |
| DB-065 | Complete tax management: approved configurable rules, product/category classifications, inclusive/exclusive pricing, sales/purchase tax records, tax invoices, adjustments, filing-period reports, evidence, audit history and accountant review; no autonomous tax filing. | Selected — Option 4 |
| DB-066 | Advanced expense management: expense capture, receipts, verification, recurring expenses, reimbursements, budgets, approval workflows, duplicate detection, accounting integration, cash-flow reporting and audit history. | Selected — Option 4 |
| DB-067 | Complete cash-flow management: recorded/reconciled balances, forecasts, obligations, low-cash alerts, scenario planning, reports and AI-assisted advisory recommendations; transfers and commitments require human approval. | Selected — Option 4 |
| DB-068 | Complete profitability intelligence: product/category/business profitability, landed and operating costs, returns, discounts, tax treatment, profit trends, break-even analysis and AI-assisted advisory recommendations; owner approval for pricing and business changes | Selected — Option 4; formulas, allocations and Nepal accounting/tax validation pending |
| DB-069 | Configurable financial years; monthly/quarterly/annual closing; reconciliation checks; pending-item alerts; authorised period locking and controlled reopening; adjustment journals and audit history | Selected — Option 4; dates, close checklist, permissions and Nepal accounting/legal requirements pending professional validation |
| DB-070 | Layered financial fraud monitoring: risk checks, suspicious payment/refund and account activity detection, configurable scoring/rules, investigation queues, evidence, owner alerts and audit; sensitive restrictions and financial decisions require authorised human review | Selected — Option 4; provider capabilities, thresholds, privacy/legal basis and investigation procedures pending verification |
| DB-071 | Owner-focused financial intelligence dashboard: sales, profit, expenses, inventory value, supplier balances, tax and cash indicators; custom reports, period comparisons, drill-down, forecasts, AI-assisted explanations and accountant-ready exports | Selected — Option 4; KPI definitions, refresh, permissions, forecast methods and report formats pending design/validation |
| DB-072 | Integrated budget management: annual/monthly plans, category/project budgets, cash-flow-aware limits, actual-versus-budget and commitments, variance alerts, approval/revision workflows, scenarios and AI-assisted advisory recommendations | Selected — Option 4; hierarchy, carry-forward, thresholds and approval limits pending design |
| DB-073 | Complete business asset lifecycle: registration and documents, serials/location/custody, assignment/transfers, depreciation, maintenance/warranty/insurance, physical verification, damage/loss, disposal and accounting integration | Selected — Option 4; capitalisation, depreciation, tax treatment and approval rules pending accountant/legal validation |
| DB-074 | Complete staff lifecycle: recruitment, onboarding, employment documents, role/permission history, attendance, shifts, leave, payroll records, reimbursements, performance, training, restricted disciplinary records, resignation/termination, exit clearance and audit | Selected — Option 4; Nepal labour, payroll, privacy and retention requirements pending professional validation |
| DB-075 | Complete staff attendance: mobile/web check-in/out, optional proportionate location verification, shifts, breaks, overtime, holidays, leave integration, correction/approval workflows, reports and payroll integration | Selected — Option 4; Nepal labour rules, location privacy, retention and calculation methods pending professional validation |
| DB-076 | Complete payroll: configurable compensation, attendance/overtime inputs, allowances, bonuses, lawful deductions, Nepal tax/social-security records, payslips, approvals, payment reconciliation, final settlements and audit | Selected — Option 4; Nepal labour, tax, social-security and payroll rules pending professional validation |
| DB-077 | Complete leave/holiday management: configurable statutory and company leave policies, accruals/carry-forward, holidays, requests/documents, approvals, team calendars, coverage alerts, balances, attendance/payroll integration and audit | Selected — Option 4; Nepal statutory entitlements, carry-forward/encashment, documentation and retention pending professional validation |
| DB-078 | Employee performance and development: role-based goals/KPIs, regular reviews, two-way feedback, skills assessments, training/certifications, career plans, improvement plans, recognition, review history and reports | Selected — Option 4; HR/legal validation of review, appeal, retention and employment decision procedures required |
| DB-079 | Employee training and compliance: role-based requirements, onboarding, mandatory training and policy acknowledgements, learning materials, assessments, certificates/qualification evidence, expiry and refresher reminders, competency tracking, training costs, completion reports and audit history; alerts do not independently determine employment outcomes | Selected — Option 4; Nepal labour, safety, qualification, privacy and retention requirements pending professional validation |
| DB-080 | Workplace health and safety: risk assessments, hazards, inspections, incidents and near misses, investigations, corrective/preventive actions, emergency procedures, safety equipment records, employee training, regulatory records, reminders and audit history; sensitive health data strictly restricted | Selected — Option 4; Nepal occupational safety, labour, insurance, privacy and reporting requirements pending professional validation |
| DB-081 | Internal employee communications: company/team/role-targeted announcements, messages and discussion threads, policy versioning and acknowledgements, controlled document sharing, urgent/scheduled notices, feedback channels, searchable history and audit; confidential HR/payroll/health records remain separately restricted | Selected — Option 4; Nepal workplace privacy, monitoring, retention and communication requirements pending professional validation |
| DB-082 | Workforce scheduling: configurable shifts/breaks, availability, workload forecasting and schedule suggestions, approved shift swaps, absence coverage, working-hour/rest/overtime alerts, holiday/leave/attendance/payroll integration, notifications and audit; schedules are distinct from proof of attendance | Selected — Option 4; Nepal labour-law limits, privacy and calculation rules pending professional validation |
| DB-083 | Recruitment: job descriptions and vacancy approvals, online applications, CV/document storage, applicant tracking, job-related screening, interviews/evaluations, candidate communication, offer approvals, lawful reference/background checks, analytics and audit; AI is administrative support only and cannot make hiring decisions | Selected — Option 4; Nepal employment, fairness, privacy, verification and retention requirements pending professional validation |
| DB-084 | Employee separation: resignation and employer-initiated workflows, notice periods, HR/legal review and approvals, exit interviews, handovers, asset returns, access revocation, final payroll/settlement, statutory documents and audit; no automated termination decisions | Selected — Option 4; Nepal labour-law grounds, procedures, notice, dues, employee rights and retention requirements pending professional validation |
| DB-085 | Business travel: employee requests and purpose, approvals/limits/budgets, transport/accommodation arrangements, advances, itemised claims, receipts and verification, policy checks, reimbursements, cancellations, accounting integration and audit; commitments and payments require authorised approval | Selected — Option 4; Nepal tax, labour, reimbursement, accounting and retention requirements pending professional validation |
| DB-086 | Employee loans and salary advances: applications, eligibility/affordability checks, approval limits, human approval, repayment schedules, balances, payroll integration, early repayment, separation settlement, hardship requests, statements and audit; no automatic lending or unlawful deductions | Selected — Option 4; Nepal labour/financial law, employee consent, interest/fees and deduction limits pending professional validation |
| DB-087 | Employee benefits and welfare: configurable policies/eligibility, enrolment, allowances, insurance, statutory vs optional benefits, necessary dependant records, welfare requests/claims, approvals, renewals, payroll/accounting integration and audit; sensitive data restricted | Selected — Option 4; Nepal labour, tax, social-security, insurance and privacy requirements pending professional validation |
| DB-088 | Employee voice/grievances: confidential and practical anonymous submissions, protected whistleblowing, restricted case access, conflict-aware investigation, evidence, response targets/escalation, appeal/review, resolutions, trend reports and audit; anti-retaliation safeguards | Selected — Option 4; Nepal labour, whistleblower, privacy, evidence-retention and reporting requirements pending professional validation |
| DB-089 | Complete secure employee document management: digital personnel files, document categories, expiry alerts, version history, legally valid electronic signatures where applicable, controlled sharing, retention schedules, legal holds, access history and secure disposal; sensitive documents have stricter permissions | Selected — Option 4; Nepal employment, privacy, electronic-signature, retention and disposal requirements pending professional validation |
| DB-090 | Secure employee self-service portal: profile updates, document access, leave and attendance requests, schedules, payslips, benefits, training, workplace announcements, grievance submissions and request tracking; approval controls and restricted sensitive records | Selected — Option 4; Nepal labour, privacy, payroll, grievance, employee-record access and retention requirements pending professional validation |
| DB-091 | Complete fleet management: owned/leased vehicles, registration and insurance, inspections, driver eligibility and assignments, trip logs, fuel, maintenance, repairs, accidents, fines, expenses, utilisation, document expiry alerts and approval controls | Selected — Option 4; Nepal vehicle, transport, insurance, employment, tax, privacy, driver-monitoring and retention requirements pending professional validation |
| DB-092 | Complete business location management: offices, warehouses, stores and sites; location hierarchy and storage zones, capacity, inventory allocation/transfers, staff/access permissions, leases, rent, utilities, maintenance, safety inspections, documents, expenses and performance reports | Selected — Option 4; Nepal business registration, municipal, building/fire safety, warehouse/storage, lease, employment, tax, privacy and retention requirements pending professional validation |
| DB-093 | Complete contract lifecycle management: contract register and parties, versions, obligations, reviews and approvals, legally valid signatures, renewals, notices, disputes, amendments, termination, retention, access controls and audit history | Selected — Option 4; Nepal contract, labour, electronic-signature, consumer, tax, privacy, cross-border and retention requirements pending professional legal/accounting validation |
| DB-094 | Complete business insurance management: property, inventory, vehicle, employee-related, liability, cyber and transit policies as applicable; coverage/exclusions, insured values, premiums, renewals, claims/evidence, insurer contacts, risk assessments, comparisons and approval controls | Selected — Option 4; Nepal insurance regulation, compulsory cover, employment, property, transit, cyber, privacy and retention requirements pending qualified local validation |
| DB-095 | Complete compliance management: legal/regulatory obligation register, business licences and permits, tax, consumer/e-commerce, employment, import/customs, product safety, privacy, cybersecurity, inspections, deadlines, evidence, risk assessments, corrective actions, professional reviews and owner dashboards | Selected — Option 4; Nepal legal, tax/accounting, customs and sector-specific requirements require qualified professional validation and ongoing review |
| DB-096 | Complete risk and business continuity management: enterprise risk register, scoring and controls, supplier/operational/cyber/legal risks, incident response, business impact analysis, continuity and disaster recovery plans, backup/restore validation, exercises, communications and owner dashboards | Selected — Option 4; Nepal legal reporting, privacy, breach notification, insurance, employment, safety and sector-specific obligations require professional validation |
| DB-097 | Complete business knowledge management: searchable knowledge base, SOPs, process maps, policies, checklists, product/supplier guidance, versioning, review/approval, training and acknowledgements, role-based access, ownership, source references and AI-assisted search | Selected — Option 4; Nepal labour, privacy, copyright, retention and sector-specific controlled-document requirements require professional validation |
| DB-098 | Complete project and task management: projects/workspaces, tasks/subtasks, milestones, dependencies, assignments, workload planning, budgets/expenses, documents/discussions, approvals, recurring tasks, progress, notifications, reports and AI-assisted planning | Selected — Option 4; employee privacy, labour/time-monitoring, document retention, procurement and financial approval rules require professional validation |
| DB-099 | Complete meeting and appointment management: internal/external meetings, participants and availability, invitations, calendar integration, agendas, minutes, decisions, action items, approvals, attachments, recurring meetings, reminders, attendance, follow-ups and searchable history | Selected — Option 4; Nepal privacy, employment, recording/consent, evidence, electronic-signature and retention requirements require professional validation |
| DB-100 | Complete unified business communication management: unified inbox, supported email/phone/WhatsApp/SMS/web chat/social channels, contact history, assignment, internal notes, templates, routing, response tracking, attachments, consent, escalation, analytics and audit | Selected — Option 4; provider availability/terms and Nepal privacy, consumer, telecom, marketing, employment, cross-border data and recording/consent requirements require validation |
| DB-101 | Complete central business document and digital-file management | Option 4 | Approved; implementation and Nepal legal validation remain pending |
| DB-102 | Central business notification and reminder management | Option 4 | Approved; provider availability, costs and legal requirements remain to be verified |
| DB-103 | Central business intelligence, analytics and reporting | Option 4 (highly recommended) | Approved; metric definitions, data quality, privacy and forecast validation remain design requirements |
| DB-104 | AI-first business automation with specialised agents and human approval governance | Option 4 (highly recommended); target >90% automation of eligible routine workflows | Approved; automation rate is a measured target, with human approval gates and strict permission controls |
| DB-105 | Central AI control, governance and monitoring centre | Option 4 | Approved; provider capabilities, budgets and operational thresholds require validation |
| DB-106 | Multi-provider AI architecture and model selection | Option 4 | Approved; named providers and future providers subject to per-provider API, cost, security, privacy and legal assessment |
| DB-107 | Hybrid external, local and self-hosted AI infrastructure | Option 4 | Approved; model suitability, licences, infrastructure capacity, security and total cost must be validated per workload |
| DB-108 | Intelligent security, fraud prevention and investigation | Option 4 | Approved; risk signals are not proof, high-impact decisions require human review, and monitoring requires privacy/legal validation |
| DB-109 | Advanced backup, disaster recovery and business continuity | Option 4 | Approved; RPO/RTO targets and provider capabilities must be validated and proven through restore tests |
| DB-110 | Multi-currency and international business capability | Option 4 | Approved; Nepal is the initial market and each additional country requires an owner-approved legal and operational readiness assessment |
| DB-111 | Dedicated legal and regulatory document management with jurisdiction-specific registers, official records, deadlines, evidence, professional review, alerts and AI-assisted research under human oversight | Option 4 | Approved; legal applicability, source verification, retention and professional review requirements remain jurisdiction-specific and must be validated |
| DB-112 | Advanced modular PostgreSQL organisation using domain-specific schemas, a controlled API-facing layer, private internal schemas, strict grants/RLS, documented cross-module dependencies and migration controls within one database per environment | Option 4 | Approved; exact schema boundaries, exposed objects, grants, policies and dependency rules remain to be specified and tested in Phase 3 |
| DB-113 | UUID internal primary keys plus unique human-readable business references, immutable identity, concurrency-safe numbering, secure public lookup tokens and scoped external provider identifiers | Option 4 | Approved; per-entity formats, numbering scopes, sequence rules and public-token lifecycles remain to be specified and tested |
| DB-114 | Global date/time strategy using UTC event timestamps, IANA time zones, date-only fields, local recurring schedules, jurisdictional calendars, daylight-saving handling and audited provider timestamps | Option 4 | Approved; per-entity temporal semantics, calendar policies and scheduling rules remain to be specified and tested |
| DB-115 | Structured multilingual content and translation management with locale registry, linked translation records, workflow states, AI drafts, human approval, version history, fallback rules and SEO localisation | Option 4 | Approved; entity-by-entity translatable fields, fallback policy, locale formats and publication permissions remain to be specified and tested |
| DB-116 | Cloudflare R2-based media management with PostgreSQL metadata, secure uploads, validation/scanning, responsive derivatives, CDN delivery, private evidence access, versioning, backups and cost monitoring | Option 4 | Approved; bucket design, processing limits, scanning, retention, delivery and restoration controls remain to be specified and provider-verified |
| DB-117 | Customer and business data lifecycle: privacy requests, configurable retention, legal holds, secure deletion, anonymisation/pseudonymisation, dependency checks, backup-expiry handling, approval workflows, verification and preservation of legally required financial/audit records | Selected — Option 4; retention periods and legal bases require Nepal legal/accounting and provider verification |
| DB-118 | Tamper-resistant audit history: actor/action/time/source, before-and-after values where safe, approvals, append-only access, integrity verification, protected external backups, alerts and controlled owner access | Selected — Option 4; event catalogue, retention, cryptographic controls, external storage and alert thresholds remain to be specified and tested |
| DB-111 | Dedicated legal and regulatory document management | Option 4 | Approved; legal interpretations, obligation applicability, deadlines and filings require qualified professional verification and human approval |

| DB-150 | AI-recommended, human-approved database maintenance governance with three risk tiers, pre-change backup/restore validation, staging dry runs, controlled maintenance windows and freeze periods, bounded cleanup and archival, recovery verification, capacity management, AI guardrails and monthly reporting | Option 4 with owner's additional requirements | Approved; exact jobs, thresholds, approvals, provider capabilities, retention and Nepal legal requirements remain to be specified and tested |

| DB-151 | Intelligent cost governance across database, hosting, storage, backups, AI providers and third-party services; budget alerts, unit-cost visibility, forecasting, safe optimisation and human approval for material changes | Option 4 | Approved; budgets, thresholds, provider telemetry, allocation methods and approval limits remain to be specified and verified |

| DB-152 | Intelligent, evidence-based database/application scaling: workload forecasts, performance optimisation, connection management, safe caching, load/concurrency testing, capacity planning and controlled scaling options | Option 4 | Approved; metrics, thresholds, load profiles, provider capabilities, upgrade triggers and budgets remain to be specified and tested |

| DB-153 | Comprehensive external-service resilience: dependency monitoring, bounded retries, durable queues, idempotency, circuit breakers, safe degraded modes, verified provider failover, transaction reconciliation and recovery runbooks | Option 4 | Approved; provider protocols, thresholds, queue design, fallback eligibility, runbooks and recovery targets remain to be specified and tested |

| DB-154 | Central intelligent job orchestration: durable scheduling and queues, dependencies, priority/resource limits, idempotent execution, retries/recovery, monitoring, cost controls and AI-assisted recommendations under approval governance | Option 4 | Approved; scheduler/queue technology, job catalogue, thresholds, concurrency, retry policies, service objectives and alert routing remain to be specified and tested |

| DB-155 | Intelligent financial reconciliation across orders, gateways, bank settlements, COD, refunds and accounting; evidence-based matching, discrepancy detection, investigation, AI explanations and human-approved financial corrections | Option 4 | Approved; source-of-truth rules, matching tolerances, provider/bank access, schedules, thresholds, approval limits, accounting mappings and retention remain to be specified and validated |

| DB-156 | Intelligent reporting and exports across business modules: governed metrics, custom dashboards, scheduled reports, AI-assisted explanations/forecasts, secure downloads, privacy and role-based controls | Option 4 | Approved; report catalogue, metric definitions, permissions, export approvals, schedules, retention, refresh objectives and AI evaluation remain to be specified and tested |

| DB-157 | Comprehensive protected audit and compliance evidence: human/AI actor trails, before/after changes, approval links, evidence provenance, searchable timelines, investigations, integrity controls, legal holds and authorised evidence exports | Option 4 | Approved; event catalogue, integrity/storage mechanisms, role matrix, retention, legal holds, alert thresholds and evidence-pack formats remain to be specified and validated |

| DB-158 | Comprehensive disaster recovery and business continuity: independent protected backups, PITR where supported, isolated recovery, documented emergency roles and priorities, transaction reconciliation, recovery drills and AI-assisted incident analysis under owner control | Option 4 | Approved; provider capabilities, retention, recovery roles, measured RPO/RTO, runbooks, drills and legal requirements remain to be specified and tested |

| DB-159 | Intelligent degraded operation: safe read-only service where possible, truthful status, durable pending requests, controlled staff-assisted order capture, idempotent recovery and payment/order/inventory reconciliation | Option 4 | Approved; service states, queue rules, staff procedures, retention, provider behaviour and recovery tests remain to be specified and validated |

| DB-160 | API standards and governance | Option 4 — versioned REST APIs, strict validation, consistent errors, pagination, server-side authorization, idempotency, rate limits, audit logging, documented contracts, backward compatibility and automated contract tests. | Approved |

| DB-161 | API documentation management | Option 4 — generated OpenAPI documentation, non-production interactive testing, authentication/permission examples, version history, change logs, integration guides and deprecation notices; exclude production secrets and private customer data. | Approved |

| DB-162 | External developer and third-party API access | Option 4 — registered applications, individually issued/revocable credentials, scoped permissions, approvals, quotas, rate limits, expiry/rotation, audit trails, sandbox access and emergency revocation; no unrestricted database access. | Approved |

| DB-163 | API usage monitoring and cost governance | Option 4 — per-provider/integration usage and cost attribution, quotas, budget alerts, anomaly detection, rate limits, forecasting and owner approval before paid usage increases or provider-plan changes. | Approved |

| DB-164 | API security testing and assurance | Option 4 — continuous authentication/authorization, validation, injection, rate-limit, webhook and dependency security tests; independent penetration testing before launch and periodically; critical findings block release; human review of fixes. | Approved |

| DB-165 | API version lifecycle and client compatibility | Option 4 — backward-compatible multiple versions as needed, client-version tracking, migration guidance, deprecation notices and sunset dates, compatibility testing, impact monitoring and authorised retirement. | Approved |

| DB-166 | External provider API change management | Option 4 — provider release/status monitoring, version/deprecation tracking, sandbox testing, breaking-change detection, adapter-based isolation, controlled migration/rollback and human production approval; AI may analyse and prepare but not deploy. | Approved |

| DB-167 | External integration failure handling | Option 4 — bounded retries, durable queues, circuit breakers, only pre-approved alternative providers, controlled manual fallback, reconciliation, incident alerts and recovery monitoring; complements DB-153 shared resilience framework. | Approved |

| DB-168 | Webhook security and lifecycle management | Option 4 — authenticity/signature verification, replay protection, durable event storage, idempotent asynchronous processing, ordering safeguards, retries, reconciliation, monitoring and protected audit history; unverified events cannot trigger sensitive actions. | Approved |

| DB-169 | API credentials and secrets lifecycle management | Option 4 — centralised encrypted secret storage, environment separation, least privilege, rotation/expiry, emergency revocation, access auditing, secret scanning and redaction; AI and ordinary staff cannot reveal raw production secrets. | Approved |

| DB-170 | API access logging and activity audit | Option 4 — structured searchable logs, actor/integration identity, action/outcome, correlation IDs, anomaly alerts, privacy masking, protected retention and investigations; never log credentials or unnecessary customer data. | Approved |

| DB-171 | AI-agent API access governance | Option 4 — individual agent identities, task-specific least-privilege scopes, separate read/draft/recommend/submit/execute capabilities, data-classification and environment restrictions, approval gates, temporary access, monitoring, audit and emergency revocation; agents cannot elevate their own permissions. | Approved; detailed scopes, controls and tests remain to be specified |

| DB-172 | AI-agent failure handling and recovery | Option 4 — durable task history, failure classification, bounded safe retries, idempotency, pre-approved same-classification provider/model failover, human recovery queue, manual fallback, alerts, reconciliation and emergency pause/revocation; no bypass of approvals. | Approved; retry limits, failover allowlist, queues, escalation and tests remain to be specified |

| DB-173 | AI-agent performance evaluation and quality governance | Option 4 — measure quality, factual reliability, task completion, human corrections/approvals, customer and business outcomes, safety, latency, reliability and cost; use controlled testing, versioned evidence, thresholds, alerts and human governance. | Approved; agent-specific metrics, benchmarks, thresholds and review cadence remain to be specified |

| DB-174 | AI-agent cost and budget governance | Option 4 — global/provider/model/agent/module/task budgets, usage attribution, forecasts, alerts, supported hard limits, retry-loop protection, safe pausing/queuing of non-essential work, protected essential operations and owner approval for budget/provider/plan changes. | Approved; budget values, thresholds, billing telemetry and protected workloads remain to be specified and verified |

| DB-175 | Risk-based AI business decision governance | Option 4 — AI analyses and prepares actions; bounded reversible low-risk actions may execute automatically, medium-risk actions require authorised staff approval, and high-risk decisions require owner/designated senior human approval; evidence, server-side checks, audit, expiry and safe fallback. | Approved; risk taxonomy, thresholds, approver matrix and action catalogue remain to be specified and tested |

| DB-176 | Governed multi-agent coordination and communication language | Option 4 — central task/event coordination, least-privilege agent roles, task ownership, conflict handling and audit; human languages selected by task (initially Nepali, English and Hindi); all proposals and approvals human-readable; optional machine-native internal representation only if useful, owner-approved, auditable and accompanied by faithful human-language rendering. | Approved; coordination schema, language rules, translation provider and any optional machine-native protocol remain to be specified and tested |

| DB-177 | AI-agent disagreement and conflict resolution | Option 4 — evidence-based comparison and rule checks; bounded resolution for unambiguous low-risk conflicts; unresolved/material/high-risk disagreements escalated to authorised humans; majority voting cannot override evidence, permissions, legal duties or approvals; protected audit history. | Approved; conflict taxonomy, evidence standards, deadlines and escalation matrix remain to be specified and tested |

| DB-178 | Governed shared business knowledge and AI-agent memory | Option 4 — shared permission-controlled business knowledge plus agent-specific working memory; provenance, versioning, freshness, classification, human approval for authoritative updates, privacy/retention controls and conflict escalation. | Approved; taxonomy, stores, source hierarchy, review cadence and retention remain to be specified and tested |

| DB-179 | Controlled continuous learning from AI-agent mistakes | Option 4 — analyse verified outcomes and corrections; propose improvements; test on historical/synthetic cases; require human approval for material changes; version, monitor and support rollback; no self-modification of permissions or safety boundaries. | Approved; learning signals, datasets, evaluation thresholds, approval roles and rollback triggers remain to be specified and tested |

| DB-180 | Owner-focused AI control room | Option 4 — central owner interface for workforce status, approvals, coordination, disagreements, risks, provider health, costs, learning proposals, audit and scoped agent controls; global emergency pause preserves essential non-AI operations; simple default UI with advanced details by permission. | Approved; metrics, permissions, emergency scope and operational targets remain to be specified and tested |

| DB-181 | AI-provider downtime and continuity management | Option 4 — approved task- and data-classification-aware provider failover; durable bounded queues and retries; deterministic non-AI continuity for essential operations; human escalation where needed; state reconciliation and protected audit history; no unapproved data transfers or duplicate business actions. | Approved; provider eligibility, task criticality, queue/retry limits, escalation targets and recovery tests remain to be specified and tested |

| DB-182 | Verification and evidence standards for AI-generated information | Option 4 — risk-based automated checks for low-risk outputs; stronger corroboration and staff review as needed for medium-risk outputs; authoritative evidence and authorised human/professional verification for high-risk matters; provenance, uncertainty labels, escalation and audit; model consensus alone is not proof. | Approved; risk taxonomy, source hierarchy, freshness thresholds, reviewer matrix and evidence-retention rules remain to be specified and tested |

| DB-183 | AI fairness, bias prevention and ongoing monitoring | Option 4 — lifecycle fairness assessments; representative and lawful test data; ongoing outcome/drift monitoring; prevention of discriminatory use of protected or sensitive traits and unjustified proxies; human review and appeal; pause serious affected automation; protected evidence and remediation audit. | Approved; workflow-specific criteria, datasets, thresholds, monitoring cadence, appeal procedures and legal review remain to be specified and tested |

| DB-184 | AI prompt-injection and malicious-instruction protection | Option 4 plus owner requirements — assume injection cannot be fully blocked; contain impact through backend-enforced least privilege; treat all external content as untrusted data; scan/quarantine/sanitise inputs; separate read-only readers from action agents; require fresh-MFA human approval and independent supplier verification for sensitive actions; restrict outputs/outbound destinations; test, monitor, log, train and maintain emergency pause. | Approved; scanning pipeline, permission matrix, thresholds, allow-lists, retention, incident severity and legal procedures remain to be specified and tested |

| DB-185 | AI-assisted software engineering and controlled production changes | Option 4 — AI may research, code, test and prepare pull requests/migrations in isolated environments; mandatory CI, security and migration checks; human review and protected branch controls; explicit human approval for production deployment and migrations; traceability, verification and recovery; no AI bypass or self-approval. | Approved; repository protections, CI gates, agent scopes, migration classes, release authority and recovery criteria remain to be specified and tested |

| DB-186 | Governed AI access to business databases and query execution | Option 4 — approved business-data tools and curated read-only views by default; server/database-enforced least privilege, RLS and data classification; validated read-only queries with row/time/resource limits; masked sensitive data; audit and anomaly monitoring; writes only through authorised application workflows; production migrations governed by DB-185. | Approved; views/tools, roles/grants, query limits, sensitive-field rules and exception process remain to be specified and tested |

| DB-187 | AI provider security and compromise governance | Option 4 — provider/model register and documented onboarding; periodic and event-driven security/privacy reviews; task- and data-classification-scoped access; model-version evaluation; isolated credentials and secret lifecycle; response validation; approved-only failover; provider/global kill switch; incident response, exit plan and protected audit; human approval for onboarding, sensitive scope changes and reactivation. | Approved; assessment checklist, review cadence, data matrix, contract terms, incident thresholds, test suite and exit checklist remain to be specified and verified |

| DB-188 | Evidence-based AI business recommendation governance | Option 4 — recommendations disclose evidence/provenance, freshness, assumptions, uncertainty, expected benefits/costs/risks and alternatives; validate source data; risk-based verification and human review; compare forecasts with actual outcomes; track decisions and outcomes; versioned evaluation and audit; no AI self-approval or bypass of protected business controls. | Approved; risk thresholds, confidence method, evidence standards, metrics, review cadence, retention and workflow approval limits remain to be specified and tested |

| DB-189 | AI-generated content and communication governance | Option 4 — classify content by purpose/audience/risk; ground claims in approved records; separate draft/review/approve/publish permissions; automate only pre-approved low-risk workflows; human review for product/marketing changes and authorised/professional review for high-impact claims; preserve versions, approvals and evidence; enforce consent/channel rules; provide correction/withdrawal and escalation. | Approved; content categories, approval matrix, source catalogue, channel/translation rules, automation boundaries and retention remain to be specified and tested |

| DB-190 | 24/7 AI automation and human-unavailability continuity | Option 4 — approved low-risk automation continues 24/7; only narrow reversible protective actions under owner-approved rules; sensitive decisions queue for authorised humans; severity-based alerts and acknowledgement/escalation; staff absence never grants AI authority; durable idempotent queues, manual fallback and recovery reconciliation; truthful customer status and tested runbooks. | Approved; calendars, severity/response targets, contacts, channels, escalation timers, protective-action rules and runbooks remain to be specified and tested |
| DB-191 | AI-agent repeated mistakes, accountability and recovery | Option 4 — record and classify errors/near misses with provenance and impact; detect recurring patterns; apply severity-based warning, restriction or suspension; contain serious incidents; require authorised human investigation and approval of corrective changes; regression-test and monitor fixes; support rollback and controlled reactivation; preserve audit history; agents cannot self-investigate, self-approve remediation or elevate their permissions. | Approved; error taxonomy, severity thresholds, sampling, suspension triggers, investigation ownership, test datasets, reactivation criteria and reporting cadence remain to be specified and tested |
| DB-192 | AI-agent lifecycle, replacement and retirement | Option 4 — maintain an owner-visible agent registry and controlled lifecycle states; evaluate candidates for quality, safety, security, privacy, compatibility and cost; test in isolated environments; compare under controlled conditions; require human approval for production replacement and retirement; transfer only authorised versioned knowledge/configuration; stage rollout with monitoring and rollback; drain work and revoke credentials on retirement; preserve audit history and non-AI continuity; agents cannot appoint successors or alter lifecycle authority. | Approved; registry fields, transition matrix, benchmarks, rollout thresholds, approval roles, knowledge-transfer rules, retirement checklist and review cadence remain to be specified and tested |
| DB-193 | Governed AI-agent experimentation and testing | Option 4 — separate dev/staging/simulation/production experiments; use synthetic or anonymised data; register purpose, scope, owner, budget, duration, metrics and stop/rollback plan; require human approval for scope and real-world impact; prohibit unauthorised changes to prices, orders, payments, refunds, customer/staff decisions and permissions; use controlled fair/privacy-conscious testing; enforce backend limits and automatic stop conditions; preserve evidence and audit history; require human approval to promote results; agents cannot approve or expand their own experiments. | Approved; experiment taxonomy, approval matrix, scopes, metrics, sample rules, stop thresholds, budgets, customer notice/consent, retention and promotion checklist remain to be specified and tested |
| DB-194 | AI-assisted strategic planning and business decision governance | Option 4 — analyse approved business/market data with provenance and freshness; generate alternatives with assumptions, scenarios, costs, benefits, resource needs, risks and measurable outcomes; allow specialised agents to challenge proposals with evidence; escalate legal/tax/accounting questions to qualified professionals; deliver human-readable owner reports; require owner approval for material strategic decisions and commitments; agents may coordinate only approved plans within delegated authority; track implementation and actual outcomes; no autonomous capital commitments, contracts, market entry or protected changes. | Approved; strategy taxonomy, materiality thresholds, approval matrix, source standards, scenario assumptions, professional-review triggers, reporting cadence and outcome metrics remain to be specified and tested |
| DB-195 | AI-generated financial forecasting and governance | Option 4 — base forecasts on authorised, reconciled data; separately forecast sales/revenue, costs, gross/net profit, taxes, cash flow, working capital, inventory and supplier obligations; provide best/base/downside scenarios, assumptions, provenance, uncertainty and clear actual-vs-forecast labels; back-test against actual outcomes; alert on projected cash/obligation risks; permit authorised reviewed adjustments; require owner approval before forecasts drive commitments; keep forecasts separate from posted accounting records; accountant review for formal/legal financial matters. | Approved; metric definitions, account mappings, freshness rules, horizons, scenarios, accuracy measures, alert thresholds, access matrix, accountant review triggers and retention remain to be specified and tested |
| DB-196 | AI-driven inventory forecasting and purchasing recommendations | Option 4 — forecast demand from validated sales/seasonality/promotion data; calculate stock position across on-hand, reserved, damaged, in-transit and open POs; consider supplier lead times/MOQs, costs, FX, storage and expiry; recommend quantities/timing/suppliers with evidence, uncertainty, cash and stock-risk impact; detect anomalies; prepare drafts only; require authorised human approval before binding supplier commitments; revalidate immediately before submission; track outcomes and forecast accuracy; prohibit autonomous supplier commitments, bank changes, invoice approvals or payments. | Approved; demand models, stock formulas, service levels, reorder rules, supplier scoring, horizons, confidence thresholds, approval limits, budget/freshness checks and performance metrics remain to be specified and tested |
| DB-197 | AI-driven marketing and advertising governance | Option 4 — research lawful market/customer/channel insights; prepare multilingual campaigns and content grounded in approved records; use privacy-conscious, non-discriminatory audience criteria and consent controls; measure conversions, CAC, ROAS and contribution/profitability rather than vanity metrics; permit only bounded optimisation within owner-approved campaigns/budgets; require owner approval for launches, material budget/scope changes and sensitive claims; enforce spend caps, anomaly alerts and pause controls; preserve content, consent, approval, spend and outcome audit history. | Approved; channels/providers, consent/legal basis, audience criteria, approval matrix, budget limits, optimisation scopes, attribution metrics, guardrails, retention and platform-policy monitoring remain to be specified and tested |
| DB-198 | AI-powered customer support and service governance | Option 4 — 24/7 support across approved channels and Nepali/English/Hindi; ground answers in verified current business records; securely verify identity before private disclosures; automate only validated low-risk requests; collect evidence and create cases for returns, warranty and delivery issues; urgently escalate safety, legal, fraud, privacy and disputed matters; preserve human review and statutory rights; no autonomous restricted refunds/compensation; separate service from marketing consent; protect conversation records and support human handoff, metrics and manual fallback. | Approved; channels/providers, identity assurance, case taxonomy, escalation targets, staffing coverage, knowledge ownership, self-service scope, refund matrix, retention and quality thresholds remain to be specified and tested |
| DB-199 | AI-powered supplier management and procurement governance | Option 4 — research and assess suppliers using verified evidence; compare quality, authenticity, total landed cost, lead time, MOQ, terms and compliance; collect quotations and conduct routine approved communications; maintain supplier documents, contracts, performance and risk history; draft and revalidate purchase requests/orders; investigate suspicious quotations, invoices and supplier changes; independently verify bank-detail changes through known trusted channels; require authorised human approval for onboarding, binding commitments, material supplier changes, invoice approvals and payments; preserve audit evidence and manual fallback. | Approved; verification standards, onboarding checklist, risk scoring, communication scope, procurement limits, contract workflow, bank-change verification, invoice matching, metrics, retention and integrations remain to be specified and tested; Nepal legal/import/tax validation required |
| DB-200 | AI-powered business intelligence and strategic decision support | Option 4 — role-appropriate dashboards across finance, sales, inventory, suppliers, customers, marketing and operations; governed metric definitions; clear actual/pending/estimated/forecast/reconciled labels and freshness; variance and anomaly analysis; forecasts with assumptions and uncertainty; evidence-based recommendations with costs, benefits, risks and alternatives; specialised-agent challenge; multilingual owner-friendly reports; privacy-controlled analytics/exports; track human decisions and actual outcomes; require human approval for material commitments and keep forecasts separate from accounting records. | Approved; metric catalogue, dashboards/roles, data views, refresh schedules, forecasting methods, confidence thresholds, review rules, export controls, retention and evaluation measures remain to be specified and tested |
| DB-201 | AI-powered customer loyalty and rewards management | Option 4 — configurable purchase/activity points, referrals, membership tiers, birthday and campaign rewards; owner-controlled earning/redemption/expiry/eligibility rules; customer-visible balances and ledger; append-only reward transactions with reversals; idempotent anti-abuse controls; return/cancellation adjustments; reward liability and campaign-cost reporting; privacy-conscious, non-discriminatory AI offer recommendations; human approval for material financial rule changes/campaigns; audit history and customer dispute process. | Approved; points accounting, formulas, tier thresholds, expiry, abuse controls, disclosures, liability reporting, accounting treatment, legal/privacy review and limits remain to be specified and tested |
| DB-202 | AI-powered fraud detection and customer protection | Option 4 — monitor order, payment, COD, account, referral, loyalty, refund, supplier and inventory signals; explainable evidence-based risk flags; privacy-conscious and non-discriminatory scoring; narrowly scoped reversible protective actions under approved rules; human review for consequential decisions; customer appeal route; protected investigation evidence and audit; monitor false positives, false negatives and fairness; deterministic/manual fallback. | Approved; signals, thresholds, action limits, review/appeal procedures, evidence standards, retention, roles, integrations, fairness tests and metrics remain to be specified and tested |
| DB-203 | AI-powered product recommendation management | Option 4 — relevant recommendations using approved catalogue, availability, compatibility, price and permitted customer signals; related/complementary/alternative products and bundles; useful cold-start/non-personalised experience; privacy and non-discrimination safeguards; exclude unavailable/recalled/ineligible products; transparent reasons and sponsored-placement disclosure; owner-controlled rules; measure conversions, returns and customer satisfaction; no hidden price manipulation or unsupported claims; server-side validation and AI fallback. | Approved; ranking signals/weights, event definitions, cold-start rules, sponsored policy, diversity/fairness, customer controls, retention, experiments and thresholds remain to be specified and tested |
| DB-204 | AI-powered product search and discovery | Option 4 — multilingual keyword, natural-language and semantic search in Nepali/English/Hindi; spelling, transliteration and synonym handling; query understanding for budget/use/size/colour/brand/compatibility; filters, sorting, autocomplete and suggestions; search only approved visible catalogue data; explainable relevance ranking with clear sponsored labels; accurate catalogue-backed details; suitable alternatives; privacy-conscious cold start/personalisation; measure relevance, zero-result, conversion and customer outcomes; deterministic search fallback and server-side checkout validation. | Approved; index/analyzers, dictionaries, ranking weights, semantic thresholds, autocomplete, sponsored rules, retention, performance and evaluation datasets remain to be specified and tested |
| DB-205 | AI-powered customer retention and win-back management
| DB-206 | AI-powered website personalisation
| DB-207 | Website accessibility management
| DB-208 | SEO and AI-search visibility management
| DB-209 | Intelligent wishlist and product comparison management
| DB-210 | Intelligent product bundle and kit management | Option 4 — fixed and configurable bundles/kits for gifts, accessories, complementary products and seasonal sets; versioned component/variant definitions and compatibility rules; owner-approved prices, discount and margin limits; transparent component, quantity, reference-price and savings disclosures; component-level availability and atomic all-or-nothing stock reservations; no duplicate virtual stock; component-aware order snapshots, picking, fulfilment, cancellations, partial/full returns and refund allocation; AI bundle suggestions from approved data with human publication/pricing controls; no silent substitutions, unapproved supplier commitments or automatic refunds; performance and audit metrics. | Approved; bundle schema/configuration, pricing and tax allocation, inventory reservation, fulfilment, partial returns/refunds, approval thresholds, AI ranking and metrics remain to be specified and tested; Nepal legal/accounting review required | | Option 4 — guest and registered-customer wishlists; organise/save/remove products; secure account linking; privacy-controlled, revocable/expiring sharing; category-aware side-by-side comparison of accurate prices, specifications, sizes, compatibility, warranty and availability; identify missing/non-comparable data; freshness indications and checkout revalidation; optional customer-controlled price-drop/back-in-stock alerts with consent, cooldown and duplicate suppression; AI alternatives based on approved data and permitted signals; no sensitive profiling, fake scarcity, hidden pricing or automatic purchase; accessible multilingual/mobile comparison; audit, retention and non-AI fallback. | Approved; guest identity/linking, list limits, sharing lifecycle, comparison attributes, retention, alert calculations/channels/frequency, AI ranking, metrics and permissions remain to be specified and tested; local privacy/consumer rules require review | | Option 4 plus all nine owner additions — technical/content SEO and crawl/index monitoring; server-rendered crawlable pages; Product/Offer schema and accurate Google Merchant Center feed where eligible (price, stock, shipping); plain-text public Nepal delivery/payment/returns/contact FAQs; deliberate robots.txt policy distinguishing search/retrieval bots from training crawlers; English/Nepali SEO with hreflang and Devanagari/romanized query support; consistent genuine business details and real reviews on external sites; AI referral/citation monitoring; same substantive public content for crawlers and users; prohibit personalisation cloaking, fake reviews, hidden text and thin mass-produced AI content; llms.txt optional/low priority; human approval for material content and URL changes. | Approved; URL/language strategy, crawler policy, Merchant Center eligibility/feed mapping, schema, public content, listing governance, referral attribution, monitoring and approvals remain to be specified and tested; provider behaviour and Nepal legal requirements require verification | | Option 4 — target WCAG 2.2 AA across customer-facing web journeys; accessible navigation, semantic structure, keyboard and screen-reader support, contrast, readable/reflowable content, accessible forms and checkout, mobile/touch support, Nepali/English/Hindi language accessibility, reduced motion and accessible media; combine automated CI checks with manual assistive-technology and journey testing; provide customer barrier reporting, severity-based remediation, regression tests and audit evidence; check AI-generated content and third-party widgets; preserve privacy and essential non-AI fallback. | Approved; conformance scope, test matrix, severity/release thresholds, feedback channels, remediation targets and legal obligations remain to be specified and tested; legal compliance requires qualified review | | Option 4 — personalise eligible homepage sections, product discovery, category presentation and recommendations using approved catalogue data and permitted preferences; adapt language, currency and regional information under approved rules; support guest visitors; provide clear customer controls to change or disable personalisation; enforce privacy, consent, minimisation, retention and access safeguards; prohibit sensitive-trait profiling, discrimination, deceptive manipulation and individualised hidden pricing; keep prices, offers, availability and sponsored placements transparent; measure customer and business outcomes; retain a standard non-personalised fallback and audit/version history. | Approved; signals, guest/session rules, consent and preference controls, locale/currency precedence, ranking, experiments, metrics, retention, provider choices and approval thresholds remain to be specified and tested; Nepal legal/privacy validation required | | Option 4 — permission-controlled customer segmentation and engagement/dissatisfaction signals; relevant win-back and loyalty recommendations; automated journeys only within approved audience/channel/frequency/duration/budget rules; consent, opt-out, quiet-hours and preference enforcement; separate transactional and promotional messages; suppression, cooldown and duplicate-send controls; non-manipulative and non-discriminatory targeting; transparent offer terms and server-side redemption validation; measure retention, incremental conversion, lifetime value, complaints, returns and contribution; owner approval for material campaigns/discounts/budgets; audit and manual fallback. | Approved; segments, consent evidence, channel sync, frequency/suppression rules, offer economics, experiments, retention, metrics and approval thresholds remain to be specified and tested |
| DB-211 | Gift cards and store credit | Option 4 — complete digital gift-card and store-credit management with secure codes, partial redemption, separate liability ledgers, customer-visible balances, human approval, audit and Nepal legal/tax/accounting verification before launch. | Approved by user |
| DB-212 | Subscriptions and recurring purchases | Option 4 — complete subscription management with customer controls, transparent renewal terms, stock/payment checks, idempotent renewal processing, human-approved rules and Nepal legal/provider validation before recurring billing. | Approved by user |
| DB-213 | Customer referrals | Option 4 — intelligent referral links/codes, transparent configurable rewards, lifecycle tracking, abuse controls, customer history, AI campaign recommendations, owner approval and Nepal legal/tax/privacy review. | Approved by user |
| DB-214 | Customer feedback and surveys | Option 4 — complete feedback and survey workflows, AI-assisted categorisation/trend detection, staff investigation and resolution, consent-aware follow-up, privacy and anti-manipulation safeguards. | Approved by user |
| DB-215 | Customer community and user-generated content | Option 4 — product Q&A, customer photos/experiences, verified-purchase labels, helpful votes, AI-assisted moderation, human review/appeals, privacy and copyright safeguards. | Approved by user |
| DB-216 | Customer live chat and real-time assistance | Option 4 — 24/7 multilingual AI assistance, real-time authorised information, transparent AI identity, human handover, verified access to private data, escalation, privacy and approval safeguards. | Approved by user |
| DB-217 | Household and shared shopping | Option 4 — optional household groups, secure invitations, shared lists, configurable permissions, separate personal/shared data, individual financial ownership, access revocation and privacy safeguards. | Approved by user |
| DB-218 | Customer location-based services | Option 4 — map pins and manual addresses, serviceability/delivery calculations, location-aware availability, provider integration, optional purpose-bound GPS, no background tracking and location privacy controls. | Approved by user |
| DB-219 | Customer order history and shopping insights | Option 4 — secure order/payment/delivery/return/refund history, invoices, spending summaries, reorder suggestions, purchase-based reminders, privacy controls and non-manipulative AI insights. | Approved by user |
| DB-220 | Customer notifications and communication preferences | Option 4 — multilingual, customer-controlled multi-channel communication with consent/opt-out history, delivery tracking, deduplication, grouping, frequency controls, quiet hours and safeguards against notification fatigue; use the customer's preferred language. | Approved by user |
| DB-221 | Smart customer notification frequency and fatigue management | Option 4 — customer-selectable channels and immediate/daily/weekly frequency where suitable; group routine updates, deduplicate events, avoid unnecessary messages, respect quiet hours, preserve essential order/security notices, honour promotional opt-outs and allow preference changes at any time. | Approved by user |
| DB-222 | Intelligent abandoned-cart recovery | Option 4 — consent- and preference-aware, limited reminders; deduplication and quiet hours; stop after purchase, cart clearance or opt-out; verify current price/stock before messaging; disclose that carts are not reserved; incentives require owner-approved rules; protect guest identity and measure incremental outcomes and customer harm. | Approved by user |
| DB-223 | Intelligent out-of-stock and product availability management | Option 4 — accurate variant-level availability; back-in-stock alerts with consent/preferences and no reservation promise; owner-approved, quantity-capped preorders backed by validated supply/risk limits; evidence-based restock estimates; suitable available alternatives; atomic stock reservations and oversell prevention; AI advisory only for commitments and promises. | Approved by user |
| DB-224 | Intelligent product pricing and price-change governance | Option 4 — evidence-based landed-cost calculations and margin/markup analysis; monitor approved supplier/FX/market inputs; AI recommends with assumptions and uncertainty; owner/authorised human approves published changes; retain price history; revalidate checkout and require customer acceptance of changes; confirmed order prices remain immutable. | Approved by user |
| DB-225 | Intelligent discounts and promotion management | Option 4 — coupons, first-order, seasonal/festival, bundle and eligible loyalty/referral offers; AI recommends using verified sales, stock, demand and margin evidence; human approval for campaigns/material rules; server-side eligibility, caps, expiry and stacking controls; immutable order promotion snapshots; fraud controls and outcome reporting. | Approved by user |
| DB-226 | Intelligent product reviews and ratings management | Option 4 — verified-purchase ratings, written reviews and optional photos; structured product feedback; AI-assisted spam/abuse detection and balanced summaries; human review/appeal for disputed or high-impact moderation; no suppression of legitimate criticism; transparent incentives, privacy controls and auditable history. | Approved by user |
| DB-227 | Intelligent product questions and answers (Q&A) | Option 4 — product-page Q&A with AI answers grounded in approved, current product/policy sources; public/private handling and privacy protection; uncertainty disclosure and staff escalation; human review for sensitive/high-impact topics; customer feedback/reporting; versioned, auditable answer history and prompt-injection safeguards. | Approved by user |
| DB-228 | Intelligent product comparison | Option 4 — side-by-side comparison of relevant category-specific attributes, prices, warranty and availability; consistent units and explicit missing/unverified data; AI explains trade-offs and recommends from customer needs using approved evidence; no manipulated rankings or hidden bias; mobile-accessible and privacy-conscious. | Approved by user |
| DB-229 | Intelligent customer wishlists and saved products | Option 4 — guest and registered wishlists with multiple named lists; optional revocable sharing; opt-in price-drop/back-in-stock alerts respecting consent and frequency controls; AI suggestions from permitted preferences; transparent unavailable/discontinued status; privacy controls; no automatic purchases or false urgency. | Approved by user |
| DB-230 | Intelligent gift-order management | Option 4 — optional gift wrapping and disclosed charges, personalised messages, price-free gift receipts while preserving required purchaser/business records, separate recipient delivery details, scheduled delivery only where confirmed, strict purchaser/recipient privacy, and integration with the existing DB-211 gift-card/store-credit design; standard order, payment, inventory, return and audit controls apply. | Approved by user |
## 10. Approval gate

At the end of Phase 3, the Business Owner reviews and approves the database/backend specification. Approval is required before creating or modifying a Supabase project, applying migrations, implementing APIs, or deploying backend code.

Approval of an individual design decision in this document does not waive the final Phase 3 approval gate or separately required approvals for infrastructure, production changes, external services or spending.
