# NollyJolly — Commerce Workflows and State Machines

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
**Scope:** Business workflow rules and transaction boundaries; documentation only

> These are design specifications, not implemented workflows or SQL procedures.

## 1. Cross-workflow rules

- Server/database state is authoritative; the browser is not trusted.
- Every consequential operation validates actor, permission, current state, ownership, scope and input.
- Every retriable command has an idempotency strategy.
- State changes are transactional and create immutable events/audit records.
- External effects are emitted through an outbox after the business transaction commits.
- Retries are bounded and use backoff; uncertain outcomes enter reconciliation rather than blind repetition.
- No workflow silently changes a confirmed order's price, quantity, product identity or delivery promise.
- Human approvals are explicit records, not a boolean flag on the business row.

## 2. Checkout and order creation

### 2.1 Pre-checkout validation
The server must re-read and validate:
- Product and variant are published, active and eligible for sale.
- Current variant price and applicable approved promotion.
- Quantity limits and category/product restrictions.
- Current stock/preorder availability.
- Delivery address completeness and delivery-zone eligibility.
- Delivery fee and applicable tax calculation.
- Customer phone verification and COD risk checks where required.
- Consent/purpose for any promotional communication; transactional processing is separate.
- Checkout idempotency key and request hash.

### 2.2 Atomic checkout boundary
Within one database transaction:
1. Lock the relevant variant/warehouse balance rows in a deterministic order.
2. Revalidate available quantity and applicable price/discount/tax/delivery calculations.
3. Create or confirm a time-limited stock reservation for stocked items.
4. Create the order and immutable order-item/address/price snapshots.
5. Create the payment attempt or COD due record.
6. Append order/stock events and outbox messages.
7. Persist the idempotency result.

If any required step fails, the transaction rolls back. The checkout endpoint must not create duplicate orders on retry. Reservation duration is configurable and must be aligned with payment-provider expiry and customer checkout behaviour; do not hardcode an arbitrary duration.

### 2.3 Order state model
Suggested order states:
- pending_confirmation
- confirmed
- processing
- partially_fulfilled
- fulfilled
- completed
- on_hold
- cancellation_requested
- cancelled
- closed

Permitted transitions are explicit and validated. A cancellation request is not itself a cancellation. An order becomes completed only after the defined delivery, payment and exception conditions are met. The detailed acceptance rule for completion must be consistent with COD reconciliation and return windows.

Separate fields track:
- order_status;
- payment_status;
- fulfilment_status;
- return_status/active case references.

Do not derive every lifecycle from one status field.

## 3. Payment lifecycle

### 3.1 Payment attempts
Suggested payment-attempt states:
- created
- awaiting_customer
- pending_provider
- succeeded
- failed
- expired
- cancelled
- under_review

A payment attempt is not a captured/settled payment merely because the customer returns from a provider page.

### 3.2 Provider callback handling
1. Receive the raw callback over HTTPS.
2. Verify provider signature/authenticity using current official provider documentation.
3. Validate merchant account, amount, currency, order reference and expected status.
4. Insert the provider event into the durable webhook inbox using a unique provider/event identity.
5. If already processed, return the provider-appropriate idempotent acknowledgement.
6. Apply the internal transition transactionally and record the verified event.
7. Emit customer/staff notifications via outbox.
8. Reconcile uncertain or contradictory provider state using the provider's authoritative query/report mechanism.

Never mark an order paid from a browser query parameter or client assertion. Never repeat a capture/refund blindly after a timeout; query provider state first.

### 3.3 Order payment status
Use an independent order-level status, for example:
- unpaid
- pending
- partially_paid
- paid
- due_on_delivery
- collected_pending_remittance
- partially_refunded
- refunded
- failed
- under_review

The exact set and mapping for each provider/method must be finalised after eSewa/Khalti/bank onboarding and COD courier verification.

### 3.4 COD lifecycle
COD must distinguish:
1. Customer order accepted and amount due.
2. Courier assigned/dispatched.
3. Delivery attempted.
4. Cash collected from customer.
5. Courier remittance reported.
6. Business bank/cash receipt verified.
7. Difference investigated and reconciled.

A courier delivery event is not proof that the business received the money. Reconcile expected, collected, remitted and received amounts.

## 4. Inventory reservation and stock ledger

### 4.1 Availability
Available quantity = on_hand - reserved - damaged - other explicitly blocked quantities. Preorder availability is a separate supply commitment and must never be presented as physical stock.

