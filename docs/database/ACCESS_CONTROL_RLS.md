> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# Current PR #132 merge-status clarification — 24 December 2026

PR #132 **merged on 23 December 2026** (merge commit `4a9241ce5eff5f0a421beb5e02bcf6687e21f3d4`). Earlier dated sentences in this document stating that PR #132 remains open/unmerged, must not be merged, or is pending merge authorisation are preserved as historical checkpoints and are superseded for current PR status by this addendum. They must not be read as a current instruction to keep PR #132 open.

This clarification does not close F-12, F-20 or any LTI; it does not convert owner review into independent qualified security assurance; it does not authorise implementation, migrations, integrations, test execution or launch. The Business Owner's reported review of security/access-control found no correction to request, but the separately required independent qualified review remains open where specified.

---

# NollyJolly — Identity, Permissions and Row-Level Security

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; implementation security tests and current Supabase verification remain future gates  
**Scope:** Logical authorization model; documentation only

> No roles, grants, policies, functions or Supabase settings have been created or changed.

## 1. Security model

Authorization is deny-by-default and enforced at two independent layers:
1. Next.js server-side authorization validates identity, permission, resource, scope, workflow state and approval requirements for every operation.
2. PostgreSQL/Supabase grants and Row Level Security constrain database access, including direct Data API access.

The user interface is never an authorization boundary. Hiding a button does not protect its API or data.

## 2. Actor categories

| Actor | Identity | Allowed baseline |
|---|---|---|
| Anonymous visitor | No authenticated user | Read published public catalogue only; submit limited public forms through rate-limited server routes |
| Customer | Supabase Auth user mapped to profiles | Own profile, addresses, cart, consent/preferences, orders, returns and support records as permitted |
| Guest buyer | Short-lived server-issued guest capability | Access only the specific guest checkout/order workflow using a high-entropy, hashed, expiring token; no direct table access |
| Staff | Individual Auth user with staff_members record | Only granted module/action permissions and assigned record/location scope |
| Manager | Individual staff identity with manager role permissions | Delegated operational scope; no automatic finance/security/owner privileges |
| Business owner | Individual strongly authenticated identity | Highest business authority; sensitive actions still require step-up authentication, approval separation where specified and audit |
| Background worker | Separate service identity/credential | One named job purpose, minimum data/action scope, bounded runtime and audit |
| External provider | Provider identity verified by signature/credential | Only its specific webhook or API integration; never a general application user |
| AI agent | Separate named agent identity | Read-only curated data by default; narrowly scoped approved actions; no self-granted permissions or self-approval |

**Initial two-person role mapping:** The only internal core-team roles are the Business Owner and Developer / Technical Lead. Permission names and policy classes such as FIN, SEC, STAFF, procurement, support, marketing and operations describe restricted functional access scopes; they do not imply that separate employees or operators exist at launch. The Business Owner holds business, finance, procurement, support and commercial approval authority. The Developer / Technical Lead receives only approved technical/platform permissions and may prepare evidence or maintain exception records, but cannot approve their own privileged access, business refunds, supplier payments, financial reconciliations or legal/commercial decisions. Any future staff access requires explicit appointment, named identity, scoped delegation, expiry/review and audit under the Responsibility Matrix.

**D-023 (25 December 2026):** the developer's login has Business Owner approval authority in the dashboard. Statements below that the developer cannot approve refunds, reconciliations or similar actions are superseded to that extent. Own-request limits follow [Phase 9 section 7](../admin/PHASE_9_ADMIN_DASHBOARD_SPEC.md).

## 3. Permission model

Permissions use the form module.resource.action, for example:
- catalog.product.view
- catalog.product.create
- catalog.product.edit
- catalog.product.publish
- catalog.category.view
- catalog.category.manage
- inventory.stock.view
- inventory.stock.adjust.request
- inventory.stock.adjust.approve
- orders.order.view
- orders.order.cancel
- orders.refund.request
- orders.refund.approve
- finance.payment.view
- finance.payment.reconcile
- finance.supplier_payment.approve
- customers.case.view
- customers.case.assign
- staff.permission.manage
- security.audit.view
- data.export.request
- data.export.approve
- system.configuration.manage

- public.catalog.read
- identity.phone.challenge
- identity.phone.verify
- identity.account.link
- customer.profile.read
- customer.profile.update
- customer.session.read
- customer.session.revoke
- cart.read
- cart.mutate
- checkout.quote
- checkout.order.place
- guest.order_access.challenge
- guest.order_access.verify
- guest.order_access.read
- customer.order.read
- customer.order.change.request
- customer.return.read
- customer.return.request
- customer.support.create
- customer.product_question.create
- customer.payment.initiate
- customer.payment_status.read
- integration.payment_webhook.receive
- orders.refund.execute

