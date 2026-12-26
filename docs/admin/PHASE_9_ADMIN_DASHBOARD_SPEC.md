# NollyJolly: Phase 9 Owner and Admin Dashboard Specification

**Status:** Owner choices and defaults accepted; external items pending. Documentation only; no implementation is authorised.
**Date:** 25 December 2026
**Builds on:** API Contracts 9, Access Control and RLS 3 and 4, D-012, D-015, D-018 to D-022, Phase 4 to 8 specifications.

## 1. Owner choices, 25 December 2026

| Topic | Choice |
|---|---|
| Devices | Phone and computer equally |
| Language | English and Nepali, switchable |
| Alerts | Email and notification from the installed web app |
| Second login | The developer's login has full owner rights, the same as the Business Owner's (D-023) |

## 2. Access

- Two separate logins. Never shared.
- Either owner may disable the other's login at once; restoring it follows a documented recovery check (D-024).
- Authenticator app required; signed out after 12 hours or 30 minutes idle (D-015).
- Every action records who did it, when, and the value before and after.
- The server checks permission on every action; hiding a button is not a control.
- Existing document titles (Business Owner, Developer / Technical Lead) are unchanged.
- No login shows card numbers, CVV, wallet PINs or bank passwords; none are stored.

## 3. Screens

| Screen | What an owner does there |
|---|---|
| Today | New orders, bank transfers to check, returns and refunds due, low stock, reviews waiting |
| Orders | Confirm, pack, hand to courier, record delivery result, decide late cancellations |
| Payments | Confirm bank transfers, review mismatches, follow COD from courier to bank |
| Returns and refunds | Inspect, decide, approve refunds |
| Products | Create, edit, publish, unpublish, archive, size charts and attributes |
| Prices and offers | Propose and approve prices and promotions; see margin |
| Stock | Balances, movements, adjustments, monthly count, thresholds |
| Purchasing | Suppliers, purchase orders, goods receipts |
| Reviews and questions | Approve, reject with reason, answer |
| Customers and support | Find an order or customer, handle support cases |
| Reports | Sales, orders, stock, returns, estimated margin |
| Access and history | Logins, permissions, audit history |

## 4. Rules

- Phone and computer offer the same actions.
- Lists are paged, searchable and filterable.
- If someone else changed a record first, the save is refused and the new value shown.
- Money actions, price changes and access changes ask for the authenticator code again.
- No money action or access change works offline.
- "Today" shows deadlines: reviews within 2 working days (seven-day week), refunds within 3 bank working days (D-022).
- Estimated figures are labelled as estimates.
- Bulk export of customer or financial data follows the approved export controls.

## 5. Alerts

- Events: new order, bank transfer to check, return request, low stock.
- Email is always sent. App notification is added where the device allows it.
- Notifications show no customer personal details on the lock screen.
- App notifications must be tested on the owners' own phones before being relied on.

## 6. Acceptance checks (planned, not run)

1. A customer account cannot open any admin page or call any admin API.
2. An action without the required code is refused.
3. Two people editing one record cannot silently overwrite each other.
4. Confirming the same bank transfer twice counts it once.
5. Every approval appears in history under the correct person.
6. Every screen is usable on a phone and in both languages.

## 7. Accepted defaults, 25 December 2026

| Topic | Choice |
|---|---|
| Own requests | An owner may approve their own routine price, product and stock actions; refunds, bank-detail changes and access changes prepared by one owner need the other |
| Home screen order | Money to check first, then orders, returns, stock, reviews |
| Reports at launch | On screen only, no scheduled reports |

## 8. Pending

| Item | Effect |
|---|---|
| F-12 (role bundles, thresholds, interface approval) | Stays open until the owners approve this document |
| Nepali wording review | Needed before launch |

## Launch roles and permissions (proposed)

See [Launch Roles and Permissions](LAUNCH_ROLES_AND_PERMISSIONS.md). Applies only after Business Owner approval.
