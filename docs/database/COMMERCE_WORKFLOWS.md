# NollyJolly — Commerce Workflows and State Machines

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; legal-to-technical impact register items must be resolved before affected implementation  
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
The quote endpoint creates/updates a `checkout_sessions` record. Its `id` is the public API `quote_id`. It stores an immutable `quote_snapshot` and `quoted_at`; the quote is indicative, expires at `expires_at`, and does not reserve stock or guarantee the displayed price.

Within one database transaction when placing an order:
1. Lock the relevant variant/warehouse balance rows in deterministic sorted order.
2. Re-read the checkout session and verify quote ownership, expiry, idempotency key and request hash.
3. Revalidate available quantity, current price, discounts, tax, delivery and preorder eligibility; never trust client totals.
4. Create the order and immutable order-item/address/price snapshots.
5. Create an order-owned stock reservation with required `order_id` and reservation items for stocked quantities; do not create a checkout-session-owned reservation.
6. Update each affected `inventory_balances.reserved` projection and increment its `version`.
7. Create the payment attempt or COD due record.
8. Append order/reservation events and transactional outbox messages.
9. Mark the checkout session placed and persist the idempotency result.

If any required step fails, the transaction rolls back. The order, order-owned reservation, reserved-balance projection, events and idempotency result either all commit or none commit. Retrying the same key and request hash returns the original order result. Reusing the key with a different hash returns conflict. Reservation duration is configured against payment/provider expiry and business policy; no arbitrary fixed duration is assumed.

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

Permitted transitions are explicit and validated. A cancellation request is not itself a cancellation. An order becomes completed only after all order quantities have a terminal delivery outcome (delivered or an authorised exception resolution), payment is settled (including verified COD business receipt), and no unresolved fulfilment/payment discrepancy blocks completion. Return, warranty and complaint rights continue as separate post-sale cases; their existence does not silently rewrite the delivery fact or the original commercial snapshot. The order becomes closed only after operational exceptions and the applicable post-sale case/record obligations are resolved or formally transferred to their own case lifecycle.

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
- remitted_pending_receipt
- partially_refunded
- refunded
- failed
- under_review

This is the canonical approved Phase 3 order-level projection vocabulary and is mirrored in the orders.payment_status CHECK definition and API response contract. Provider-specific event values remain unmapped until official onboarding evidence is verified. The approved method scope is COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer, with QR support required for each method. The QR flow for COD (if collection at delivery is intended) and the distinct QR flows offered by each digital provider/bank must be confirmed before provider-specific mapping is finalised.

The two COD intermediate values are distinct: `collected_pending_remittance` means courier collection is recorded but courier remittance is not; `remitted_pending_receipt` means remittance is evidenced but NollyJolly's bank/cash receipt is not independently verified. Under the currently approved Phase 3 baseline, `paid` is reached only after the business receipt/reconciliation condition is met. LTI-001 proposes a different customer-payment-discharge interpretation; that proposal is **not approved** and must not be silently substituted. The COD projection and order-completion rule remain implementation-blocked until written legal/accounting disposition and an explicit Business Owner-approved coordinated amendment.

### 3.4 COD lifecycle
COD must distinguish:
1. Customer order accepted and amount due.
2. Courier assigned/dispatched.
3. Delivery attempted.
4. Cash collected from customer.
5. Courier remittance reported.
6. Business bank/cash receipt verified.
7. Difference investigated and reconciled.

A courier delivery event is not proof that the business received the money. The `cod_remittances` record separately stores `expected_amount`, `collected_amount`, `remitted_amount` and `received_amount`, with a common currency and separate restricted evidence references. Each verified stage is recorded in an immutable audit event with before/after amount and evidence references. A variance requires a reason, independent supporting evidence and Business Owner-authorised resolution. The Developer / Technical Lead may prepare the evidence and maintain the exception record but cannot approve the financial resolution. Only independently verified receipt evidence may move the record to received; reconciliation requires all amounts to match or a documented variance resolution.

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

Record ordered, received, accepted, damaged and rejected quantities separately. Goods-receipt state transitions are: in_progress → inspected → partially_accepted or accepted; any state may move to disputed where evidence conflicts; a resolved disputed receipt may move to inspected, partially_accepted or accepted; partially_accepted may move to closed only when all remaining quantities are explicitly resolved; accepted may move to closed after PO reconciliation. A receipt is partially_accepted when at least one unit is accepted and at least one received unit is damaged/rejected or remains unresolved. It is accepted only when all received quantities are accepted. Final inspection requires accepted + damaged + rejected = received for each line. Only accepted quantities create sellable inventory movements. Damaged/quarantined items are tracked separately and never increase sellable on-hand stock.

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
- collection_failed
- expired
- resolved
- closed
- cancelled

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
- rejected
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

### 7.1 Catalogue, price, promotion and stock rules (approved 22 December 2026)

- Product states: draft → review → approved → published → unpublished → archived. The developer may unpublish at once to hide a faulty listing; only a Business Owner republishes or archives.
- Publishing, price changes, promotions and impactful attribute changes need Business Owner approval.
- The profit target is a margin percentage: suggested price = total cost / (1 − margin). Suggestions never change a live price.
- Launch discounts are percentages and more than one may apply to an item. Percentage discounts combine one after the other, each on the price left by the previous one (NPR 1,000 less 10% then 20% = NPR 720), not by adding the percentages; round at the payable amount (§14.5). The minimum-margin check applies to the combined price; a result below it needs a recorded exception.
- A variant is low when available stock is at or below its location threshold; alert once per crossing.
- Only accepted goods-receipt units create sellable stock, once.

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


## 12. Explicit transition tables

The following transitions are the proposed allowed paths. Any transition not listed is denied and requires a separately reviewed workflow change. The implementation must record the previous state, new state, actor, reason, timestamp and correlation reference.

### 12.1 Order state