- orders.order.process
- procurement.po.view
- procurement.po.create
- procurement.po.approve
- returns.case.view
- returns.case.review
- finance.reconciliation.view
- finance.reconciliation.resolve
- staff.permission.view

These are examples of a permission vocabulary, not a final role grant. The final permission catalogue must be reviewed against the actual admin workflows.

Roles are bundles of permissions. A role assignment also has scope:
- own;
- assigned records/cases;
- assigned warehouse/location;
- assigned team;
- business-wide.

A broad scope is not implied by a job title. Temporary grants require reason, approver, start/end time and automatic expiry. Explicit deny overrides must take precedence over role grants. Owner/admin system permissions are protected from ordinary role editing.

## 4. Approval and separation of duties

**D-023 (25 December 2026, confirmed):** the developer's login also holds Business Owner approval authority. This overrides statements below that the developer cannot approve.

The following actions require a recorded approval workflow:
- Refund approval above the approved low-risk automated threshold, and any exception/dispute.
- Supplier payment, payout destination or bank-detail change.
- Material purchase-order commitment.
- Published product price/promotion rule changes.
- Material stock adjustments and write-offs where owner approval is required.
- Privileged role or security configuration changes.
- Bulk export of confidential/restricted customer or financial data.
- Destructive restore, retention override or legal-hold release.
- AI-generated action with material financial/legal/customer impact.

The requester cannot approve their own action where separation of duties is required. The approval record captures requester, approver, reason, immutable request snapshot, decision, time, step-up authentication result and outcome.

At launch, the Business Owner is the human approver for reserved business and financial actions; the Developer / Technical Lead may prepare evidence and execute only the approved technical workflow. The API contract must name this authority rather than infer it from a generic staff or manager permission. Where a requester/approver split cannot be maintained within the two-person team, use the documented compensating-review procedure or hold the action; do not silently waive separation.

Exact monetary/quantity thresholds, final role bundles, per-endpoint grants, eligible approver roles, cooling-off periods and notification rules remain owner decisions and must not be invented by engineers. F-12 remains open until these items and the owner/admin interface are explicitly approved.

## 5. RLS policy matrix

| Data group | anon | authenticated customer | staff | owner | service/worker |
|---|---|---|---|---|---|
| Published categories/products/translations/public media | SELECT published only | SELECT published only | permission-scoped read/write via server | full business access via server | job-specific |
| Draft/unpublished catalogue and supplier cost | DENY | DENY | explicit catalogue/cost permission | owner | narrowly scoped |
| Own profile | DENY except approved public fields | SELECT/UPDATE own allowed fields | own profile only | owner administration through audited server workflow | no general access |
| Customer addresses/consent/preferences | DENY | own records only | assigned support/order permissions, masked where possible | authorised access, audited | specific job only |
| Carts/cart items | DENY direct | own records only | no general access | support access through audited server workflow | checkout cleanup only |
| Orders/order items/events | DENY direct | own orders only; no privileged fields | permission + assignment/location scope | full access, audited | workflow-specific |
| Payment attempts/events/refunds/COD | DENY | limited own payment/order status; no provider secrets | Business Owner finance permission, masked by default | Business Owner-authorised finance access | payment/reconciliation only |
| Inventory balances/movements | DENY | availability only through public catalogue projection | warehouse scope + permission | full access, audited | reservation/reconciliation jobs |
| Suppliers/POs/landed costs | DENY | DENY | Business Owner with scoped procurement/finance permissions | full access, audited | specific procurement integration |
| Returns/warranty/complaints | DENY | own cases | assigned case permission | full access, audited | notification/triage only |
| Webhook inbox, outbox, jobs, provider credentials | DENY | DENY | DENY direct | restricted operational view through server | exact worker scope |
| Audit/security events | DENY | DENY | security permission, narrowly filtered | authorised owner/security view | append-only writer only |
| Staff/roles/permissions/approvals | DENY | DENY | own access information only; no self-grant | owner/delegated access admin | no general access |
| Reporting/exports | DENY | own permitted summaries | permission and scope | owner-authorised | curated aggregate jobs |
| Guest access tokens and order-change requests | DENY | no direct token-table access; own request results only through server | assigned order/support permission | authorised access, audited | token issuance/expiry jobs only |
| Invoices/order documents | DENY | own order documents through server-authorised access | Business Owner finance/order permission and scope | authorised access, audited | document-generation job only |
| Notification preferences | DENY | own preferences only | assigned support permission, masked | authorised access, audited | delivery job reads only required preference |
| Notification outbox/attempts | DENY | DENY direct | DENY direct | restricted operational view | notification worker only |

