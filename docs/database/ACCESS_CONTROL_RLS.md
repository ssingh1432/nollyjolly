# NollyJolly — Identity, Permissions and Row-Level Security

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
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

## 3. Permission model

Permissions use the form module.resource.action, for example:
- catalog.product.view
- catalog.product.create
- catalog.product.edit
- catalog.product.publish
- inventory.stock.view
- inventory.stock.adjust.request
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

These are examples of a permission vocabulary, not a final role grant. The final permission catalogue must be reviewed against the actual admin workflows.

Roles are bundles of permissions. A role assignment also has scope:
- own;
- assigned records/cases;
- assigned warehouse/location;
- assigned team;
- business-wide.

A broad scope is not implied by a job title. Temporary grants require reason, approver, start/end time and automatic expiry. Explicit deny overrides must take precedence over role grants. Owner/admin system permissions are protected from ordinary role editing.

## 4. Approval and separation of duties

The following actions require a recorded approval workflow:
- Refund approval above the approved low-risk automated threshold, and any exception/dispute.
- Supplier payment, payout destination or bank-detail change.
- Material purchase-order commitment.
- Published product price/promotion rule changes.
- Privileged role or security configuration changes.
- Bulk export of confidential/restricted customer or financial data.
- Destructive restore, retention override or legal-hold release.
- AI-generated action with material financial/legal/customer impact.

The requester cannot approve their own action where separation of duties is required. The approval record captures requester, approver, reason, immutable request snapshot, decision, time, step-up authentication result and outcome.

Exact monetary thresholds, eligible approver roles, cooling-off periods and notification rules remain owner decisions and must not be invented by engineers.

## 5. RLS policy matrix

| Data group | anon | authenticated customer | staff | owner | service/worker |
|---|---|---|---|---|---|
| Published categories/products/translations/public media | SELECT published only | SELECT published only | permission-scoped read/write via server | full business access via server | job-specific |
| Draft/unpublished catalogue and supplier cost | DENY | DENY | explicit catalogue/cost permission | owner | narrowly scoped |
| Own profile | DENY except approved public fields | SELECT/UPDATE own allowed fields | own profile only | owner administration through audited server workflow | no general access |
| Customer addresses/consent/preferences | DENY | own records only | assigned support/order permissions, masked where possible | authorised access, audited | specific job only |
| Carts/cart items | DENY direct | own records only | no general access | support access through audited server workflow | checkout cleanup only |
| Orders/order items/events | DENY direct | own orders only; no privileged fields | permission + assignment/location scope | full access, audited | workflow-specific |
| Payment attempts/events/refunds/COD | DENY | limited own payment/order status; no provider secrets | finance permission, masked by default | authorised finance access | payment/reconciliation only |
| Inventory balances/movements | DENY | availability only through public catalogue projection | warehouse scope + permission | full access, audited | reservation/reconciliation jobs |
| Suppliers/POs/landed costs | DENY | DENY | procurement/finance scope | full access, audited | specific procurement integration |
| Returns/warranty/complaints | DENY | own cases | assigned case permission | full access, audited | notification/triage only |
| Webhook inbox, outbox, jobs, provider credentials | DENY | DENY | DENY direct | restricted operational view through server | exact worker scope |
| Audit/security events | DENY | DENY | security permission, narrowly filtered | authorised owner/security view | append-only writer only |
| Staff/roles/permissions/approvals | DENY | DENY | own access information only; no self-grant | owner/delegated access admin | no general access |
| Reporting/exports | DENY | own permitted summaries | permission and scope | owner-authorised | curated aggregate jobs |
| Guest access tokens and order-change requests | DENY | no direct token-table access; own request results only through server | assigned order/support permission | authorised access, audited | token issuance/expiry jobs only |
| Invoices/order documents | DENY | own order documents through server-authorised access | finance/order permission and scope | authorised access, audited | document-generation job only |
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

