# NollyJolly: Design Additions for Phases 4 to 14 (API, Database, Permissions)

**Status:** Proposed, awaiting Business Owner approval. Documentation only. No SQL, migration, code or configuration is authorised.
**Date:** 26 December 2026
**Adds to:** [API Contracts](../api/API_CONTRACTS.md), [Schema Catalogue](SCHEMA_CATALOG.md), [Access Control and RLS](ACCESS_CONTROL_RLS.md).

This document covers what the phase specifications require and the three Phase 3 designs do not yet define. It does not repeat what they already cover. When approved, the rows here count as part of those three documents.

## 1. Changes to approved designs (please note these)

| # | Change | Why |
|---|---|---|
| 1 | `complaint_cases` no longer needs an order or account | Complaints arrive from every channel, including from people who have not ordered (D-027) |
| 2 | No comparison table at launch; the compared list stays in the visitor's browser | Comparison needs no login and nothing needs to be kept (amends DB-228 for launch) |
| 3 | No review "helpful" votes at launch | Not asked for in Phase 5 |
| 4 | Item cost figures are kept in a separate restricted table | Customers can read their order lines and must never see cost |

## 2. Database additions

All are logical records. Identifiers, timestamps and money follow Schema Catalogue sections 1 and 3.

### 2.1 Reviews, questions and wishlist

| Table | Principal columns | Key rules |
|---|---|---|
| product_reviews | id, product_id, order_item_id, customer_id, guest_reference, rating, body, language_code, status, rejection_reason, decided_by, submitted_at, decided_at | rating 1 to 5; one per order item; delivered order only; status pending, approved, rejected, appealed; an edit returns it to pending |
| review_media | id, review_id, object_key, sort_order | photos only; type and size checked; private until approved |
| review_appeals | id, review_id, reason, status, decided_by, created_at, decided_at | history kept |
| product_questions | id, product_id, customer_id, guest_reference, body, status, submitted_at | pending, published, rejected, answered_privately |
| product_answers | id, question_id, staff_id, body, published_at | shown only for published questions |
| moderation_cases | id, target_type, target_id, action, reason, decided_by, decided_at | append-only decision record |
| wishlists | id, customer_id, guest_session_hash, created_at | exactly one owner; one per owner at launch |
| wishlist_items | id, wishlist_id, product_id, variant_id, added_at | unique per wishlist and variant |
| wishlist_shares | id, wishlist_id, token_hash, created_at, revoked_at | off by default; raw token never stored |
| saved_product_alerts | id, customer_id, variant_id, alert_type, is_active, last_price_seen, last_sent_at | signed-in only; unique customer, variant and type; at most one per item per day |
| featured_products | product_id, sort_order, set_by, set_at | owner choice for the home page |

### 2.2 Offers

| Table | Change | Key rules |
|---|---|---|
| promotion_campaigns | add `priority` (approved in DB-017, not yet listed), `campaign_type` (coupon, bundle, direct), `first_order_only`, `coupon_valid_days` | the first-order coupon has a higher priority than bundles (D-026) |
| promotion_bundle_components (new) | promotion_id, variant_id, quantity | price is checked for every line against the margin floor; replaces the four bundle tables listed for later, at launch |
| coupons | add `issued_contact_hash`, `issued_at`, `expires_at` | one first-order coupon per verified phone; 30 days |
| coupon_redemptions | add `contact_hash`; `customer_id` may be empty for guests | first order checked inside the order transaction |
| order_promotions | add `order_item_id` | at most one per order line |

No offer can be activated while margin floors are unset (D-032).

### 2.3 Payments, consent and notifications