This matrix is the intended policy outcome. Every table must be mapped to a concrete SELECT/INSERT/UPDATE/DELETE policy or have direct client access revoked and be accessed only through a documented server route. No table may be left with accidental default access.

## 6. Supabase-specific implementation rules

- Enable RLS on every table in any exposed schema.
- Grant anon/authenticated only the table and operation privileges required; RLS does not replace GRANT/REVOKE.
- Use policy target clauses such as TO authenticated; do not use deprecated auth.role() checks.
- Every customer-owned policy includes an ownership predicate based on auth.uid(), not merely an authenticated-role check.
- UPDATE requires a matching SELECT policy and both USING and WITH CHECK predicates so a customer cannot reassign ownership.
- Never use raw_user_meta_data/user_metadata as an authorization source.
- Do not expose service_role or secret keys to browsers or public NEXT_PUBLIC environment variables.
- Views exposed to clients must use security_invoker semantics where supported; otherwise keep them in an unexposed schema or revoke client access.
- Prefer SECURITY INVOKER for database functions.
- If a SECURITY DEFINER permission helper is genuinely required to avoid recursive RLS on permission tables, it must live in app_private, use a fixed safe search_path, derive identity from auth.uid() inside the function, reject null identity, use no caller-controlled dynamic SQL, have PUBLIC execute revoked, grant EXECUTE only to the required role, and receive dedicated abuse/negative tests. Never use SECURITY DEFINER as a shortcut around RLS.
- Storage policies must independently protect objects. Storage upsert requires the relevant INSERT, SELECT and UPDATE permissions.
- Service-role operations bypass RLS; keep them centralised, server-only, narrowly scoped, explicitly authorised and audited. Do not use service_role as the default query path for customer requests.

### 6.1 Request identity and database access path

The normal authenticated application path must preserve the user's verified identity when accessing Supabase:
- Next.js server code validates the session and performs current permission checks.
- Where a database operation is performed on behalf of a customer or staff member, use a user-scoped Supabase client carrying that user's verified JWT so RLS can enforce the same identity.
- Do not replace the user-scoped client with a service-role client merely to make a policy error disappear.
- Direct client Data API access is enabled only for the explicitly listed public/customer operations. For all other tables, revoke direct client privileges and route access through documented server operations.
- If a server operation legitimately needs a privileged service-role action (for example, a narrow Auth administration or storage administration task), isolate it in a dedicated server module, verify the human's permission and approval first, minimise the affected records, and write an audit event. The service-role key is never passed to the browser.

For staff RLS, the proposed design is: the user-scoped JWT identifies the staff member; a private permission lookup validates the current role assignment and resource scope; the server independently validates the requested business action. The exact private helper implementation and grants remain open for security review. Any SECURITY DEFINER helper follows the restrictions above.

## 7. Server authorization contract

Every server operation must:
1. Resolve the current identity from a verified session/token.
2. Load current permission and scope data from trusted server/database records.
3. Verify ownership or assignment of the target record.
4. Check current workflow state and business rule.
5. Require step-up authentication and approval where applicable.
6. Execute within a transaction or controlled workflow.
7. write an audit event for sensitive actions and return only the minimum response data.

For staff permissions, use current server-side permission state rather than trusting stale JWT claims alone. Session revocation and staff offboarding must take effect promptly.

## 8. Guest capability security

Guest order access uses a cryptographically random, high-entropy token delivered through the verified contact channel. Store only a secure hash of the token, bind it to one order and a narrow set of actions, expire it, rate-limit attempts and support revocation. Do not expose sequential order IDs or accept an order number alone as proof of identity.

## 9. Required authorization tests

Test anonymous access, customer A versus customer B, guest token scope/expiry, each staff role, each scope, owner, revoked staff, expired temporary grant, explicit deny, direct API calls, direct Data API calls, storage object paths, exports, background jobs, webhooks and AI identities.

Negative tests are mandatory: prove unauthorised actions fail, not merely that authorised actions succeed.

## 10. Open decisions