| Table | Policy class | Intended access outcome |
|---|---|---|
| profiles | OWN | Own profile read; update only whitelisted display/preference fields; verified email/phone changes use Auth verification workflow |
| customer_profiles | OWN-SRV | Own safe summary; consent/state changes through validated server operations |
| staff_members | STAFF | Own minimal employment/access summary; HR/owner access requires explicit permission |
| roles | FIN/SEC | Owner/delegated access administrator only; no self-role management |
| permissions | STAFF | Read permission catalogue only through authorised admin interface; no direct grants |
| role_permissions | FIN/SEC | Owner/delegated permission administrator; immutable/audited changes |
| user_role_assignments | FIN/SEC | Owner/delegated permission administrator; users cannot grant/revoke themselves |
| categories | PUB | Active/published category rows only |
| category_translations | PUB | Translations for active/published categories only |
| products | PUB | Published products only; drafts/unpublished products hidden |
| product_translations | PUB | Approved translations attached to published products only |
| product_categories | PUB | Links only for published products and active categories |
| product_variants | PUB | Active variants of published products; no internal supplier or stock-cost fields |
| variant_prices | PUB | Current approved effective customer-facing price only; future/private prices hidden |
| price_history | FIN/SEC | Owner/authorised pricing or finance users only |
| customer_addresses | OWN-SRV | Own address list; create/edit/delete through server validation and address ownership checks |
| carts | OWN-SRV | Own cart or valid guest capability; no cross-customer access |
| cart_items | OWN-SRV | Access only through owning cart; quantity writes via server |
| checkout_sessions | PRIVATE | Checkout server only; contains transient guest/contact/delivery state |
| warehouses | STAFF | Inventory staff and owner only; no public warehouse detail |
| inventory_balances | STAFF | Base table is not directly customer-readable; public availability is served only through a safe endpoint or restricted projection without exact quantities; staff sees exact quantity within warehouse scope |
| inventory_movements | STAFF | Inventory staff/owner with warehouse scope; append-only; no customer access |
| stock_reservations | WORKER | Checkout/reservation service and expiry worker only |
| stock_reservation_items | WORKER | Checkout/reservation service and expiry worker only |
| stock_reservation_events | WORKER | Append-only server/worker events; restricted operational read |
| orders | OWN-SRV | Customer reads own order via server-safe projection; guest requires capability; all writes through workflow service |
| order_items | OWN-SRV | Customer reads own item snapshots through order endpoint; immutable after placement |
| order_events | OWN-SRV | Customer sees safe customer-facing events only; internal/security events filtered by server |
| payment_attempts | OWN-SRV/FIN | Customer receives limited own payment status; provider references and sensitive metadata restricted; finance access scoped |
| payment_events | FIN/WORKER | Verified provider event evidence; customer has no direct table access |
| refunds | OWN-SRV/FIN | Customer sees own request/status through API; request/approval/execution controlled by workflow and finance permissions |
| shipments | OWN-SRV/STAFF | Customer sees own safe shipment status; dispatch staff sees assigned shipment data |
| shipment_items | OWN-SRV/STAFF | Customer sees own order quantities through API; staff sees fulfilment scope |
| tracking_events | OWN-SRV/STAFF | Customer sees mapped/sanitised tracking events for own shipment; internal payload remains private |
| suppliers | STAFF | Procurement/finance staff within scope; owner access |
| purchase_orders | STAFF | Procurement users may draft/track; approval and commitment permissions separate |
| purchase_order_items | STAFF | Procurement users within supplier/PO scope; cost fields restricted to approved roles |
| webhook_inbox | WORKER | Integration worker only; no customer/staff direct access |
| outbox_events | WORKER | Worker claims/updates delivery state through restricted operation; no client access |
| background_jobs | WORKER | Worker-only claim/update; operational staff see safe status through server dashboard |
| audit_events | FIN/SEC | Append-only writer; restricted owner/security read; no application update/delete |
| product_attribute_definitions | PUB/STAFF | Public definitions only for active published categories; editing by catalogue permission |
| product_attribute_values | PUB/STAFF | Public values only for published products; staff edit permission |
| variant_attribute_values | PUB/STAFF | Public values only for active variants of published products; staff edit permission |
| product_media | PUB/STAFF | Public read only after moderation/publication; upload and moderation by authorised staff |
| size_chart_templates | PUB/STAFF | Public read only when referenced by published products; owner/catalogue management |
| size_chart_versions | PUB/STAFF | Published immutable versions public when referenced; draft/review versions staff only |
| size_chart_measurements | PUB/STAFF | Public read through published chart; staff manage drafts |
| size_chart_values | PUB/STAFF | Public read through published chart; staff manage drafts |
| product_size_chart_assignments | PUB/STAFF | Public sees applicable published chart; catalogue staff manage assignments |
| promotion_campaigns | PUB/STAFF | Public sees active, customer-eligible campaign details only; owner/marketing permission manages |
| coupons | OWN-SRV/STAFF | Redemption only through checkout server; raw coupon secrets never exposed from table |
| coupon_redemptions | WORKER/FIN | Checkout service and finance audit only; customers see applied discount on their own order |
| order_promotions | OWN-SRV/FIN | Customer sees own applied discount snapshot via order API; finance/owner can audit |
| supplier_contacts | STAFF | Procurement roles only; contact details masked where not needed |
| supplier_documents | STAFF/FIN | Procurement/compliance/finance permission; private storage object |
| supplier_products | STAFF | Procurement users; supplier cost and lead-time data not public |
| goods_receipts | STAFF | Inventory/procurement staff at assigned warehouse; owner oversight |
| goods_receipt_items | STAFF | Inventory/procurement staff; adjustments and damage records audited |
| landed_cost_batches | FIN | Finance/procurement roles; owner approval for posting |
| landed_cost_expenses | FIN | Finance/procurement roles; evidence objects private |
| landed_cost_allocations | FIN | Finance/procurement roles; append/correct through controlled workflow |
| courier_providers | STAFF | Owner/operations staff; provider configuration restricted |
| delivery_zones | PUB/STAFF | Public serviceability only through safe endpoint; operations manages versioned coverage |
| return_requests | OWN-SRV/STAFF | Customer/guest creates and reads own case via API; assigned support/returns staff review |
| return_items | OWN-SRV/STAFF | Customer sees own request lines; staff review/inspection scope |
| return_inspections | STAFF | Assigned returns/warehouse staff and owner; private evidence |
| cod_remittances | FIN | Finance/owner only; courier evidence and reconciliation |
| customer_consent_events | OWN-SRV/FIN | Customer may view consent history; writes append-only through consent service; privacy/owner audit |
| notification_preferences | OWN-SRV | Customer reads/updates own allowed preferences via server; transactional/security rules protected |
| notification_outbox | WORKER | Notification worker only; staff sees safe delivery status through server |
| notification_attempts | WORKER/STAFF | Worker writes; support/operations sees safe status only |
| brands | PUB/STAFF | Public read for approved brand records; catalogue staff manage |
| guest_order_access_tokens | PRIVATE | Server-only token hash; no direct customer/staff Data API access |
| order_change_requests | OWN-SRV/STAFF | Customer/guest submits and reads own request via API; staff reviews assigned orders |
| order_documents | OWN-SRV/FIN | Customer gets own document through authorised short-lived download; finance controls issuance/voiding |
| delivery_rate_rules | PUB/STAFF | Public receives calculated fee only; owner/operations manages approved rules |
| preorder_rules | PUB/STAFF | Public sees only approved active terms/availability; procurement/owner controls activation and caps |
| preorder_allocations | WORKER/STAFF | Checkout/fulfilment service and authorised procurement staff; transactional cap enforcement |
| user_permission_overrides | FIN/SEC | Owner/delegated access administrator only; temporary grants expire and are audited |
| approval_requests | OWN-SRV/FIN | Requester sees own requests; assigned approver sees assigned requests; owner has authorised oversight |
| approval_decisions | OWN-SRV/FIN | Requester/approver see permitted decision history; append-only and separation-of-duty enforced |
| stock_counts | STAFF | Assigned inventory staff may count; approval and adjustment permissions separate |
| stock_count_items | STAFF | Assigned inventory staff; variance approval and ledger posting controlled |
| stock_transfers | STAFF | Source/destination warehouse staff by scope; approval before dispatch |
| stock_transfer_items | STAFF | Same scope as parent transfer; quantities reconciled |
| refund_items | OWN-SRV/FIN | Customer sees own refund allocation through API; finance controls calculation/approval |
| integration_accounts | PRIVATE | Owner/security/integration administration only; credentials remain in external secret storage |
| idempotency_records | WORKER | Server/worker only; no direct client access |
| complaint_cases | OWN-SRV/STAFF | Customer/guest creates and reads own case; assigned support staff and owner access |
| warranty_cases | OWN-SRV/STAFF | Customer sees own case; assigned after-sales staff and owner manage |
| data_subject_requests | OWN-SRV/FIN | Verified requester sees own request; privacy owner/security staff process and audit |

If a table is not directly exposed, revoke anon/authenticated table privileges and expose only a documented endpoint or safe view. Do not create a permissive RLS policy merely to make a client query work.

