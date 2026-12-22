# DB-035 and DB-036 — financial document source inventory

**Status:** Partial source crosswalk only; not legal/accounting approval or implementation authority.

## DB-035 — order invoices and receipts delivery

- [Decision history](PHASE_3_DECISION_HISTORY.md) §§7.35 and 9 records the Business Owner's Option 4 approval on 16 December 2026: order-specific invoice/receipt by email and order-page download, and WhatsApp where consent and availability permit; track channel outcomes and preserve accounting history.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §16 defines order_documents, including document type, number, state, object reference, currency, totals snapshot and issue time. Numbering and tax fields remain subject to Nepal accountant/legal approval. This is not proof of delivery-channel capability.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M1, legal, tax/accounting and provider/bank gates, source unclear and approval evidence missing. BIZ-009/012 are supporting references, not legal approval.
- Outstanding: document type, issuer, issue trigger, numbering, tax treatment, COD receipt role, credit notes, retention and channel provider evidence. LTI-004 remains open.

## DB-036 — multi-shipment invoicing and fulfilment documents

- [Decision history](PHASE_3_DECISION_HISTORY.md) §§7.36 and 9 records Option 4 approval on 16 December 2026: one parent order, financial documents at order or shipment level as verified accounting rules and actual supply arrangements require; distinguish fulfilment documents and reconcile quantities and totals.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §§6–7 and 16 contains order, shipment and order document records. The order_documents order_id links a document to its parent order; this does not establish a shipment-level document relationship or an approved grouping rule.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M1, legal and tax/accounting gates, source unclear and approval evidence missing. BIZ-008/009 are supporting references.
- Outstanding: accountant confirmation of document grouping, issue timing, tax treatment and shipment linkage; reconcile quantities and totals without duplicate or premature invoices. No invoice grouping is selected by this inventory.

## Limits

Historical business approval does not replace written Nepal professional legal/accounting advice. No classification, gate, evidence count, marketplace tag or scope is changed. No coding or Phase 4 design is authorised. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
