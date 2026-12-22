# DB-029 and DB-031 — registration and address source inventory

**Status:** Partial documentation crosswalk; not approval or implementation authority.
**Scope:** DB-029 and DB-031 only. Other customer-account and privacy decisions are not reconciled by this document.

## Method and limits

Apply [classification rules](DB_DECISION_CLASSIFICATION_RULES.md) and the [decision register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md). Historical owner selection is not legal, provider or implementation approval. The source-verified label in the register does not mean all detailed design or external evidence is complete. No release class, gate, marketplace tag or evidence count is changed here.

## DB-029 — customer registration and profile completion

- Historical decision: [Phase 3 decision history](PHASE_3_DECISION_HISTORY.md) §§7.29 and 9. Owner approved Option 4 on 16 December 2026; detailed fields, validation, retention and legal review pending.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §2: profiles and customer_profiles provide display/contact fields and marketing consent state; the latter defaults to unknown. These are not a complete approved registration field inventory.
- [Domain model](DOMAIN_MODEL.md) §4.3: guest orders remain valid without a registered profile; order-time information is distinct from an account profile.
- Register: L1 / M1; legal gate; source verified, approval evidence missing. BIZ-006/020 are supporting requirement references, not independent legal approval.
- Outstanding: field-by-field purpose, required versus optional collection, consent evidence and withdrawal, correction, retention, order snapshot handling and legal review. No new fields or retention periods approved here.

## DB-031 — saved delivery addresses and map pins

- Historical decision: [Phase 3 decision history](PHASE_3_DECISION_HISTORY.md) §§7.31 and 9. Owner approved Option 4 plus map pin on 16 December 2026; provider, Nepal coverage, delivery-zone validation and detailed schema pending.
- [Core commerce data dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §4: customer_addresses includes label, recipient, phone, address fields, nullable coordinates, delivery instructions and one default per customer. checkout_sessions includes a server-validated delivery snapshot. This is a design reference, not proof of map provider capability.
- Register: L1 / M1; legal, security and provider/bank gates; source verified, approval evidence missing. BIZ-006 is a supporting requirement reference.
- Outstanding: provider selection and coverage, accuracy, cost, delivery-zone rules, optional device-location consent, manual-entry fallback and handling of precise location. No provider, coordinate collection policy or delivery-zone rule is approved by this inventory.

## Next review

Reconcile the remaining related decisions separately; retain their existing statuses. Do not infer that this crosswalk closes legal, provider, privacy or other gates. No coding, Phase 4 design or marketplace scope amendment is authorized. F-12 and F-20 remain open; LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and the required owner-approved design amendment.
