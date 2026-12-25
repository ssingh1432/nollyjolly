# NollyJolly: Phase 7 Nepal Payments Specification

**Status:** Owner choices accepted; advice and provider approval pending. Documentation only; no implementation is authorised.
**Date:** 25 December 2026
**Builds on:** B-009, D-011, D-019, DB-032, Commerce Workflows 3, API Contracts 8, LTI-001, LTI-004.

## 1. Owner choices, 25 December 2026

| Topic | Choice |
|---|---|
| Approved methods (B-009) | COD, eSewa, Khalti, IME Pay, ConnectIPS, bank transfer. QR required |
| Added | Credit card payment (extends B-009) |
| Switch on first, as each is cleared | COD, eSewa, Khalti, bank transfer with QR, cards |
| Bank transfer | Paid into an account registered in the business name; owner confirms receipt |
| COD order limit | None |

IME Pay and ConnectIPS stay approved and follow later.

## 2. Rules for every method

- The server sets the amount. Browser values are ignored.
- An order is marked paid only on verified provider or bank evidence. A return page or uploaded screenshot is never proof.
- Duplicate provider messages have no second effect.
- If the result is unclear, check with the provider before charging or refunding again.
- Refunds need owner approval.
- No card numbers, CVV, wallet PINs or bank passwords are stored or seen by NollyJolly.
- A method stays off until merchant approval and testing are complete. Each can be switched off.

## 3. Method flows

**COD.** Order confirmed after phone verification. Track separately: due, collected by courier, remitted, received in bank. No value limit.

**eSewa, Khalti, IME Pay, ConnectIPS.** Customer pays on the provider's page or QR; the server verifies before confirming. Endpoints and signatures come only from the provider's current official documentation.

**Cards.** Through a gateway from a Nepal bank or licensed provider, using its hosted payment page. Which bank, fees, card types and eligibility are not yet verified.

**Bank transfer with QR.** Customer sees the business account and QR and the order reference, pays, and may upload proof. The owner checks the bank account and confirms. Wrong amounts go to review.

## 4. Payment status

Uses the approved values: unpaid, pending, partially_paid, paid, due_on_delivery, collected_pending_remittance, remitted_pending_receipt, partially_refunded, refunded, failed, under_review.

## 5. Acceptance checks (planned, not run)

1. A changed amount is rejected.
2. A faked success return does not mark the order paid.
3. A repeated provider message changes nothing.
4. A screenshot alone never confirms a bank transfer.
5. A disabled method cannot be used by calling the server directly.
6. Courier collection is not shown as money received.

## 6. Accepted choices, 25 December 2026

| Topic | Choice |
|---|---|
| Stock hold for bank transfer | 24 hours, then the unpaid order is cancelled. The 15-minute hold in Phase 6 applies to instant online payment only |
| Refund route | Original method where possible, otherwise bank transfer |
| Refund time | Started within 3 bank working days of approval (D-022) |
| Extra fee to customers | None for any method |

## 7. Pending, outside this document

| Item | Effect |
|---|---|
| Legal and accounting advice (LTI-001, LTI-004) | Required before any provider application or COD implementation |
| Business registration, PAN/VAT, business bank account | Likely needed for applications; confirm with each provider |
| Merchant approval, fees, settlement and refund terms per provider | Blocks activation |
| Card gateway choice | Blocks card payments |