- Final permission catalogue and role templates.
- Exact staff/location scope assignments.
- Refund and purchasing approval thresholds.
- Step-up authentication support and recovery process in the selected Supabase plan.
- Whether a private permission helper can be avoided or needs a narrowly scoped SECURITY DEFINER function.
- Exact table-by-table grants and RLS expressions before migrations.


## Appendix A. Table-by-table policy assignment

This is the required policy assignment for every table in the launch data dictionary. The policy class describes the intended RLS/grant outcome; it is not a claim that a policy has been implemented. Before migration approval, engineers must turn each row into explicit GRANT/REVOKE and SELECT/INSERT/UPDATE/DELETE policies, or explicitly revoke direct client access and expose only the authorised server endpoint.

Policy classes:
- **PUB:** anonymous/authenticated SELECT only for approved public/published rows; no direct client writes.
- **OWN:** authenticated user may access only their own row(s); writes are limited to explicitly allowed fields/operations.
- **OWN-SRV:** customer may read/request an operation through a server route; no direct table mutation from the browser.
- **STAFF:** staff user-scoped JWT plus current permission and resource/location scope; owner access through audited server operations.
- **FIN/SEC:** restricted finance/security permissions; no broad staff access.
- **WORKER:** no direct anon/customer access; exact server/worker identity and job scope only.
- **PRIVATE:** non-exposed schema, no direct Data API access; specific server operation only.

