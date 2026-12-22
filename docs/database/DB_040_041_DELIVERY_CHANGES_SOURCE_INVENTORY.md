# DB-040 and DB-041 — delivery change source inventory

**Status:** Partial source crosswalk only; not approval of detailed workflows or implementation authority.

## DB-040 — delivery address changes

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of self-service before dispatch with delivery-area, courier and charge validation; staff/courier escalation for exceptions and post-dispatch requests.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §§4 and 16 provides customer and order-control records. These are not evidence of an approved change cut-off or a courier's ability to reroute a shipment.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M1. Source verification is partial and approval evidence is missing. Preserve order-time address snapshots; do not infer a right to change an already dispatched delivery.
- Outstanding: owner-defined cut-offs, exception handling, serviceability and charge revalidation, courier capability and evidence. No detailed workflow or release gate is approved here.

## DB-041 — delivery date and time changes

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of pre-dispatch self-service selection with capacity, courier, location and charge validation, with staff escalation for exceptions.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §§7 and 16 includes shipment and delivery-rate records. These do not establish a complete slot/capacity model or confirmed courier scheduling capability.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L2 / M1. The timing classification is not a legal gate; source evidence remains unclear and approval evidence is missing.
- Outstanding: operating days, cut-offs, capacity, customer-change rules, provider capability and charges. Do not promise a slot until the relevant rules and availability are verified.

## Limits

Historical business approval does not establish detailed workflow approval or provider capability. No classification, gate, evidence count, marketplace tag or scope is changed. No coding or Phase 4 design is authorised. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
