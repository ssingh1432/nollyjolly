# NollyJolly: Phase 8 Inventory, Suppliers and Logistics Specification

**Status:** Owner choices accepted; external items pending. Documentation only; no implementation is authorised.
**Date:** 25 December 2026
**Builds on:** B-003, B-008, D-019, DB-018 policies and technical decisions 1 to 4, Business Discovery, LTI-005.

## 1. Owner choices, 25 December 2026

| Topic | Choice |
|---|---|
| Delivery within Kathmandu Valley | A courier company |
| Stock location | One place at launch |
| Delivery time shown | 1 to 3 working days |
| Stock count | Monthly |

## 2. Stock rules (approved, DB-018)

- Every stock change is a recorded movement; balances are calculated from them.
- Reservations cannot exceed available stock. Holds: 15 minutes for instant online payment, 24 hours for bank transfer.
- A count difference never changes stock by itself. The owner approves each adjustment.
- One low-stock alert when available stock falls to the threshold; it re-arms after stock recovers.
- Only accepted goods become sellable. Damaged, rejected or disputed goods do not.
- One location at launch; the design allows more. Transfers are not needed yet.
- No preorders at launch (D-019); B-008 preorders come later.

## 3. Suppliers and purchasing

1. Record each supplier and its verification evidence.
2. Reorder suggestions are advice only.
3. The owner approves every purchase order before it is sent. Changed terms need new approval.
4. Supplier acceptance is recorded separately; silence is not acceptance.
5. Goods receipt: received = accepted + damaged + rejected. Extra quantity needs approval.
6. Keep invoices, dispatch, freight and customs evidence for landed cost.

Nepal wholesalers supply local goods. China and India goods go through a Nepal-authorised import freight company, only after the importer, title, customs and product rules are verified (LTI-005).

## 4. Delivery

- Orders only within Kathmandu, Lalitpur and Bhaktapur; free delivery.
- Estimate of 1 to 3 working days. All seven days are working days except public holidays; orders confirmed by 2 pm count that day.
- Up to 2 delivery attempts before return.
- Flow: confirmed, packed, handed to courier, out for delivery, delivered, or failed and returned.
- Once packed, cancellation becomes a request.
- The site shows the estimate and the last recorded status; it does not call this live tracking unless the courier provides it.
- A courier status is not proof of receipt or of money received.
- Failed delivery: record the reason, contact the customer, and decide on redelivery or return. Returned goods are inspected before being sold again.
- The courier is not yet chosen. NCM is a candidate; its terms and API are unverified. Booking by hand is acceptable until then.

## 5. Acceptance checks (planned, not run)

1. Two orders cannot reserve the same last item.
2. Receiving the same delivery twice adds stock once.
3. Damaged goods never become sellable.
4. A count difference changes nothing until approved.
5. A purchase order cannot be sent without owner approval.
6. A courier "delivered" status does not mark COD money received.

## 6. Accepted choices, 25 December 2026

| Topic | Choice |
|---|---|
| Default low-stock threshold | 5 units, adjustable per product |
| Delivery attempts before return | 2 |
| Cut-off for counting delivery days | Orders confirmed by 2 pm count that day |
| Working days | All seven days, Sunday to Saturday, excluding public holidays. Courier coverage on every day must be confirmed |

## 7. Pending, outside this document

| Item | Effect |
|---|---|
| Courier contract, rates, COD remittance and failed-delivery charges | Needed before launch; also sets the return pickup fee |
| Storage place: landlord permission and lawful use | Needed before buying stock |
| Import chain and product compliance (LTI-005) | Blocks imported goods |
| Supplier verification | Needed before first purchase |