| Current state | Allowed next state | Conditions |
|---|---|---|
| pending_confirmation | confirmed, on_hold, cancelled | COD verification/risk checks or verified online payment as required |
| confirmed | processing, on_hold, cancellation_requested | Stock/supplier availability and fulfilment readiness |
| processing | partially_fulfilled, fulfilled, on_hold, cancellation_requested | Shipment/stock facts support transition |
| partially_fulfilled | fulfilled, on_hold, cancellation_requested | Remaining items are dispatched or formally resolved |
| fulfilled | completed, on_hold | All required shipment delivery outcomes and payment/COD conditions verified |
| on_hold | confirmed, processing, cancelled | Hold reason resolved and actor authorised |
| cancellation_requested | cancelled, confirmed, processing | Approve cancellation or reject request and restore prior valid state |
| completed | closed | Post-sale obligations and exception cases resolved |
| cancelled | none | Terminal; corrections use a new audited event, not state rewrite |
| closed | none | Terminal |

The order may have multiple shipments. A shipment being delivered does not complete an order while other shipment quantities remain outstanding.

### 12.2 Payment attempt state

| Current state | Allowed next state | Conditions |
|---|---|---|
| created | awaiting_customer, pending_provider, failed, cancelled, expired | Provider/method initiation result |
| awaiting_customer | pending_provider, succeeded, failed, cancelled, expired | Verified provider evidence |
| pending_provider | succeeded, failed, expired, under_review | Verified callback or authoritative provider query |
| under_review | succeeded, failed, cancelled | Reconciliation decision with evidence |
| succeeded | none | Refund is a separate lifecycle |
| failed | none | New attempt is created; never overwrite old attempt |
| expired | none | New attempt is created after provider reconciliation |
| cancelled | none | New attempt is created if permitted |

A delayed provider success after local expiry enters reconciliation/under_review. Do not simply revive an expired attempt or oversell stock.

### 12.3 Refund state

| Current state | Allowed next state | Conditions |
|---|---|---|
| requested | pending_approval, approved, rejected, cancelled | Policy and amount eligibility |
| pending_approval | approved, rejected, cancelled | Authorised independent approver |
| approved | submitted_to_provider, cancelled | Recheck balance, approval and provider availability |
| submitted_to_provider | succeeded, failed, under_review | Verified provider result |
| under_review | succeeded, failed, cancelled | Reconciliation with provider evidence |
| failed | none | Reconcile first; create a new controlled attempt if still eligible |
| rejected | none | Terminal decision; appeal/reopen only through a separately authorised review event |
| cancelled | none | Terminal cancellation; preserve approval and cancellation evidence |
| succeeded | none | Immutable successful refund fact |

### 12.4 Return request state

| Current state | Allowed next state | Conditions |
|---|---|---|
| requested | awaiting_customer_evidence, under_review, rejected | Eligibility/policy intake |
| awaiting_customer_evidence | under_review, expired, rejected | Evidence received or request deadline expires under lawful policy |
| under_review | approved_for_collection, approved_for_remedy, rejected | Human decision; statutory rights preserved |
| approved_for_collection | collection_arranged, cancelled | Courier/collection confirmed |
| collection_arranged | received, collection_failed | Actual collection evidence |
| received | inspection_pending | Goods physically received |
| inspection_pending | inspected | Inspection recorded |
| inspected | approved_for_remedy, rejected | Condition and legal policy assessment |
| approved_for_remedy | resolved | Refund/exchange/repair completed and verified |
| resolved | closed | Customer communication and records complete |
| rejected | closed, under_review | Appeal/reopen allowed under policy |
| collection_failed | collection_arranged, under_review, closed | Reattempt or staff resolution |
| expired | none | Reopen only through authorised review |
| cancelled | none | Terminal after an authorised cancellation before collection/receipt; preserve the request and cancellation evidence |

A return request may be cancelled only before physical collection/receipt and only where cancellation is lawful and permitted by the applicable category policy. Cancellation does not erase the request or any statutory customer right.

### 12.5 Purchase order state

| Current state | Allowed next state | Conditions |
|---|---|---|
| draft | submitted_for_approval, cancelled | Complete supplier/item/cost data |
| submitted_for_approval | approved, draft, cancelled | Authorised approver decision |
| approved | sent_to_supplier, cancelled | Recheck supplier/bank/terms and approved values |
| sent_to_supplier | partially_received, fully_received, disputed, cancelled | Supplier confirmation and receipt evidence |
| partially_received | fully_received, disputed, closed | Remaining quantities resolved |
| fully_received | closed, disputed | Reconciliation complete |
| disputed | partially_received, fully_received, cancelled, closed | Documented resolution |
| closed | none | Terminal |
| cancelled | none | Terminal |

Changing a material price, supplier, quantity or bank/payment destination after approval invalidates the prior approval and requires a new approval.

### 12.6 Shipment state

| Current state | Allowed next state | Conditions |
|---|---|---|
| planned | ready_for_pickup, cancelled | Stock allocated and order eligible |
| ready_for_pickup | picked_up, dispatch_failed, cancelled | Courier handover evidence |
| dispatch_failed | planned, ready_for_pickup, cancelled, under_review | No courier handover occurred; retry only after the failure is recorded and dispatch eligibility is rechecked |
| picked_up | in_transit, delivery_attempted, exception | Verified tracking/manual event |
| in_transit | delivery_attempted, delivered, exception, returned_to_sender | Courier event or verified staff evidence |
| delivery_attempted | in_transit, delivered, failed_delivery, returned_to_sender | Attempt outcome |
| exception | in_transit, delivery_attempted, returned_to_sender, under_review | Human/provider resolution |
| under_review | in_transit, delivery_attempted, delivered, returned_to_sender, cancelled | Authorised evidence-backed resolution; no automatic transition from an unverified provider claim |
| failed_delivery | in_transit, returned_to_sender, under_review | Reattempt policy and courier agreement |
| delivered | none | Delivery fact immutable; corrections are appended events |
| returned_to_sender | none | Terminal shipment outcome; new shipment requires new record |
| cancelled | none | Terminal |

The shipment state vocabulary is `planned`, `ready_for_pickup`, `picked_up`, `in_transit`, `delivery_attempted`, `delivered`, `exception`, `failed_delivery`, `dispatch_failed`, `under_review`, `returned_to_sender` and `cancelled`. `delivered`, `returned_to_sender` and `cancelled` are terminal facts; corrections are append-only events and do not rewrite the original shipment history.

### 12.7 Stock reservation state

| Current state | Allowed next state | Conditions |
|---|---|---|
| active | consumed, released, expired | Order/payment/checkout outcome |
| consumed | none | Stock is dispatched through inventory movement workflow |
| released | none | New reservation required |
| expired | none | New reservation required |