| Table | Policy class | Direct client grants | Authorised access path / operation scope |
|---|---|---|
| profiles | OWN | SELECT; column-limited UPDATE only where specified | RLS own-row predicate; updates limited to approved profile fields; no role/identity changes; Own profile read; update only whitelisted display/preference fields; verified email/phone changes use Auth verification workflow |
| customer_profiles | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Own safe summary; consent/state changes through validated server operations |
| staff_members | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Own minimal employment/access summary; HR/owner access requires explicit permission |
| roles | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Owner/delegated access administrator only; no self-role management |
| permissions | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Read permission catalogue only through authorised admin interface; no direct grants |
| role_permissions | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Owner/delegated permission administrator; immutable/audited changes |
| user_role_assignments | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Owner/delegated permission administrator; users cannot grant/revoke themselves |
| categories | PUB | Column-limited SELECT on approved public fields only | Anon/authenticated SELECT only on whitelisted public columns with published-row RLS; no writes; Active/published category rows only |
| category_translations | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Translations for active/published categories only |
| products | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Published products only; drafts/unpublished products hidden |
| product_translations | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Approved translations attached to published products only |
| product_categories | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Links only for published products and active categories |
| product_variants | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Active variants of published products; no internal supplier or stock-cost fields |
| variant_prices | PUB | SELECT on approved public projection only | Anon/authenticated SELECT on published safe view; base-table writes denied; Current approved effective customer-facing price only; future/private prices hidden |
| price_history | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Owner/authorised pricing or finance users only |
| customer_addresses | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Own address list; create/edit/delete through server validation and address ownership checks |
| carts | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Own cart or valid guest capability; no cross-customer access |
| cart_items | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Access only through owning cart; quantity writes via server |
| checkout_sessions | PRIVATE | REVOKE anon/authenticated table privileges | Unexposed schema; specific server operation only; Checkout server only; contains transient guest/contact/delivery state |
| warehouses | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Inventory staff and owner only; no public warehouse detail |
| inventory_balances | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Base table is not directly customer-readable; public availability is served only through a safe endpoint or restricted projection without exact quantities; staff sees exact quantity within warehouse scope |
| inventory_movements | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Inventory staff/owner with warehouse scope; append-only; no customer access |
| stock_reservations | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Checkout/reservation service and expiry worker only |
| stock_reservation_items | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Checkout/reservation service and expiry worker only |
| stock_reservation_events | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Append-only server/worker events; restricted operational read |
| orders | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer reads own order via server-safe projection; guest requires capability; all writes through workflow service |
| order_items | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer reads own item snapshots through order endpoint; immutable after placement |
| order_events | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees safe customer-facing events only; internal/security events filtered by server |
| payment_attempts | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer receives limited own payment status; provider references and sensitive metadata restricted; finance access scoped |
| payment_events | FIN/WORKER | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Verified provider event evidence; customer has no direct table access |
| refunds | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own request/status through API; request/approval/execution controlled by workflow and finance permissions |
| shipments | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own safe shipment status; dispatch staff sees assigned shipment data |
| shipment_items | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own order quantities through API; staff sees fulfilment scope |
| tracking_events | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees mapped/sanitised tracking events for own shipment; internal payload remains private |
| suppliers | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Business Owner; future procurement/finance staff only after explicit appointment and scoped permission |
| purchase_orders | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Procurement users may draft/track; approval and commitment permissions separate |
| purchase_order_items | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Procurement users within supplier/PO scope; cost fields restricted to approved roles |
| webhook_inbox | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Integration worker only; no customer/staff direct access |
| outbox_events | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Worker claims/updates delivery state through restricted operation; no client access |
| background_jobs | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Worker-only claim/update; operational staff see safe status through server dashboard |
| audit_events | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Append-only writer; restricted owner/security read; no application update/delete |
| product_attribute_definitions | PUB/STAFF | SELECT on approved public projection only | Column-limited public SELECT with published-row RLS or a safe server projection; staff changes through permission-checked server route; Public definitions only for active published categories; editing by catalogue permission |
| product_attribute_values | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public values only for published products; staff edit permission |
| variant_attribute_values | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public values only for active variants of published products; staff edit permission |
| product_attribute_translations | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Only rows of active definitions |
| product_attribute_options | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Only rows of active definitions |
| product_attribute_option_translations | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Only rows of active definitions |
| product_media | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public read only after moderation/publication; upload and moderation by authorised staff |
| size_chart_templates | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public read only when referenced by published products; owner/catalogue management |
| size_chart_versions | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Published immutable versions public when referenced; draft/review versions staff only |
| size_chart_measurements | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public read through published chart; staff manage drafts |
| size_chart_values | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public read through published chart; staff manage drafts |
| product_size_chart_assignments | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public sees applicable published chart; catalogue staff manage assignments |
| promotion_campaigns | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public sees active, customer-eligible campaign details only; owner/marketing permission manages |
| coupons | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Redemption only through checkout server; raw coupon secrets never exposed from table |
| coupon_redemptions | WORKER/FIN | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Checkout service and Business Owner audit only; customers see applied discount on their own order |
| order_promotions | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own applied discount snapshot via order API; Business Owner can audit |
| supplier_contacts | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Procurement roles only; contact details masked where not needed |
| supplier_documents | STAFF/FIN | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Business Owner with scoped procurement/compliance permission; private storage object |
| supplier_products | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Procurement users; supplier cost and lead-time data not public |
| goods_receipts | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Inventory/procurement staff at assigned warehouse; owner oversight |
| goods_receipt_items | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Inventory/procurement staff; adjustments and damage records audited |
| landed_cost_batches | FIN | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Business Owner with scoped procurement permission; owner approval for posting |
| landed_cost_expenses | FIN | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Business Owner with scoped finance/procurement permissions; no separate finance/procurement staff role is assumed at launch; evidence objects private |
| landed_cost_allocations | FIN | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Business Owner with scoped finance/procurement permissions; append/correct through controlled workflow |
| courier_providers | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Business Owner; future operations staff only after explicit appointment and scoped permission; provider configuration restricted |
| delivery_zones | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public serviceability only through safe endpoint; operations manages versioned coverage |
| return_requests | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer/guest creates and reads own case via API; Business Owner; future support/returns staff only after explicit appointment and scoped permission |
| return_items | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own request lines; staff review/inspection scope |
| return_inspections | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Assigned returns/warehouse staff and owner; private evidence |
| cod_remittances | FIN | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Business Owner only; courier evidence and reconciliation |
| customer_consent_events | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer may view consent history; writes append-only through consent service; privacy/owner audit |
| notification_preferences | OWN-SRV | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer reads/updates own allowed preferences via server; transactional/security rules protected |
| notification_outbox | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Notification worker only; staff sees safe delivery status through server |
| notification_attempts | WORKER/STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Worker writes; support/operations sees safe status only |
| brands | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public read for approved brand records; catalogue staff manage |
| guest_order_access_tokens | PRIVATE | REVOKE anon/authenticated table privileges | Unexposed schema; specific server operation only; Server-only token hash; no direct customer/staff Data API access |
| order_change_requests | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer/guest submits and reads own request via API; staff reviews assigned orders |
| order_documents | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer gets own document through authorised short-lived download; finance controls issuance/voiding |
| delivery_rate_rules | PUB/STAFF | REVOKE anon/authenticated table privileges | Server endpoint returns calculated fee/serviceability only; staff changes through permission-checked server route; no direct base-table public SELECT |
| preorder_rules | PUB/STAFF | SELECT on approved public projection only | Public safe view for published fields; staff changes through permission-checked server route; Public sees only approved active terms/availability; procurement/owner controls activation and caps |
| preorder_allocations | WORKER/STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Checkout/fulfilment service and authorised procurement staff; transactional cap enforcement |
| user_permission_overrides | FIN/SEC | REVOKE anon/authenticated table privileges | Restricted finance/security server operation; least privilege, step-up/approval where required, immutable audit; Owner/delegated access administrator only; temporary grants expire and are audited |
| approval_requests | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Requester sees own requests; assigned approver sees assigned requests; owner has authorised oversight |
| approval_decisions | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Requester/approver see permitted decision history; append-only and separation-of-duty enforced |
| stock_counts | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Assigned inventory staff may count; approval and adjustment permissions separate |
| stock_count_items | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Assigned inventory staff; variance approval and ledger posting controlled |
| stock_transfers | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Source/destination warehouse staff by scope; approval before dispatch |
| stock_transfer_items | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and record/warehouse scope; audited writes; Same scope as parent transfer; quantities reconciled |
| promotion_targets | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission; audited writes; owner approval before activation |
| pricing_rules | FIN | REVOKE anon/authenticated table privileges | Restricted finance server operation; owner approval, immutable audit |
| stock_thresholds | STAFF | REVOKE anon/authenticated table privileges | Staff server route with current permission and warehouse scope; audited writes |
| refund_items | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own refund allocation through API; finance controls calculation/approval |
| service_principals | PRIVATE | REVOKE anon/authenticated table privileges | Unexposed registry; owner/security provisioning only; event validation lookup through restricted server operation |
| integration_accounts | PRIVATE | REVOKE anon/authenticated table privileges | Unexposed schema; specific server operation only; Owner/security/integration administration only; credentials remain in external secret storage |
| idempotency_records | WORKER | REVOKE anon/authenticated table privileges | Dedicated server/worker principal and named job scope only; idempotent and audited; Server/worker only; no direct client access |
| complaint_cases | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer/guest creates and reads own case; Business Owner; future support staff only after explicit appointment and scoped permission |
| warranty_cases | OWN-SRV/STAFF | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Customer sees own case; assigned after-sales staff and owner manage |
| data_subject_requests | OWN-SRV/FIN | REVOKE anon/authenticated table privileges | User-scoped server route and trusted database path; own-resource checks; no browser direct table access; Verified requester sees own request; privacy owner/security staff process and audit |

