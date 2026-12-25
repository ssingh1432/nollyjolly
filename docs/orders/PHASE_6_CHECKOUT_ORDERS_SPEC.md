# NollyJolly: Phase 6 Cart, Checkout and Orders Specification

**Status:** Owner choices accepted; external items pending. Documentation only; no implementation is authorised.
**Date:** 25 December 2026
**Builds on:** API Contracts 6 and 7, Commerce Workflows 2 to 3 and 6, DB-019 to DB-021, DB-031, DB-032, DB-034 to DB-049, DB-017 and DB-018 policies.

## 1. Owner choices, 25 December 2026

| Topic | Choice |
|---|---|
| Cancellation | Customer can cancel until the order is packed; later it is a request the owner decides |
| Returns | 7 days; policy in section 5 |
| Delivery time | Estimate only; no date or time selection at launch. DB-041 selection comes later |
| Preorders | None at launch |

## 2. Scope

**In:** cart, checkout, order placement, order status, cancellation, address change, returns and exchanges, guest access.
**Out:** payment provider integration (Phase 7), stock and courier operations (Phase 8), admin screen detail (Phase 9).

**Delivery area at launch:** orders only within Kathmandu Valley, with free delivery. The approved outside-Valley charge applies only once that area is opened.

## 3. Screens

1. Cart
2. Checkout: contact, address and optional map pin, review and pay
3. Order confirmation
4. Order list and order detail with timeline
5. Guest order access
6. Cancel, change address, return or exchange request

## 4. Flows and rules

**Cart.** Guests and customers. Cart prices are indicative. Unavailable items are marked and cannot be ordered.

**Checkout**
- No account needed. A guest verifies phone or email by one-time code before ordering. A signed-in customer can use saved addresses.
- Stock is held for 15 minutes during online payment, then released.
- Up to 5 of each product per order, adjustable by the owner. No minimum order value.
- The server recalculates price, one promotion per line, stock and total. Browser totals are ignored.
- The full total, delivery estimate, return conditions and cancellation rule are shown before ordering.
- Submitting twice creates one order.
- Order, stock reservation and records save together or not at all.

**Order status.** pending_confirmation, confirmed, processing, partially_fulfilled, fulfilled, completed, on_hold, cancellation_requested, cancelled, closed. Payment, delivery and return status are tracked separately.

**Cancellation.** Before packing: cancels at once, stock is released, any refund goes for owner approval. After packing: a request.

**Address change.** Allowed before dispatch, within the delivery area.

**Unavailable item after ordering.** Customer chooses to wait, remove or accept a substitute. No substitution or extra charge without approval.

**Documents.** Receipt by email and download. Invoice format awaits the accountant.

## 5. Returns and exchanges (accepted policy)

| Situation | Return pickup paid by | Customer gets |
|---|---|---|
| Wrong, damaged, faulty or not as described | NollyJolly | Replacement or full refund including tax, customer's choice |
| Size or colour exchange | Customer | New item, delivered free |
| Change of mind | Customer, taken from refund | Item price back |

For size or colour exchange and change of mind:
- Request within 7 days of delivery.
- Unused, with tags and original packaging.
- One exchange per item.
- Excludes innerwear, swimwear, opened personal-care items and opened earphones.

The 7-day limit and exclusions do **not** restrict claims for goods that do not match their listing. Show each product's returnability before purchase. Show the pickup fee before purchase once courier rates are known. Refunds need owner approval after inspection.

## 6. Data and API

Existing routes: cart, checkout quote and order, guest access, orders list and detail, change requests, returns, support cases. Order items, address and price are stored as snapshots that later changes never alter.

## 7. Acceptance checks (planned, not run)

1. Changed browser totals do not change the amount.
2. Two customers cannot buy the last item.
3. A repeated submission creates one order.
4. Cancel before packing releases stock; after packing it only raises a request.
5. A guest sees only their own order.
6. A mismatched-item claim is accepted for review even after 7 days.

## 8. Accepted defaults, 25 December 2026

| Topic | Choice |
|---|---|
| Guest orders | Phone or email verified by one-time code first |
| Stock hold during online payment | 15 minutes |
| Quantity limit per product | 5, adjustable by the owner |
| Minimum order value | None; review once courier rates are known |

## 9. Pending, outside this document

| Item | Effect |
|---|---|
| LTI-001 / LTI-004 legal and accounting advice | Cash on delivery and invoice format blocked |
| Payment provider approval | Online payment blocked |
| Courier selection | Pickup fee and delivery estimate unknown |
| Legal check of return policy against the official E-Commerce Act text | Needed before publishing |

No payment method is usable until COD or a provider is cleared.