A reservation may be extended only through an explicit recorded event and policy. Repeated expiry jobs must be idempotent.

### 12.8 COD remittance state

| Current state | Allowed next state | Conditions |
|---|---|---|
| expected | collected, disputed | Courier reports delivery/cash collection or discrepancy |
| collected | remitted, disputed | Courier remittance evidence |
| remitted | received, disputed | Business bank/cash receipt independently verified |
| received | reconciled, disputed | Expected/collected/remitted/received values match or variance resolved |
| disputed | collected, remitted, received, reconciled | Evidence-backed resolution |
| reconciled | none | Closed financial fact; corrections by adjustment event |

## 13. State-machine implementation requirements

- State values are allow-listed in one shared domain definition and mirrored by database CHECK constraints.
- State transitions are performed only by named server-side domain operations, not generic client PATCH requests.
- Each transition uses a transaction and optimistic concurrency/row locking as appropriate.
- The transition writes the business row, event history, audit event and outbox intent atomically.
- Provider events are mapped to internal states; raw provider status strings are not exposed as internal state enums.
- Repeated/out-of-order events are deduplicated and reconciled without reversing a later verified state.
- Terminal states are immutable except for append-only correction/appeal events explicitly allowed by policy.
- State transition tests include every allowed edge, every forbidden edge and concurrent transition races.


## 14. Canonical lifecycle and projection rules

### 14.1 Reservation and inventory balance projection

- `inventory_movements` is the append-only physical-stock ledger. Reservations do not create physical movement rows.
- `inventory_balances.on_hand` is the projection of physical stock movements; `reserved` is the projection of active reservation-item quantities; `damaged` is the projection of stock designated damaged/unavailable.
- On reservation create: lock the balance row, verify `on_hand - reserved - damaged` is sufficient, insert reservation and items, increment `reserved`, increment `version`.
- On release/expiry: lock the same rows, decrement `reserved` exactly once, mark reservation terminal, append event, increment `version`.
- On dispatch/consumption: in one transaction decrement `on_hand` and `reserved`, append the physical dispatch movement, mark reservation consumed and append event; no separate decrement is allowed later.
- A scheduled reconciliation compares `reserved` with the sum of active reservation items by variant/warehouse. Mismatches alert and enter controlled repair; do not silently overwrite ledger evidence.

### 14.2 Order-level payment and fulfilment projections

- `payment_status` is a projection of verified payment-attempt and COD reconciliation facts. Canonical values: `unpaid`, `pending`, `partially_paid`, `paid`, `due_on_delivery`, `collected_pending_remittance`, `remitted_pending_receipt`, `partially_refunded`, `refunded`, `failed`, `under_review`.
- `fulfilment_status` is a projection of shipment and order-item quantities: `unfulfilled`, `partially_fulfilled`, `fulfilled`, `delivery_in_progress`, `partially_delivered`, `delivered`, `delivery_exception`, `returned_to_sender`.
- Projections are recomputed transactionally from underlying facts and may not be directly edited by customers or ordinary staff.
- A successful payment attempt is not overwritten by a later failed attempt. Multiple attempts remain separate immutable histories; the order projection reflects the net verified amount paid and any refunds.
- Under the currently approved Phase 3 baseline, COD order payment status advances from `due_on_delivery` to `collected_pending_remittance`, then `remitted_pending_receipt`, then `paid` only after verified business receipt and reconciliation. Disputes move it to `under_review`. This is a provisional approved-design baseline, not a conclusion on LTI-001; do not implement COD projection/order-completion semantics until the written professional disposition and owner-approved amendment are complete.

### 14.3 Webhook receipt and payment event lineage

- `webhook_inbox` is the durable receipt and deduplicates the provider delivery by `(provider_key, provider_event_id)`.
- Signature verification and expected merchant/account, amount, currency and reference validation happen before a payment business event is accepted.
- A valid payment event is normalised into one `payment_events` row linked by `webhook_inbox_id`; the inbox is marked processed in the same transaction as the domain event/state transition/outbox write.
- A non-payment event remains an inbox receipt and is routed to its own typed handler; it does not create a `payment_events` row.
- Duplicate receipts are acknowledged idempotently; a repeated or contradictory business event cannot repeat an order/payment transition.
- A provider status query or manual reconciliation must be represented as a separately identified internal reconciliation action with evidence; it must not fabricate a provider webhook receipt.

### 14.4 Goods receipt and procurement reconciliation

- Every receipt line references one purchase-order item and its warehouse.
- Received quantities are accumulated across receipts and cannot exceed ordered quantity unless a separately approved over-delivery exception exists.
- Final inspection reconciles accepted + damaged + rejected to received exactly.
- Only accepted quantity posts a positive physical stock movement. Damaged stock is placed in the damaged/unavailable projection; rejected stock does not enter sellable inventory and is documented for supplier return/credit.
- PO status is derived from cumulative received/accepted quantities and supplier dispute state; a delivered package is not a fully received PO until inspection and quantity reconciliation finish.

### 14.5 Money, currency and rounding

- All monetary columns use exact numeric storage and carry an explicit currency code.
- Currency-specific minor-unit precision and rounding mode are configuration data and are applied at the customer-payable finalisation point.
- Persisted line totals are rounded first using the currency rule; order totals equal the sum of persisted lines and separately rounded tax, delivery and other charges.
- Intermediate unit prices and landed-cost allocations may retain four decimal places. Allocation residuals are assigned deterministically and recorded.
- An order's currency and commercial snapshot are immutable after placement. FX changes apply only to new quotes/orders, never retroactively to confirmed orders.

### 14.6 Completion and closure

- Under the currently approved Phase 3 baseline, `completed` means fulfilment outcome and payment/COD business receipt are verified; it does not mean statutory return/warranty rights are waived. LTI-001 may require a controlled change to this COD completion condition after professional advice and Business Owner approval. Until then, retain the approved baseline and keep COD implementation blocked.
- `closed` means the order's operational reconciliation is complete and any remaining post-sale obligations have their own active case/record owner.
- A return, warranty or complaint remains independently trackable after order completion/closure; no historical order/payment/stock event is deleted or rewritten.