If a table is not directly exposed, revoke anon/authenticated table privileges and expose only a documented endpoint or safe view. Do not create a permissive RLS policy merely to make a client query work.



## 11. Explicit grant and policy operation contract

The per-table appendix above is the authoritative operation assignment. Apply these global rules when translating it into PostgreSQL grants and RLS policies:

1. **No implicit access:** revoke broad default table privileges from `anon` and `authenticated`; grant only the exact public projection operations described in the table. A table's presence in the Data API schema list does not grant permission.
2. **PUB:** anonymous and authenticated users receive SELECT only on safe published projections. For mixed-sensitivity tables, grant SELECT only on an explicit whitelist of public columns (never internal columns); apply published-row RLS to the base table and optionally expose a `security_invoker` view over those same granted columns. No client INSERT/UPDATE/DELETE.
3. **OWN:** direct access is limited to explicitly listed self-service rows. Use `TO authenticated` with an ownership predicate based on `(select auth.uid())`. UPDATE requires both USING and WITH CHECK. Use column-level UPDATE grants for display name, avatar and saved language only; email/phone identity changes remain in the verified Auth workflow.
4. **OWN-SRV, STAFF, FIN/SEC, WORKER and PRIVATE:** no direct `anon` or `authenticated` table grants. The named server operation is the only supported access path. Server authorization must independently validate the caller and business rule. A service-role key must not be used as a general query shortcut.
5. **Views:** a `security_invoker` view requires the invoker to have the necessary underlying column privileges; grant only the whitelisted safe columns and retain restrictive base-table RLS. If column grants or invoker semantics cannot be guaranteed, keep the data unexposed and serve it through a server endpoint using the restricted server database role. A view must not expose internal cost, supplier, approval, risk, raw provider payload, exact stock or private contact fields.
6. **Server database role:** if route-only access needs database privileges beyond the user-scoped Data API, use a dedicated server-only database role without `BYPASSRLS`, with only required schema/table/function grants. Its identity context must be set transaction-locally from a verified server session and cannot be caller-controlled. Do not use the Supabase `service_role` as this role because it bypasses RLS. Validate the exact supported connection/claim propagation mechanism against current Supabase documentation and prove it with negative tests before implementation.
7. **Worker/provider identities:** use separate credentials/roles per named purpose. A worker cannot inherit broad owner permissions; provider webhooks can only enqueue verified inbox receipts. Human approvals always reference a real authorised profile and cannot be performed by the requester where separation is required.
8. **RLS policy operation semantics:** every granted SELECT has a restrictive row predicate; every INSERT has a WITH CHECK; every UPDATE has both USING and WITH CHECK plus a SELECT policy; DELETE is denied by default and granted only for explicitly disposable non-financial/non-audit records with a defined retention policy.
9. **Column protection:** RLS controls rows, not columns. Mixed-sensitivity records require explicit column-level grants in addition to row policies, or a server-side projection. A row-level policy alone is never evidence that internal columns are hidden.
10. **Required negative tests:** direct Data API access to every route-only table must fail; customer A cannot read/update customer B; guest capability cannot cross orders; staff cannot cross assigned scope; AI/worker cannot approve or elevate; public projections cannot expose hidden fields; revoked staff/session cannot continue privileged access.