| Table | Change | Key rules |
|---|---|---|
| payment_attempts | `payment_method` includes card; `provider_key` names the gateway | no card number, CVV, PIN or password stored |
| bank_transfer_submissions (new) | id, payment_attempt_id, proof_object_key, stated_reference, submitted_at, checked_by, checked_at, outcome, reason | proof is never evidence of payment; 24-hour hold |
| payment_method_settings (new) | method_key, is_enabled, changed_by, changed_at | off by default; enforced by the server |
| customer_consent_events | consent types include terms, privacy, marketing, whatsapp, ad_tracking; add `anonymous_reference` for visitors | terms and privacy acceptance recorded with version and time at registration and guest checkout |
| notification_outbox | channels email, sms, whatsapp, web_push; add `fallback_of` | no WhatsApp without consent; SMS if WhatsApp fails |
| push_subscriptions (new) | id, user_id, endpoint, keys, created_at, revoked_at | owner app alerts; secret values restricted |

### 2.4 Support

| Table | Change | Key rules |
|---|---|---|
| complaint_cases | `order_id` and `customer_id` optional; add `reference`, `channel`, `received_at`, `first_reply_due_at`, `decision_due_at`, `first_replied_at`, `is_safety`, `authority_reference`, `outcome`, `outcome_reason` | unique reference; decision due no later than day 15 from receipt (LTI-003 open); statuses new, open, waiting_for_customer, resolved, closed, reopened |
| case_messages (new) | id, case_id, direction, channel, body, attachment_keys, author_id, created_at | append-only |
| notification_failures | no new table | failed outbox rows are shown on the dashboard |

### 2.5 Reports and operations

| Table | Principal columns | Key rules |
|---|---|---|
| order_item_costs | order_item_id, landed_unit_cost, payment_fee, delivery_cost, packaging_cost, cost_state | restricted; missing cost stays "cost missing", never zero |
| running_cost_entries | id, bs_month, category, amount, entered_by | corrections are new rows |
| ad_spend_entries | id, bs_month, platform, amount, entered_by | entered by hand |
| visitor_daily_totals | day, metric, total | no identifiers of any kind; kept 13 months |
| bs_calendar_months | bs_year, bs_month, ad_start, ad_end | source to be verified |

Accountant file downloads are recorded in `audit_events`. No new table is needed.

## 3. API additions

Common rules from API Contracts sections 2, 3 and 10 apply. Permission keys are denied until assigned (F-12).

### 3.1 Customer and public

| Method and route | Permission or scope | Purpose and rules |
|---|---|---|
| GET /api/auth/{provider}/callback | public | Google, Apple, Huawei return; allow-listed address only |
| POST /api/auth/email/challenge and /verify | public, rate-limited | Email code or link; same response whether or not an account exists |
| POST /api/auth/sign-out | own session | One or all sessions |
| POST /api/account/contact-change | own, reauthentication | Verify new contact, notify old |
| GET /api/catalog/home | public.catalog.read | Home sections; empty sections omitted |
| GET /api/products/{id}/reviews and /questions | public.catalog.read | Approved content only; paged |
| POST /api/products/{id}/reviews | verified buyer | Own delivered item; owners and staff refused (D-025) |
| PATCH /api/reviews/{id}, POST /api/reviews/{id}/appeal | own review | Edit returns to pending |
| GET, POST, DELETE /api/wishlist/items | own list | Guest or customer |
| POST /api/wishlist/merge | customer, confirmation | Guest list into account |
| POST, DELETE /api/wishlist/share | own list | Create or revoke link |
| GET /api/shared-wishlists/{token} | token holder | No account details; not indexed |
| GET, POST, DELETE /api/account/alerts | customer | Opt in; one-step opt out, also from the email |
| POST /api/checkout/coupon | own cart | Returns total with coupon and total with bundle, plus the one-offer notice |
| GET /api/payments/methods | public | Enabled methods only |
| POST /api/orders/{orderNumber}/bank-transfer-proof | own order or guest capability | Upload proof; does not mark paid |
| POST /api/consents | visitor or customer | Record or withdraw consent |
| GET, PATCH /api/account/notification-preferences | customer | Essential messages cannot be turned off |
| POST /api/account/data-requests | customer or verified guest | Download, correct or delete personal data; legal retention explained |
| GET /api/account/data-requests/{id}/download | own, reauthentication | Short-lived link |
| GET /api/support/cases/{reference} | own case or verified contact | Status and history |
| POST /api/support/cases/{reference}/messages | own case or verified contact | Reply or ask for further review |
| POST /api/events/visit | public, rate-limited | Adds to daily totals only |