### 14.7 Goods receipt state

| Current state | Allowed next state | Conditions |
|---|---|---|
| in_progress | inspected, disputed | Physical receipt lines recorded; inspection may begin when quantities/evidence are complete |
| inspected | partially_accepted, accepted, disputed | Every line inspection outcome recorded; accepted + damaged + rejected equals received |
| partially_accepted | closed, disputed | Accepted quantities posted; remaining damaged/rejected quantities have documented supplier disposition or claim |
| accepted | closed, disputed | All received units accepted and sellable stock posted; PO reconciliation complete |
| disputed | inspected, partially_accepted, accepted, closed | Authorised human resolves discrepancy with evidence; no silent quantity rewrite |
| closed | none | Terminal; later correction uses a new audited adjustment/claim record |

A goods receipt may not be marked accepted while any received quantity remains unclassified. Rejected quantities do not enter inventory; damaged quantities are segregated and unavailable; accepted quantities are posted once using idempotent inventory movements. Cumulative receipt quantities across all receipts for a purchase-order line must not exceed its approved quantity unless a separately authorised and evidenced over-delivery exception is recorded. Before a receipt enters `inspected`, every received unit must be classified; an in-progress receipt may have unclassified units. A closed receipt is immutable; corrections use a separate audited adjustment or supplier-claim record.

### 14.8 Order payment and fulfilment projection mapping

| Source facts | Order-level projection |
|---|---|
| No successful attempt; no COD due created | unpaid |
| Online attempt created/awaiting/pending provider | pending |
| Verified payments total less than amount due | partially_paid |
| Verified payments cover full payable amount and refunds do not reduce net paid below due | paid |
| COD accepted, not yet collected | due_on_delivery |
| Courier collection verified; remittance not yet verified | collected_pending_remittance |
| Courier remittance verified; business receipt not yet verified | remitted_pending_receipt |
| Verified net paid amount is positive but a refund is pending/partially completed | partially_refunded |
| Full refundable amount successfully returned | refunded |
| All attempts failed/expired and no COD fallback is active | failed |
| Contradictory provider/COD evidence or unresolved variance | under_review |

Fulfilment projection is derived from ordered quantities, shipment item quantities, verified tracking/delivery facts and exceptions. A shipment's delivered event cannot by itself set order payment to paid for COD. The COD mapping in this table is the currently approved Phase 3 baseline only; the LTI-001 proposal to recognise verified authorised courier collection as customer payment discharge remains unapproved and blocked pending written professional advice and owner-approved amendment.

The projection writer is a trusted workflow operation. It records the source event/correlation ID and recalculates under transaction; staff cannot directly edit the projection field.


## Future conditional marketplace-seller, payment collection and settlement requirements (disabled at launch)

No marketplace-seller-facing registration, marketplace-seller product management, marketplace-seller checkout or marketplace-seller payout endpoint/workflow/table is part of the launch implementation. NollyJolly launches as a single-vendor store. This section records future requirements only; it does not approve schema/API changes or implementation.

If the marketplace-seller facility is legally authorised and explicitly activated later:
- Applicants must be Nepal-registered businesses. Verify identity, registration, PAN, VAT where applicable, authorised representative, verified bank account and all other legally required evidence. Maintain review status, evidence references, reviewer, decision and re-verification/expiry controls.
- marketplace sellers propose products and selling prices; the Business Owner approves listings and proposed prices before publication. Marketplace-seller-submitted content is untrusted data and never grants access or approval.
- NollyJolly collects customer payments through merchant arrangements expressly approved for the marketplace-seller model. Existing single-vendor provider accounts must not be presumed sufficient. Keep order payment, marketplace-seller payable, platform commission, refund/chargeback, reserve/hold and payout ledgers distinct and auditable.
- Apply only an agreed, clearly disclosed and legally permissible commission and other contractually agreed adjustments. The six open decisions must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification plus the exact required government registration, listing, licence or authorisation.
- Release net marketplace-seller payout only to the verified marketplace-seller bank account after applicable fulfilment, delivery, return/refund, dispute and reconciliation conditions. Generate marketplace-seller statements with gross amount, discounts/funding, commission, statutory/other deductions, adjustments, net payable and payout evidence.
- Owner controls marketplace-seller admission, listing/price approval, commission terms, suspension, settlement policy and exceptions. Use least privilege, immutable event/evidence history, maker-checker or compensating independent review, reconciliation and dispute workflows.
- Before implementation, obtain Nepal legal/tax/accounting advice and written payment-provider/bank approval; complete government registration/listing/authorisation, marketplace-seller contracts, customer disclosures, privacy terms, product/logistics/consumer obligations, financial controls and end-to-end test specifications. Contracts must not remove NollyJolly's statutory duties or customers' rights.

The future operating model may be legally classified as a marketplace or intermediary. Do not represent the future model as legally exempt based on branding. No activation or implementation is authorised by this design note.


## Owner-decision precedence clarification — DB-017 (23 December 2026)

The sequential-discount wording in §7.1 above is retained as historical context but is superseded as a launch requirement by the later owner clarification recorded in the catalogue design and PR #132. The owner approved only the existence of a promotion stacking-policy field. No permission to combine campaigns, default stacking value, campaign ordering/tie-break, exclusion precedence, intermediate rounding point or below-minimum-margin exception authority is approved. The NPR 1,000 example is not an approved launch calculation. Until the missing policy is explicitly approved, an ambiguous multi-campaign result must not be silently ordered or activated. Existing payable-finalisation rounding rules do not settle intermediate promotion rounding.

This clarification is documentary only; it does not change code, schema or existing historical records.


## DB-011 final owner-policy approval and supersession — 23 December 2026

The Business Owner approved the exact consolidated DB-011 policy now recorded in DECISIONS.md. This later decision supersedes earlier wording that category depth is configurable without a numeric maximum and earlier wording that product URL format, hierarchy bounds or alternative-ranking priority were still awaiting owner policy decisions.

Controlling policy: product URLs use `/products/product-name-ID`; the unique product ID is permanent and independent of product name/category; old product-name URLs permanently redirect to the current canonical URL; category depth is at most three levels including the top-level category; sharing uses the native device/browser share menu with Copy link always available; public product viewing requires no login; unavailable products retain their URL, disable ordering and show the approved pop-up plus persistent status wording; and up to eight in-stock alternatives are ranked by category relevance, then product type or brand relevance, then closest price. If no suitable alternatives exist, link to the main shop page.

