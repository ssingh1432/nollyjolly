# DB-042 and DB-043 — delivery delay and confirmation source inventory

**Status:** Partial source crosswalk only; not approval of detailed workflows or implementation authority.

## DB-042 — delivery delays

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of automated delay detection and notification, reliable revised estimates, staff escalation for serious cases and resolution tracking through delivery.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §7 provides shipment records; these do not establish courier event quality or a reliable ETA method.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M1; source verified, approval evidence missing. History §7.42/§9, Workflows §§2,8, Dictionary §7, API §§7,10 and BIZ-010/014 are supporting references.
- Outstanding: provider event availability and quality, ETA inputs, owner-defined delay thresholds, update rules and serious-case escalation targets. Do not promise a revised ETA without reliable evidence.

## DB-043 — delivery confirmation

- [Decision history](PHASE_3_DECISION_HISTORY.md) §9 records Business Owner approval of courier evidence or authorised proof where supported, customer notification and problem reporting, and staff escalation for missing or disputed proof.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §7 provides shipment records; this is not evidence of a specific courier's proof capability or an approved retention policy.
- [Decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) records L1 / M1; source unclear, approval evidence missing. History §7.43/§9, Workflows §§2,12.6, Dictionary §7, Domain Model §7, API §7 and BIZ-010 are supporting references.
- Outstanding: acceptable evidence types, courier support, owner escalation rules, missing or disputed proof handling, and legal/privacy and retention review. No proof method or detailed workflow is approved by this inventory.

## Limits

Historical business approval does not establish detailed workflow approval or provider capability. No classification, gate, evidence count, marketplace tag or scope is changed. No coding or Phase 4 design is authorised. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
