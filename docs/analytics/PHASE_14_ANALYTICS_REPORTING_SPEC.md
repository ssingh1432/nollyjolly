# NollyJolly: Phase 14 Analytics and Reporting Specification

**Status:** Owner choices recorded; proposed defaults await acceptance. Documentation only. No tracking, tool, export or implementation is authorised.
**Date:** 26 December 2026
**Builds on:** DB-068, DB-071, DB-018, Phase 9 dashboard, Phase 12 marketing, Data Governance.

## 1. Owner choices, 26 December 2026 (D-028)

| Topic | Choice |
|---|---|
| First on the reports screen | Sales and orders, estimated profit margin, low and unsold stock |
| Accountant | Monthly file downloaded by an owner; no accountant login |
| Visitor measurement | Totals only, no names |
| Months | Nepali (BS), with English dates shown |

Unchanged from Phase 9: reports are on screen only, with no scheduled reports.

## 2. Reports

| Report | Contents |
|---|---|
| Sales and orders | Orders placed, delivered, cancelled and returned; sales after discounts; average order value; by product and category |
| Estimated margin | By order, product and category; marked as estimated |
| Stock | Low stock, out of stock, unsold items, value at cost |
| Money | COD with courier, bank transfers to confirm, refunds due (also on the Today screen) |
| Delivery | Time to deliver, failed attempts, delivery within the promise |
| Offers and ads | Coupon and bundle use, discount cost; ad spend entered by hand |
| Customers | Totals only: new and repeat buyers, support cases, reply and complaint times |

- Placed orders are not counted as money received. Cancelled and refunded amounts are shown separately.
- Figures come from order, payment and stock records, not from visitor tracking.
- Store times in UTC; group days and months by Nepal time.

## 3. Visitor totals

- Views, searches, searches with no result, add to cart, checkout started and completed.
- No names, contacts, account IDs or per-person history. No session recording.
- Advertising trackers remain consent-only (D-026) and are separate.
- Whether these totals need consent or notice is an open legal question.

## 4. Accountant file

- One spreadsheet per Nepali month: sales, discounts, refunds, payments by method, courier COD, fees, purchases and stock value.
- No customer contacts or addresses. An invoice may require a buyer name; the accountant confirms.
- Each download is recorded. A correction after download shows as an adjustment; history is not rewritten.
- Not a tax filing or statutory account.

## 5. Proposed defaults, not yet accepted

| Topic | Proposal |
|---|---|
| Estimated margin | Sales after discount, less tax collected, item landed cost, payment fee, delivery cost and packaging; returns shown in the month they happen; ads shown separately |
| Missing cost | Show "cost missing", never treat as zero |
| Unsold item | In stock with no sale for 60 days |
| Visitor totals kept | 13 months |
| Figure freshness | Updated at least every 15 minutes, with the time shown |

## 6. Planned checks (not run)

1. Report totals match order and payment records.
2. A cancelled order is not counted as a sale.
3. A product without a cost shows "cost missing".
4. Visitor records hold no personal identifier.
5. A month boundary follows Nepal time and the BS calendar.

## 7. Open

Accountant's required columns and tax treatment; a reliable BS calendar source; consent for visitor totals; measuring tool choice.
