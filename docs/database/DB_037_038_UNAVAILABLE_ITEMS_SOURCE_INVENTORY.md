# DB-037 and DB-038 — unavailable order item source inventory

**Status:** Partial source crosswalk only; not approval of detailed workflows or implementation authority.

## DB-037 — unavailable items in an order

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records the Business Owner's Option 4 approval: separate available and unavailable lines, notify the customer and obtain their explicit choice to wait, remove or cancel affected items; recalculate fulfilment, charges and payment consequences with confirmation and audit history.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) provides order, order-line, inventory and shipment records as source material. These records do not establish a complete exception state machine, response deadline or customer choice workflow.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) is the source for release and marketplace impact classification; verify its row and supporting evidence before any change.
- Outstanding: availability states, response windows, split-shipment rules, customer confirmation and detailed financial workflows. Do not infer automatic cancellation or a customer choice from silence.

## DB-038 — unavailability after payment

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records the Business Owner's Option 4 approval: offer refund, wait for restock or a customer-approved alternative; disclose deadlines and price differences, obtain approval before substitution or extra charge, route refunds through authorised approval and maintain consistent auditable records.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) provides order, payment, refund and inventory records as source material. Their existence does not establish provider capabilities, refund timing or an approved accounting treatment.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) is the source for release and marketplace impact classification; verify its row and supporting evidence before any change.
- Outstanding: deadlines, refund/accounting rules, provider handling, stock adjustments and detailed workflow pending legal/accounting verification. No automatic refund, substitution or additional charge is authorised by this inventory.

## Limits

Historical business approval does not replace written Nepal professional legal/accounting advice. This inventory changes no classification, gate, evidence count, marketplace tag or scope. No coding or Phase 4 design is authorised. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