Still-open technical specification only: slug normalization/ID representation, redirect status and canonical/chain mechanics, discontinued/fault-withdrawn record retention, API availability-state mapping, multiple-category matching, exact price tolerance and tie-breaking. Do not describe the newly approved policy points as unresolved owner decisions. Tests remain planned/unexecuted. This note does not authorise implementation, migration, professional-gate closure, independent assurance or merge of PR #132.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 2. Published chart versions

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. Checkout and publication concurrency

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Snapshot retention

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 7. Implementation and verification boundary

This policy defines required behaviour, not a specific database storage format, JSON payload structure, transaction implementation or migration. Implementation must demonstrate correct override precedence, immutable versions, complete interpretable snapshots, explicit chart absence, safe concurrent-change handling and retention consistent with the approved order-retention policy. Tests are planned and must be executed before implementation readiness is claimed.

Remaining technical specification and evidence work includes the concrete snapshot representation and serialization, precision/unit encoding, transaction/concurrency implementation and approved order-retention schedule. These are not grounds to weaken the approved customer/order-history behaviour. No tests are represented as executed or passed. No professional advice or independent assurance is claimed.



## DB-012 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-012 policy proposed for review. This approval is recorded append-only and controls over any earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This delivery decision does not approve an NCM integration, API implementation, courier contract, production credentials or launch readiness. All other project gates remain unchanged. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the following promotion policy. This approval supersedes earlier sequential-discount wording as launch policy; earlier wording and examples remain historical only.

### A. Promotion combination
1. Promotions must not automatically combine on the same product or order line.
2. Only one promotion may be applied to an order line.
3. The existence of the `stacking_policy` field does not itself authorise promotion combination.
4. No sequential or additive discount calculation is authorised.

### B. Campaign eligibility and exclusions
1. Every campaign must explicitly identify its eligible products, variants or categories.
2. Explicit exclusions take precedence over inclusions within the same campaign.
3. A product or variant excluded from a campaign must not receive that campaign's discount, even if its category is included.
4. Campaign eligibility must be evaluated against the actual purchased product or variant.

### C. Multiple eligible campaigns
1. If multiple campaigns are eligible for the same order line, use an explicitly configured campaign priority.
2. The highest-priority eligible campaign is applied.
3. Campaign priority must be explicit and auditable.
4. If priorities are missing or tied, no promotion is automatically selected. The conflict must be flagged for resolution.

### D. Discount calculation and rounding
1. Percentage discounts are calculated against the applicable undiscounted selling price.
2. Only the selected campaign's discount is applied.
3. Currency rounding occurs once at the final payable amount using the separately approved currency precision rules.
4. No intermediate sequential-discount rounding is authorised.

### E. Minimum profit margin protection
1. Every promotional price must be checked against the applicable minimum profit margin.
2. A promotional price below the minimum margin must be blocked from automatic activation.
3. No below-minimum-margin exception is authorised under this policy.
4. Any future exception mechanism requires a separate explicit owner decision.

### F. Approval and audit
1. Every promotion requires Business Owner approval before activation.
2. Changes to campaign eligibility, exclusions, priority, discount value or validity require the applicable approval.
3. The system must preserve the campaign, discount, eligibility and price calculation applied to each order.
4. Historical orders must retain the promotion rules and discount actually applied at purchase time.

### G. Technical and implementation boundaries
The following remain separate technical specifications:
- Exact `stacking_policy` values and storage representation.
- Campaign priority representation and conflict handling.
- Product, variant and category matching mechanics.
- Currency precision and rounding implementation.
- Promotion snapshots and historical retrieval.
- API validation and checkout failure behaviour.

This is a documentation policy approval only. It does not authorise implementation, migration or test execution. No test is represented as executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 1 — stacking_policy launch values — 23 December 2026

The Business Owner approved the following exact technical specification for the existing `promotion_campaigns.stacking_policy` field:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, database trigger, application code, test execution/pass, independent assurance or professional-gate closure is claimed or authorised by these documentation approvals. F-12, F-20 and the applicable legal/independent assurance gates remain open. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


## DB-017 remaining-items closure review — 23 December 2026

This is an additive closure-review record. It does not delete or rewrite earlier text. The approved DB-017 owner policy and Technical Decisions 1–10 remain controlling. Older examples, draft schema notes and test descriptions that conflict with those approvals are historical and must not be treated as launch requirements.

### Item-by-item disposition

1. **Typed target references against the actual database engine and primary-key types — OPEN / BLOCKED.** The approved design direction is PostgreSQL through Supabase, with one-to-one typed references, real foreign keys, exact target-type/ID matching, exactly one matching typed reference, transaction-safe enforcement and `ON DELETE RESTRICT`. The actual database project/schema and referenced primary-key definitions are not available for verification. This is a technical verification dependency, not an owner-policy decision. Close only after the actual schema and engine are available and reviewed. No database object or migration has been created.

2. **Final physical schema, columns and constraints — PARTIALLY RECONCILED / OPEN.** The approved logical requirements are settled: `stacking_policy` is required text with launch default/value `exclusive` only; campaign `priority` is a positive signed 32-bit integer (NULL only while draft); target types are product/variant/category with typed references and the approved integrity rules; and each discounted order line requires immutable purchase-time promotion evidence. Existing logical catalogues and dictionary drafts are not executable or final physical DDL. Exact physical table/column representation, key compatibility, evidence storage fields and any implementation-only indexes/constraints remain for coordinated technical design after the actual schema is available. No new owner decision is identified.

3. **Transactions, concurrency and campaign state transitions — REQUIREMENTS SETTLED / IMPLEMENTATION DESIGN OPEN.** The approved outcomes require target and typed-reference creation/validation to be atomic; order-line placement, discount and evidence snapshot to commit consistently; no incomplete order if required evidence cannot be saved; stale checkout quotes to be rejected and refreshed; retries not to duplicate orders, reservations or financial effects; and affected active campaigns to be review-required/suspended with no promotion applied until owner approval of eligibility-affecting catalogue changes. Exact isolation/locking strategy, trigger/event mechanics, conflict handling, retry implementation and physical state representation remain technical design/verification work. No owner decision is pending for the approved outcomes.