## 12. Safe projection requirements for mixed-sensitivity records

- `products`, `product_variants`, `variant_prices`, `product_media`, `promotion_campaigns`, `preorder_rules`, `delivery_zones` and `delivery_rate_rules` expose only the approved public fields through catalogue/checkout projections.

### 12.1 Public field allow-lists

These are the maximum public column sets for direct public reads or `security_invoker` projections. Published-row RLS and current-state filtering still apply. Any field not listed is server-only/staff-only.

| Table | Publicly selectable columns | Additional rule |
|---|---|---|
| categories | id, parent_id, sort_order | Only active categories; category_key may be returned by the API as a slug only if approved as public identifier |
| category_translations | category_id, language_code, name, description, seo_title, seo_description | Only translations of active categories |
| products | id, primary_category_id, brand_id | Only published products; product_code and internal publication workflow fields are not public |
| product_translations | product_id, language_code, name, slug, short_description, description, seo_title, seo_description | Only approved translations attached to published products; content_state is not public |
| product_categories | product_id, category_id | Only links between published products and active categories |
| product_attribute_definitions | id, category_id, attribute_key, label, data_type, unit_code, is_variant_defining, is_filterable, is_required | Only active published-category definitions; validation_rules and internal admin metadata remain private |
| product_attribute_values | product_id, attribute_definition_id, value_text, value_numeric, value_boolean, value_date, value_json | Only values for published products; value_json must be schema-validated and safe for public display |
| variant_attribute_values | variant_id, attribute_definition_id, value_text, value_numeric, value_boolean, value_date, value_json | Only values for active variants of published products; value_json must be schema-validated |
| product_attribute_translations | attribute_definition_id, language_code, label, description | Only active definitions |
| product_attribute_options | id, attribute_definition_id, option_key, sort_order | Only active options of active definitions |
| product_attribute_option_translations | option_id, language_code, label | Only translations of active options |
| size_chart_templates | id, category_id, chart_name, measurement_subject | Only templates referenced by a published product's active chart |
| size_chart_versions | id, template_id, version_number, unit_code | Published immutable versions only; draft/review state is not exposed |
| size_chart_measurements | chart_version_id, measurement_key, label, sort_order | Only measurements belonging to a published immutable chart version |
| size_chart_values | chart_version_id, measurement_id, size_label, minimum_value, maximum_value, nominal_value | Only values belonging to a published immutable chart version |
| product_size_chart_assignments | product_id, chart_version_id | Only active published product-to-chart assignments; assignment/admin override metadata remains private |
| brands | id, name, slug, website_url | Only approved/verified public brand records; internal verification notes are private |
| product_variants | id, product_id, variant_label | Only active variants of published products; SKU, barcode and internal fulfilment mode are not public |
| variant_prices | variant_id, currency_code, selling_price, compare_at_price | Only current approved effective price; approval_reference, created_by and future/private rows are not public |
| product_media | id, product_id, variant_id, object_key, media_type, alt_text, sort_order | Only approved/published media; quarantine/rejected object keys never public |
| promotion_campaigns | id, campaign_key, starts_at, ends_at, discount_type, discount_value | Active customer-eligible campaigns only; never budget_cap, approval_reference, creator or performance fields |
| preorder_rules | id, variant_id, expected_availability_date, customer_terms_version | Active owner-approved rules only; no supplier_product_id, purchase_order_id, internal cap or approver fields |
| delivery_zones | id, zone_key, name | Only active serviceable zones; do not expose raw coverage_definition if it contains operational/private data |
| delivery_rate_rules | none | No direct base-table public SELECT; endpoint returns only calculated delivery fee and serviceability result |

