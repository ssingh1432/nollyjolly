> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# DB-218–222: Customer location, history and communications

## Scope and evidence

Documentation-only source inventory under PR #61 classification rules. The [release and marketplace impact register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) identifies the historical entries; the [decision history](PHASE_3_DECISION_HISTORY.md) is the historical source. The register's grouped traceability is not individual design or approval evidence. Source unclear; approval evidence missing for each row. No historical approval status is changed.

| ID | Classification | Gates | Marketplace | Evidence to obtain |
| --- | --- | --- | --- | --- |
| DB-218 | L1 | legal, provider/bank, owner decision | M1 | Validate address and map provider terms, location consent and delivery-zone rules; no continuous location tracking. |
| DB-219 | L1 | legal, owner decision | M1 | Define customer history scope, retention and seller/platform attribution; personal insights remain optional. |
| DB-220 | L1 | legal, provider/bank, owner decision | M1 | Define essential versus promotional communications, consent and preferences; validate channel availability and Nepal requirements. |
| DB-221 | L1 | legal, owner decision | M1 | Define essential versus non-urgent communication rules, preferences and frequency limits. |
| DB-222 | L2 | legal, owner decision | M1 | Validate lawful contact basis, opt-out, frequency and stock/price freshness for cart reminders. |

## Boundaries

- DB-218: manual address entry, customer-confirmed map pin and server-validated delivery-zone/serviceability checks are the initial journey. Continuous/background GPS is prohibited; advanced location-aware services are optional. Marketplace delivery responsibility and seller/warehouse coverage require later extension.
- DB-219: customers' own order, payment, delivery, return and refund history is core. Personal spending analytics and AI reorder insights are optional. Marketplace views must preserve purchaser privacy and distinguish seller/platform responsibilities.
- DB-220: essential order, payment, delivery and security notifications with recorded language/channel preferences support core operations. Promotional messaging is separately consent-controlled. Verify provider availability and Nepal telecommunications/privacy requirements; clarify marketplace sender and responsibility.
- DB-221: preference handling, deduplication, quiet hours for non-urgent messages and opt-out enforcement are required safeguards. Advanced optimisation and personalised digests are later; marketplace channel and consent boundaries remain to be defined.
- DB-222: abandoned-cart promotional reminders are not essential checkout. Require lawful contact basis/consent, frequency caps, opt-out, identity protection and current stock/price revalidation; marketplace campaigns need seller attribution and funding rules.

## Status

Five related decisions inventoried: L1 4, L2 1; M1 5. This is not approval or completion of individual source verification. No release, marketplace activation, design amendment, implementation or testing is authorized. Existing open findings F-12 and F-20, LTI-001/LTI-004, and the COD deferral remain unchanged. Phase 4 has not started.