### 4.2 Movement types
The ledger should distinguish receipt, customer dispatch, customer return accepted, damage, quarantine, stocktake adjustment, transfer out, transfer in, reservation, reservation release and authorised correction. A reservation itself does not change physical on-hand stock; it changes reserved quantity.

### 4.3 Invariants
- No negative available stock through normal workflows.
- Every physical stock change has one movement record and source reference.
- Balance projection and ledger update in the same transaction.
- Transfers have linked source and destination movements; in-transit stock is not available at either location until receipt.
- Damaged/recalled/quarantined stock is unavailable for sale.
- Returns do not increase sellable stock until inspection and an authorised disposition.
- A duplicate provider/order event cannot duplicate a stock movement.

### 4.4 Reservation expiry
A worker identifies expired reservations and releases them idempotently. It must first confirm that the order/payment workflow has not progressed to a state requiring the reservation to remain. A payment success arriving near/after expiry triggers reconciliation and stock exception handling; it must not oversell silently.

## 5. Purchase order and goods receipt

Purchase order states:
- draft
- submitted_for_approval
- approved
- sent_to_supplier
- partially_received
- fully_received
- closed
- cancelled
- disputed

A purchase order becomes a supplier commitment only after required human approval and a recorded send/acceptance event. AI may draft and compare but cannot commit.

Goods receipt states:
- in_progress
- inspected
- partially_accepted
- accepted
- disputed
- closed

Record ordered, received, accepted, damaged and rejected quantities separately. Only accepted quantities create sellable inventory movements. Damaged/quarantined items are tracked separately.

## 6. Returns, exchanges and refunds

Return states:
- requested
- awaiting_customer_evidence
- under_review
- approved_for_collection
- collection_arranged
- received
- inspection_pending
- inspected
- approved_for_remedy
- rejected
- resolved
- closed

The system must apply the approved, legally reviewed category/product policy and distinguish:
- defective, damaged, wrong, counterfeit, unsafe, misdescribed or otherwise legally protected claims;
- change-of-mind requests;
- used/soiled goods and hygiene-sensitive categories;
- clothing size/fit exchanges;
- electronics warranty/repair claims;
- late, incomplete or failed delivery.

Do not implement a blanket rule that removes statutory rights. Nepal legal review must validate the policy matrix before launch.

Refund states:
- requested
- pending_approval
- approved
- submitted_to_provider
- succeeded
- failed
- cancelled
- under_review

A request, approval, provider submission and successful refund are separate facts. Refund amount cannot exceed the refundable balance. If provider result is uncertain, query/reconcile before retry. A refund does not automatically imply that returned stock is sellable.

## 7. Pricing, promotion and checkout snapshots

- Current published price is sourced from the approved price record.
- AI may recommend price/promotion changes but cannot publish them.
- Every price/promotion change records old/new value, reason, actor, approver, effective time and source evidence.
- Promotion rules include start/end, eligibility, usage caps, stacking policy, customer limits and margin guardrails.
- Server validates coupons and promotions at checkout; the client-calculated discount is ignored.
- Order items snapshot unit price, discounts, tax treatment and currency.
- Once the order is placed, the agreed order price is immutable unless the customer explicitly accepts a lawful change or a documented correction is approved.

## 8. Notification and customer-language workflow

- Saved customer language preference wins.
- If no saved preference exists, supported browser language may suggest Nepali, English or Hindi; English is fallback only when no supported language is determined.
- Transactional/security notices are distinct from promotional messages.
- Respect consent, channel preference, quiet hours and frequency rules for non-essential messages.
- Deduplicate events and group routine notifications where practical.
- Do not send repeated alerts for every internal state transition.
- Notification failure must not roll back an order/payment transaction; it creates a retryable notification job and staff alert where important.

## 9. Approval workflow

Each approval request has:
- action and target resource;
- requester and reason;
- immutable requested-value snapshot;
- required approver class and separation-of-duty rule;
- expiry and cancellation behaviour;
- decision and evidence;
- resulting execution reference.

Approval is not execution. After approval, the server rechecks that the underlying state and values have not changed before performing the action.

## 10. Outbox and background processing

Business transaction writes an outbox event in the same commit. A worker claims pending events, sends the external action with a stable idempotency key, records attempts/results and marks completion. Poison events move to a dead-letter/manual-review state; they are never discarded silently.

## 11. Required workflow tests

Test simultaneous purchase of the last unit, duplicate checkout, altered price between cart and checkout, expired reservation, payment success after timeout, duplicate/out-of-order webhooks, amount mismatch, partial fulfilment, COD short-remittance, duplicate refund callback, return of a partially shipped order, recalled item, promotion stacking abuse, customer cancellation race, and notification-provider outage.