Data download and account deletion have no approved phase specification beyond the privacy design; the rules above are the minimum and need legal review.

### 3.2 Owner dashboard

| Method and route | Permission | Purpose and rules |
|---|---|---|
| POST /api/admin/mfa/enrol and /verify | own account | Authenticator second step |
| POST /api/admin/accounts/{id}/disable | staff.account.disable; either owner | Immediate; ends sessions (D-024) |
| POST /api/admin/accounts/{id}/restore | staff.account.restore | Records the in-person ID check (D-031); never self |
| GET, POST /api/admin/moderation/reviews and /questions | moderation.content.view/decide | Approve, reject with reason, answer, decide appeals |
| PUT /api/admin/featured-products | catalog.featured.manage | Home page choice |
| POST /api/admin/bank-transfers/{id}/decision | finance.payment.confirm; step-up | Confirm or reject against the bank account; counted once |
| PUT /api/admin/payment-methods/{method} | finance.method.manage; step-up | Switch on or off |
| GET, POST, PATCH /api/admin/support/cases | support.case.view/manage | Includes manual entry of calls and chats with true received time |
| GET /api/admin/notifications/failed | support.notification.view | Follow up |
| GET /api/admin/reports/{report} | reports.summary.view | At a glance and the reports in Phase 14 |
| GET, POST /api/admin/running-costs and /ad-spend | reports.cost.manage | Monthly totals |
| POST /api/admin/accountant-export | finance.export.create; step-up | One Nepali month; no contacts or addresses; audited |
| GET, POST /api/admin/data-requests | privacy.request.view/manage | Verify, decide, record |
| POST, DELETE /api/admin/push-subscriptions | own account | App alerts |

Coupons and bundles use the existing `/api/admin/promotions` routes.

## 4. Permissions and row-level security

Classes are those of Access Control and RLS. No table below gives browsers direct access, except the approved public views.

| Tables | Class | Who |
|---|---|---|
| Approved reviews, review photos, answers, featured products | PUB view of approved fields only | Public; no customer identity beyond a display name |
| product_reviews, review_media, review_appeals, product_questions | OWN-SRV and STAFF | Author sees own; owners moderate |
| wishlists, wishlist_items, wishlist_shares, saved_product_alerts, push_subscriptions | OWN-SRV | Own only; shared link gives items only |
| moderation_cases, case_messages, complaint_cases | OWN-SRV and STAFF | Customer sees own case; internal notes hidden |
| bank_transfer_submissions, payment_method_settings | FIN | Owners; customer sees only own status |
| order_item_costs, running_cost_entries, ad_spend_entries | FIN | Owners only |
| promotion_bundle_components | PUB view and STAFF | Public sees active bundles |
| visitor_daily_totals, bs_calendar_months | STAFF; WORKER writes totals | Owners read |

Uploads (review photos, transfer proof, case attachments) go to private storage with server-checked type and size, random names, short-lived links and a virus-scan hook.

## 5. Acceptance checks added (planned, not run)

1. A person who did not receive the item cannot review it; an owner or staff account cannot.
2. A revoked wishlist link shows nothing.
3. No customer can read item cost.
4. A second first-order coupon for one verified phone is refused, for guests too.
5. A disabled payment method is refused when the server is called directly.
6. A transfer proof alone never marks an order paid.
7. A complaint without an order gets a reference and a day-15 due date.
8. A visitor record holds no identifier.

## 6. Limits and open items

- Staff and owner review blocking works on their known accounts, phones and emails. It cannot detect an unknown second contact.
- Final role bundles stay open (F-12). Test traceability stays open (F-20).
- Retention periods, consent for visitor totals, complaint day counting and the BS calendar source are unverified.