4. **API routes and exact request/response schemas — BEHAVIOUR APPROVED / CONTRACT DETAIL OPEN.** Technical Decision 9 controls server-side campaign validation, checkout revalidation, the existing error envelope/status conventions, approved customer messages, no silent fallback and explicit customer acceptance of a refreshed total. Exact route inventory, request/response JSON schemas, field-level validation payloads and route-specific contract details are not fully specified by that decision and remain open technical documentation. Do not infer new routes or payload fields.

5. **Immutable promotion-evidence storage and retrieval — EVIDENCE REQUIREMENTS APPROVED / PHYSICAL REPRESENTATION OPEN.** Technical Decisions 6 and 10 define the per-discounted-line snapshot contents, purchase-time immutability, historical readability independent of live campaign changes, correction-by-separate-traceable-record, unrounded line evidence and authoritative rounded order payable. Exact physical table/column or JSON representation, serialization/versioning, retrieval/read contract and retention mechanics remain technical design work. DB-016 currency precision and rounding mode remain a dependency.

6. **DB-016 currency precision, rounding mode and accounting advice — OPEN / EXTERNAL DEPENDENCY.** DB-017 does not choose currency minor-unit precision or rounding mode. The related DB-016 pricing/accounting decisions and professional advice remain prerequisites. No default, currency-specific value or rounding mode is inferred here.

7. **Stale DB-017 test drafts — DOCUMENTATION RECONCILIATION COMPLETE; EXECUTION BLOCKED.** Existing rows NJ-PRI-017-01 through NJ-PRI-017-05 are retained as historical draft records, not deleted. Their former sequential/stacked/multiple-campaign expectations are superseded and must not be executed or used as launch pass criteria. The replacement acceptance coverage is: (a) only one selected eligible campaign per order line and `exclusive` launch value; (b) explicit positive priority, highest eligible priority, and no application on missing/invalid/tied highest priority; (c) product/variant/direct-category matching and same-campaign exclusion precedence; (d) typed-reference exactness, one-to-one integrity, invalid-reference blocking and delete restriction; (e) eligibility-affecting catalogue change identifies all affected campaigns, suspends/requires review and prevents application until approval; (f) immutable purchase-time evidence per discounted line and failure-safe order placement; (g) exact decimal arithmetic without intermediate rounding or binary floating point; (h) order-level aggregation/one final payable rounding with unrounded line evidence and no unapproved line allocation; (i) administrative API validation and approved error behaviour; and (j) checkout revalidation, refreshed-total customer acceptance, stale-quote handling and idempotent retry. These are planned coverage requirements only; no test is executed or passed. Numeric margin/currency cases remain blocked by DB-016.

8. **Implementation tests and verification — NOT STARTED / DEFERRED.** No implementation is authorised by this documentation review. Tests cannot be represented as executed or passed until the implementation, actual schema, test environment and applicable DB-016 rules are approved and available. All canonical test rows remain planned or blocked.

9. **Margin guardrails and cost/accounting inputs — OPEN / DB-016 DEPENDENCY.** Actual target/minimum margin values, total-cost composition, cost allocation/accounting treatment and related professional advice remain DB-016 matters. DB-017 does not set numeric margins or create an exception path.

### Overall DB-017 disposition

**The DB-017 documentation reconciliation and remaining-items classification are complete.** All ten owner-approved technical decisions and the owner policy are recorded. No further DB-017 owner-policy decision is awaiting approval in this reconciliation. Items 1–6, 8 and 9 remain explicitly open or blocked as classified above; they are not represented as implemented or technically verified. Item 7's stale-draft precedence and replacement coverage are reconciled, while test execution remains blocked.

This permits the documentation review to proceed to DB-018 without falsely closing DB-017's implementation, DB-016 or professional dependencies. Carry these dependencies forward in project-wide readiness tracking. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. No security/RLS review, implementation, migration, trigger, application code, test execution/pass or professional-gate closure is claimed or authorised. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


## DB-018 owner-approved low-stock alert lifecycle policy — 23 December 2026

The Business Owner explicitly approved the following exact low-stock alert lifecycle policy:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This is an owner-approved behaviour policy, not a physical implementation specification. Durable event identity, deduplication/idempotency mechanics, threshold-version representation, reset/re-arm persistence and transaction/concurrency handling remain technical specification work. No database schema, migration, application code, alert delivery integration or tests are authorised or claimed complete or passed by this approval. Existing DB-018 stock-availability, receipt, ledger, discrepancy and replenishment requirements remain in force; unresolved DB-018 decisions and implementation dependencies remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 owner-approved stock control, discrepancy, replenishment and evidence policies — 23 December 2026

The Business Owner explicitly approved the following four policy sections in full:

### A. Stock ledger and balance reconciliation
1. The append-only inventory movement ledger is the authoritative record of physical stock changes.
2. `inventory_balances` is a derived projection, not an independently editable source of truth.
3. Every physical stock change must have one traceable movement and source reference.
4. Ledger movements and balance updates must commit atomically.
5. Reconciliation must compare projected balances against the ledger and active reservations.
6. A discrepancy must be flagged and investigated; the system must never silently overwrite ledger history or invent a balancing movement.

### B. Stocktake and discrepancy handling
1. Every stocktake preserves the system quantity, physical counted quantity, variance, warehouse, variant, count time and responsible person.
2. A variance requires investigation and, where appropriate, a documented recount.
3. No stocktake variance automatically changes sellable stock.
4. A stock adjustment requires explicit Business Owner approval before posting.
5. An approved adjustment creates a separate, auditable, idempotent inventory movement.
6. Original count and discrepancy evidence must remain preserved.
7. Disputed receipts and stock discrepancies remain unresolved until an authorised human records a decision and supporting evidence.

### C. Replenishment and purchase-order authority
1. Replenishment recommendations are advisory only.
2. A recommendation must not create a supplier commitment or send a purchase order.
3. Every purchase order requires explicit Business Owner approval before it is sent.
4. The approved supplier, variants, quantities, costs, currency and expected delivery details must be recorded.
5. The supplier send/acceptance event must be recorded separately from owner approval.
6. No automatic purchase order, supplier acceptance or payment is permitted.

