# NollyJolly: Launch Roles, Permissions and Owner Screens

**Status:** Proposed, awaiting Business Owner approval. Documentation only. Nothing is configured.
**Date:** 26 December 2026
**Builds on:** D-023, D-024, D-031, [Phase 9](PHASE_9_ADMIN_DASHBOARD_SPEC.md), [Access Control and RLS](../database/ACCESS_CONTROL_RLS.md), [API Contracts](../api/API_CONTRACTS.md), [Design Additions](../database/PHASE_5_14_DESIGN_ADDITIONS.md).
**For:** F-12, which stays open until the grants are built and tested and the owners close it.

## 1. Roles at launch

| Role | Person | Login |
|---|---|---|
| Business Owner | Punam | Own |
| Developer / Technical Lead | The developer | Own |

There are no staff, manager or other roles. A new person gets no access until a role is approved for them. Logins are never shared.

## 2. Permissions

Both owners hold every permission below (D-023), except as sections 3 and 4 say. A key not listed is denied.

| Screen | Either owner alone | Needs the other owner |
|---|---|---|
| Today, orders | `orders.order.view`, `orders.order.process`, `orders.order.cancel` | none |
| Payments | `finance.payment.view`, `finance.payment.reconcile`, `finance.payment.confirm`, `finance.reconciliation.view`, `finance.reconciliation.resolve`, `finance.method.manage` | none |
| Returns and refunds | `returns.case.view`, `returns.case.review`, `orders.refund.request` | `orders.refund.approve`, `orders.refund.execute` |
| Products | `catalog.product.view`, `catalog.product.create`, `catalog.product.edit`, `catalog.product.publish`, `catalog.product.unpublish`, `catalog.product.archive`, `catalog.category.view`, `catalog.category.manage`, `catalog.size_chart.view`, `catalog.size_chart.manage`, `catalog.size_chart.publish`, `catalog.attribute.view`, `catalog.attribute.manage`, `catalog.attribute.approve`, `catalog.featured.manage` | none |
| Prices and offers | `pricing.price.propose`, `pricing.price.approve`, `pricing.promotion.view`, `pricing.promotion.manage`, `pricing.promotion.approve` | none |
| Stock | `inventory.stock.view`, `inventory.stock.adjust.request`, `inventory.stock.adjust.approve`, `inventory.threshold.manage` | none |
| Purchasing | `procurement.po.view`, `procurement.po.create`, `procurement.po.approve`, `procurement.receipt.view`, `procurement.receipt.record`, `procurement.receipt.post` | `finance.supplier_payment.approve` |
| Reviews and questions | `moderation.content.view`, `moderation.content.decide` | none |
| Customers and support | `customers.case.view`, `customers.case.assign`, `support.case.view`, `support.case.manage`, `support.notification.view`, `privacy.request.view`, `privacy.request.manage` | none |
| Reports and exports | `reports.summary.view`, `reports.cost.manage`, `finance.export.create`, `data.export.request` | `data.export.approve` |
| Access and history | `staff.permission.view`, `staff.account.disable`, `security.audit.view` | `staff.permission.manage`, `staff.account.restore` |

`system.configuration.manage` (technical settings) is held by the developer only.

Customer, guest, visitor and payment-provider permissions are not roles. The server grants them for the person's own records, as the API contracts say.

## 3. Actions needing the other owner

One owner prepares, the other approves. Nobody approves their own.

| Action | Basis |
|---|---|
| Refunds | Phase 9 |
| Changing business bank details or the payment QR | Phase 9 |
| Giving or changing access, and restoring a disabled login (in person with ID) | Phase 9, D-024, D-031 |
| Supplier payments | Proposed here |
| Bulk export of customer data | Proposed here |

- For a refund, the owner who prepared it cannot approve it. The approval covers running it; the system may then send it.
- If the other owner is unavailable, the action waits. Refunds must still start within 3 bank working days (D-022), so both check the Today screen.
- Disabling the other owner's login needs one owner only and works at once (D-024).
- The monthly accountant file holds no customer contacts and needs one owner.

## 4. Business Owner only (D-024)

Restarting sales after an incident, releasing to production, legal decisions and accepting a risk. The developer prepares the evidence and carries out the technical steps.

## 5. Authenticator code asked again

Payments confirmation, reconciliation and method switches; refunds; supplier payments; price and offer approval; access and bank-detail changes; exports.

## 6. Owner screens

The screens in Phase 9 section 3, plus:

| Addition | Where |
|---|---|
| Featured products | Products |
| Payment method switches, bank-transfer proofs | Payments |
| Complaint deadlines, failed messages, data requests | Customers and support |
| Business at a glance, running costs, ad spend, accountant file | Reports |
| Disable or restore a login | Access and history |
| Technical settings | Settings (developer only) |

The server checks every permission. Hiding a button is not a control.

## 7. Planned checks (not run)

1. Each owner can do each "alone" action and cannot approve their own "other owner" action.
2. A key not listed is refused.
3. Business Owner only actions are refused for the developer.
4. A disabled login loses access at once.

## 8. Not covered

Staff roles and delegation, to be designed when someone is hired. No money thresholds: the rules above apply at every amount. Independent security review is still required.
