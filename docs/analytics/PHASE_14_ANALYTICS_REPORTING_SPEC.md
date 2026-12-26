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

## 2. Business at a glance

The first reports screen answers "how is it all going?" in plain words, on one phone screen where possible, with detail one tap away.

| Card | Shows | Question it answers |
|---|---|---|
| Sales | Sales after discounts, orders, average order value, progress to the NPR 2,00,000 monthly sales target | Are we selling enough? |
| Profit | Estimated margin, then the result after ads and monthly running costs | Are we making money? |
| Money | Received, held by courier, bank transfers to confirm, refunds due | Where is our money? |
| Stock | Low, out of stock, unsold for 30 days and the cost tied up in them | What should we reorder or clear? |
| Customers | New and repeat buyers, average rating, open complaints | Are customers happy? |
| Delivery and returns | Delivered within promise, failed deliveries, return rate and main reasons | What is going wrong? |

- Each card shows **Good**, **Watch** or **Act** in words as well as colour.
- Each card compares with the same number of days in the previous Nepali month, and with the same month last year once available.
- A short summary states the main changes in fixed sentences built from the figures, for example "Sales are lower than last month; fewer orders is the main reason". No AI text.
- **Needs your attention** lists at most five items, money and complaint deadlines first, each linking to the screen that fixes it.
- With very few orders, show counts and "not enough data yet" instead of percentages or a status.
- Top five and bottom five products by estimated margin.
- Ad cost per order, using spend entered by hand.
- Monthly running costs (for example rent, internet, software) are entered by an owner as simple totals. If missing, the result after costs shows "costs missing". This is not bookkeeping.

## 3. Reports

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

## 4. Visitor totals

- Views, searches, searches with no result, add to cart, checkout started and completed.
- No names, contacts, account IDs or per-person history. No session recording.
- Advertising trackers remain consent-only (D-026) and are separate.
- Whether these totals need consent or notice is an open legal question.

## 5. Accountant file

- One spreadsheet per Nepali month: sales, discounts, refunds, payments by method, courier COD, fees, purchases and stock value.
- No customer contacts or addresses. An invoice may require a buyer name; the accountant confirms.
- Each download is recorded. A correction after download shows as an adjustment; history is not rewritten.
- Not a tax filing or statutory account.

## 6. Proposed defaults, not yet accepted

| Topic | Proposal |
|---|---|
| Estimated margin | Sales after discount, less tax collected, item landed cost, payment fee, delivery cost and packaging; returns shown in the month they happen; ads shown separately |
| Missing cost | Show "cost missing", never treat as zero |
| Unsold item | In stock with no sale for 30 days (set by the owner, 26 December 2026); newly added items are not flagged until 30 days in stock |
| Sales status | Good at 90% or more of the target pace; Watch from 70%; Act below 70% |
| Return rate status | Good under 5% of delivered orders; Watch from 5%; Act from 10% |
| Delivery status | Good at 95% or more within promise; Watch from 85%; Act below 85% |
| Visitor totals kept | 13 months |
| Figure freshness | Updated at least every 15 minutes, with the time shown |

## 7. Planned checks (not run)

1. Report totals match order and payment records.
2. A cancelled order is not counted as a sale.
3. A product without a cost shows "cost missing".
4. Visitor records hold no personal identifier.
5. A month boundary follows Nepal time and the BS calendar.
6. Each card shows its status in words, and too little data shows no status.
7. Missing running costs show "costs missing".

## 8. Open

Accountant's required columns and tax treatment; a reliable BS calendar source; consent for visitor totals; measuring tool choice.
