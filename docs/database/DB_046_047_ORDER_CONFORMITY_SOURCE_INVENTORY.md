# DB-046 and DB-047 — order conformity source inventory

**Status:** Partial source crosswalk only; not approval of detailed workflows or implementation authority.

## DB-046 — wrong product or variant received

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of online reporting, optional evidence, order-versus-dispatch checks, staff investigation and authorised correct-item replacement or refund.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M2, source verified and approval evidence missing. History §7.46/§9, Workflows §§2,6,12, Dictionary order-item/variant/return records, API §§7,9,13 and BIZ-008/011 are supporting references.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) provides order-item, variant and return records. Preserve immutable order-time variant snapshots; these records do not establish a complete pick/pack evidence or replacement workflow.
- Outstanding: order-snapshot versus dispatch evidence, SKU/barcode coverage, return/quarantine disposition, replacement confirmation and lawful remedy/price-difference rules. M2 requires seller/listing ownership and seller-aware attribution of errors, returns and financial remedies.

## DB-047 — delivered quantity shortage

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of online reporting, ordered-versus-dispatched quantity checks, staff investigation and authorised missing-quantity delivery or refund.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M2, source verified and approval evidence missing. History §7.47/§9, Workflows §§2,6,12, Dictionary order-item/shipment/refund records, API §§7,9,13 and BIZ-008/011 are supporting references.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) provides order-item, shipment and refund records. These do not establish complete quantity reconciliation or approved accounting treatment.
- Outstanding: quantity-level reconciliation, split-shipment rules, duplicate-remedy prevention, partial-refund allocation, parcel weight/scan availability, courier claims and owner-approved escalation and evidence defaults. M2 requires seller/item/shipment attribution and seller/platform allocation of remedy costs.

## Limits

Historical business approval does not establish detailed workflow approval, legal compliance or provider capability. No classification, gate, evidence count, marketplace tag or scope is changed. No coding or Phase 4 design is authorised. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