### D. Supplier, import and landed-cost evidence
1. Maintain traceable supplier identity and verification records.
2. Preserve purchase orders, supplier invoices, dispatch evidence, goods receipts and supplier discrepancy/credit claims.
3. Preserve relevant freight, customs, insurance, tax and other landed-cost evidence.
4. Do not treat receipt of goods as proof of payment, ownership transfer or completed customs clearance.
5. Supplier commitments and payments remain subject to the unresolved Nepal legal, import/title/customs and accounting requirements.
6. No implementation may assume an importer-of-record, title-transfer or tax treatment that has not been professionally verified.

### DB-018 remaining technical and external dependencies
The four approved sections establish owner policy; they do not complete physical implementation design. The following remain open for separate technical specification and verification: durable stock movement identity and source references; balance rebuild and ledger reconciliation algorithm; discrepancy detection and repair workflow; stocktake cut-off, concurrent movements and recount handling; adjustment approval evidence, transaction boundaries and idempotency; reservation concurrency, expiry and no-overselling verification; transfer movement linkage and in-transit treatment; low-stock event identity, deduplication, threshold-versioning, persistent re-arm state and transaction/concurrency handling; receipt-state enforcement and atomic accepted-stock posting; replenishment calculation and approval workflow; and supplier/import evidence storage, retention and retrieval.

External dependencies remain open: qualified Nepal legal advice on importer-of-record, title transfer, customs and applicable permits; accountant advice on invoices, tax, landed costs and accounting treatment; and supplier/freight-provider verification. LTI-005 and applicable professional gates remain open. A purchase order, goods receipt or landed-cost record does not itself resolve those dependencies.

### DB-018 test and implementation status
The approved policies provide expected outcomes for future coverage of ledger/projection reconciliation, stocktake variances, approved adjustments, reservation and transfer integrity, receipt idempotency, alert lifecycle, replenishment approval and supplier evidence. Existing test IDs and historical descriptions are retained; this addendum does not claim any test executed or passed. NJ-INV-018-05 and NJ-INV-018-07 may now be specified against the approved alert lifecycle policy, but their durable event/deduplication and concurrency mechanics remain technical prerequisites. NJ-BIZ-005-03 remains in force and is not replaced by DB-018 cases. All canonical test rows remain planned or blocked until implementation is separately authorised and evidence is produced.

This is documentation-level owner approval only. It does not authorise or claim database schema changes, migrations, application code, alert integrations, test execution, independent assurance or professional-gate closure. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 1 — stock ledger, balance projection and stocktake reconciliation — approved 23 December 2026

The Business Owner explicitly approved the following technical behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

#### Approval boundary
This is a technical-behaviour decision only. It does not authorise automatic PO creation or supplier commitments, automatic supplier acceptance, automatic payments, supplier API integration, database migrations, application implementation, test execution or claims of passing tests. Existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, test execution, independent assurance or professional-gate closure is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — exact approved 71-point wording

Approved by the Business Owner on 23 December 2026. The following is the complete proposal approved, preserved verbatim.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

This proposal connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. Its central rule is that a replenishment recommendation is advisory; it cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

### A. Replenishment calculation inputs

* Every replenishment recommendation must identify the product variant and destination warehouse.

* Calculations must use the approved available-stock definition:

\\text{Available Stock}=\\text{On Hand}-\\text{Reserved}-\\text{Damaged}

* Stock already in transit must not be treated as available physical stock.

* Confirmed outstanding purchase-order quantities and incoming transfers must be recorded separately from available stock.

* The calculation must distinguish confirmed incoming quantities from proposed, unapproved or disputed purchases.

* Replenishment settings must support an explicitly configured minimum stock level, target stock level and safety-stock quantity.

* Supplier lead time must be an explicit input supported by recorded supplier information.

* Missing or unverified lead-time information must be flagged; the system must not invent a value.

* Replenishment calculations must preserve the input values, their sources and the calculation timestamp.

* Each recommendation must identify the calculation rule or configuration version used.

### B. Recommendation calculation and generation

* Recommendations must be generated independently for each applicable variant and warehouse.

* The recommended quantity must account for available stock, target stock, safety stock and confirmed incoming quantities.

* Outstanding purchase-order quantities must not be counted twice.

* Incoming warehouse transfers must not be counted twice.

* Damaged, rejected, disputed and quarantined quantities must not be treated as available stock.

* Recommendations must respect configured minimum order quantities and supplier ordering constraints where verified.

* Pack sizes and ordering multiples must be respected where applicable.

* If required inputs are missing, inconsistent or unverified, the recommendation must be flagged for human review rather than presented as reliable.

* A recommendation must preserve its calculation inputs, resulting quantity, assumptions, exceptions and timestamp.

* Recommendation generation must not create a purchase order or supplier commitment.

### C. Recommendation lifecycle and recalculation

* Every recommendation must have a unique, durable identity.

* Recommendation states must distinguish at least:

* Draft

* Pending owner review

* Approved

* Rejected

* Superseded

* Expired

* Recalculation must create a new recommendation version or record linked to the original; it must not silently overwrite historical recommendations.

* A material change in available stock, incoming quantities, supplier lead time or replenishment settings must trigger recalculation or flag the recommendation as potentially outdated.

* An approved recommendation must not automatically remain valid when its underlying quantities or assumptions materially change.

* An outdated approved recommendation must require renewed Business Owner review before it can be used to create a purchase order.

* Duplicate recommendation generation for the same calculation inputs and applicable calculation period must be detected.

* Repeated requests or retries must not create duplicate recommendations.

* Recommendation history must remain auditable, including superseded and rejected recommendations.

### D. Business Owner approval

* Every purchase-order proposal requires explicit Business Owner approval before purchase-order creation or supplier commitment.

* Approval must identify the exact recommendation version and quantities being approved.

* Approval evidence must record the approving person, decision, timestamp, approved supplier, variants, quantities, costs and currency.

* Approval must also identify the applicable expected delivery details and any exceptions.

* Approval of a replenishment recommendation alone must not be interpreted as supplier acceptance or payment approval.

* Changes to supplier, quantity, cost, currency, destination warehouse or other material purchase terms after approval require renewed approval.