Column-level SELECT grants must match this table exactly. If the chosen Supabase/PostgreSQL access path cannot safely express a table's allow-list and row predicate together, revoke direct access and use the documented server projection instead.

- Public promotion projection excludes budget caps, internal approval references, creator IDs and campaign performance.
- Public preorder projection excludes supplier product IDs, purchase-order IDs, internal quantity caps, procurement costs and approver identity. It exposes only owner-approved customer terms, availability estimate and customer-facing limits.
- Public delivery projection returns serviceability and calculated fee only; it never exposes internal rule configuration or approval references.
- Payment/refund projections exclude provider secrets, raw payloads, internal risk flags and staff-only reconciliation notes.
- Approval request/decision payload snapshots are visible only to the requester/assigned approver/authorised owner through a field-filtered server response; no blanket table SELECT.
- Customer order/document/support projections return only the authenticated customer's own records and approved fields; storage object access is independently authorised and short-lived.


## Independent PR #132 security/access-control review handoff — 23 December 2026

**Status: REVIEW REQUIRED — NOT PERFORMED.** This section defines the evidence required from an independent qualified reviewer. It is not a security finding, approval, certification or substitute for verification against the actual Supabase project and PostgreSQL version.

### Review scope

1. Review the complete PR #132 diff against `main`, not only this file. Confirm the review commit SHA and identify the exact files and line ranges examined.
2. Review the table-level authorization matrix for all 99 logical tables, including the six catalogue/inventory additions: `product_attribute_translations`, `product_attribute_options`, `product_attribute_option_translations`, `promotion_targets`, `pricing_rules` and `stock_thresholds`.
3. Review the public projection allow-lists and row restrictions, especially attribute definitions/options/translations and published product/variant relationships. Confirm that internal validation metadata, supplier/pricing data, inventory thresholds, promotion targeting and staff-only fields are not exposed through public projections.
4. Assess the intended deny-by-default model, anon/authenticated GRANT/REVOKE boundaries, RLS coverage, UPDATE USING/WITH CHECK requirements, ownership/scope enforcement, server-side authorization and storage-policy separation.
5. Assess privileged paths: service-role isolation, worker/provider identities, any SECURITY DEFINER helper restrictions, fixed safe search path, identity derivation, PUBLIC EXECUTE revocation, narrow grants and abuse/negative-test requirements.
6. Assess staff role/permission administration, delegation, separation of duties, emergency unpublish boundaries, audit evidence and the unresolved F-12 requirements. Do not mark F-12 closed based only on this review of the logical policy.
7. Confirm that the approved six-table additions are represented consistently in the schema catalogue, typed dictionary and RLS assignment matrix. This document review has verified table-name parity only; it is not field-level or runtime security verification.
8. Review the 31 line-level deletions/replacements against their replacements and the approved preservation decision. Confirm no file deletion or unexplained loss of historical evidence.

### Required reviewer output

The independent reviewer must provide a dated, attributable written report containing:

- reviewer identity, qualifications, independence and review scope;
- exact PR head SHA, base SHA and documents/lines reviewed;
- each finding with severity, affected file/line, impact, evidence and required remediation;
- explicit distinction between logical-document review and actual deployed database/Supabase verification;
- negative-test or other verification evidence actually performed, environment/version and results; and
- a clear outcome: approve, approve with non-blocking observations, or reject pending remediation.

Any unresolved high/critical finding blocks merge. Any material change after review requires the reviewer to assess the changed lines and affected security assumptions again. No finding may be marked fixed without evidence.

### Review boundary and outstanding gates

The reviewer must not infer that policies, grants, RLS, functions, storage rules or negative tests have been deployed or executed. The actual database project/schema and implementation security tests remain separate verification gates. F-12 remains open until its permission bundles, grants, scopes, thresholds, delegation, audit evidence and required independent review are all evidenced and reconciled. No security review is claimed by this handoff. No security/RLS implementation, migration, grant change, policy change, integration, test execution or PR merge is authorised by this document.

## Phase 5 to 14 additions (approved, D-033)

Newer tables and columns are listed in [Design Additions](PHASE_5_14_DESIGN_ADDITIONS.md). Approved 26 December 2026.

## Launch roles and permissions (approved, D-036)

See [Launch Roles and Permissions](../admin/LAUNCH_ROLES_AND_PERMISSIONS.md). Approved 26 December 2026.
