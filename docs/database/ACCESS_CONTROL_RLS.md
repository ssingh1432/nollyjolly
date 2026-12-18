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