* Staff or automated processes cannot approve their own unauthorised purchase commitments.

* Rejected recommendations must preserve the rejection reason and cannot be converted into purchase orders without a new approval.

### E. Purchase-order creation and supplier communication

* A purchase order may be created only from an explicitly approved recommendation or separately approved purchasing decision.

* Each purchase order must have a unique, durable identity and reference its approval evidence.

* The purchase order must preserve the approved supplier, product variants, quantities, unit costs, currency, destination warehouse and expected delivery details.

* Purchase-order creation must be idempotent; retries must not create duplicate purchase orders.

* Purchase-order creation must not itself imply supplier acceptance.

* Supplier communication must be a separate recorded action.

* Sending a purchase order to a supplier must use the approved purchase-order version and must not silently alter approved terms.

* Supplier submission attempts must have durable identities and retry protection.

* Supplier responses must be recorded separately as accepted, rejected, partially accepted or awaiting response.

* Supplier acceptance must preserve the supplier's response evidence and timestamp.

* Supplier acceptance of different quantities, costs or terms from those approved must require Business Owner review and renewed approval before the revised commitment is accepted.

* A supplier's silence or failure to respond must not be interpreted as acceptance.

* No automated supplier commitment, purchase-order dispatch or payment is authorised by replenishment recommendation generation.

### F. Changes, cancellation and exception handling

* Changes to an approved but unsent purchase order require renewed approval before submission.

* Changes to a purchase order already sent to a supplier must preserve the original version and supplier communication history.

* Cancellation requests must be recorded separately from supplier-confirmed cancellation.

* A supplier's cancellation or amendment response must be retained as evidence.

* A purchase order must not be marked cancelled merely because an internal cancellation request was created.

* Partial supplier acceptance must preserve accepted and outstanding quantities separately.

* Exceptions involving over-delivery, price differences, unavailable products or delivery delays must be escalated for human decision.

* Failed or retried operations must not create duplicate purchase orders, supplier messages or approvals.

* All material actions must retain actor, timestamp, reason, previous state, new state and supporting evidence.

### G. Reconciliation and audit

* Replenishment recommendations must be reconcilable against the stock ledger, balance projections, active reservations, warehouse transfers and outstanding purchase orders.

* Purchase-order quantities must reconcile against subsequent goods receipts under the already approved DB-018 receipt lifecycle.

* Supplier acceptance and goods receipt must remain separate business events.

* Discrepancies must create durable records and require investigation.

* Reconciliation must not silently change purchase orders, stock balances or supplier commitments.

* Historical recommendations, approvals, purchase orders, supplier communications and receipts must remain traceable.

### H. Technical boundaries

* Recommendation calculation, approval, purchase-order creation and supplier communication must be separate operations with explicit state transitions.

* All operations must support durable identities and idempotency under retries and concurrent processing.

* Concurrent approvals and purchase-order creation must not result in duplicate supplier commitments.

* Calculation precision and quantity representation must be compatible with the verified product units and approved currency-handling rules.

* The physical schema, database constraints, indexes, transaction isolation, locking, scheduling, API contracts and supplier integration design remain subject to verification against the actual database engine, existing schema and supplier capabilities.

* Supplier integration must not be assumed available or operational until the supplier's supported communication method and credentials are verified.

### Approval boundary

This decision defines technical behaviour only.

It does not authorise:

* Automatic purchase-order creation or supplier commitments.

* Automatic supplier acceptance.

* Automatic payments.

* Supplier API integration.

* Database migrations or application implementation.

* Test execution or claims of passing tests.

The existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

### DB-018 Technical Decision 6 — supplier and import evidence storage, retention, retrieval and traceability

Approved by the Business Owner on 23 December 2026, all 82 points, as written.

This decision defines how NollyJolly preserves and retrieves evidence supporting supplier verification, purchase orders, dispatches, goods receipts, import/customs processes, supplier claims and landed costs. Evidence must be traceable, protected against silent alteration, and independently retrievable throughout its approved retention period. Recording a document does not establish that its contents are genuine, legally sufficient, or professionally verified.

### A. Evidence identity and classification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### B. Evidence provenance and verification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### C. Document integrity, versions and preservation

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Business relationship and traceability

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### E. Import, customs and landed-cost safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Retention, legal holds and disposal

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### G. Retrieval, access and disclosure

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### H. Audit, reconciliation and operational safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### I. Technical boundaries

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Approval boundary

This decision defines technical behaviour only. It does not authorise a particular evidence-storage provider or production storage configuration; any database schema, migration, application implementation or automated retention/deletion job; supplier, customs, tax, freight or government portal integration; a specific legal retention period or disposal schedule; a legal conclusion on importer-of-record, ownership/title transfer, customs clearance, permits or tax treatment; an accounting conclusion on invoice sufficiency, landed-cost allocation, tax recognition or cost treatment; changes to security/RLS policies or claims of independent security assurance; test execution or claims of passing tests.

Existing Nepal legal, accounting, supplier-verification, import/title/customs and independent-assurance dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, retention automation, test execution or assurance is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

## DB-018 remaining-items closure review and superseding status clarification — 23 December 2026

The Business Owner approved this closure classification on 23 December 2026. DB-018 owner-policy reconciliation is complete for the six approved policy/technical decisions TD1–TD6. This is not a declaration that DB-018 physical technical design, implementation, testing, professional advice or independent assurance is complete.

### 1. Owner-policy disposition

The following subjects are resolved at owner-policy level: (a) append-only stock ledger, balance projection and stocktake reconciliation; (b) low-stock alert crossing, event identity, deduplication and re-arm policy; (c) goods receipt lifecycle, quantity classification and accepted-only idempotent stock posting; (d) reservations, consumption, expiry and warehouse transfers; (e) replenishment recommendations, explicit purchase-order approval and supplier communication; and (f) supplier/import evidence identity, provenance, integrity, versioning, business traceability, retention controls, retrieval and audit behaviour.

No additional owner-policy decision is currently identified as necessary to define the approved DB-018 behaviour. These decisions do not approve a physical schema, storage provider, application implementation, integration, test execution or production deployment.

### 2. Remaining technical specifications and classifications

The following items remain open or blocked and must not be represented as implemented or verified:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.
