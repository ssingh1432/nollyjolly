> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# DB-226–230: Customer experience extensions

## Scope and evidence

Documentation-only inventory under PR #61 rules. Sources: [release and marketplace impact register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) and [historical decision log](PHASE_3_DECISION_HISTORY.md). Grouped traceability is not individual design or approval evidence. Source unclear; approval evidence missing for each row. No historical approval status changed.

| ID | Classification | Gates | Marketplace | Evidence to obtain |
| --- | --- | --- | --- | --- |
| DB-226 | L2 | legal, owner decision | M2 | Review moderation, appeals, content rights, disclosures and consumer obligations. |
| DB-227 | F | legal, owner decision | M2 | Human oversight, source evidence and escalation for future AI answers; distinguish human-authored Q&A. |
| DB-228 | L2 | legal, owner decision | M2 | Comparable attributes, variants, freshness, accessibility and sponsored placement disclosure. |
| DB-229 | L2 | legal, owner decision | M2 | List sharing, consent, alert preferences and discontinued-product handling. |
| DB-230 | L2 | legal, tax/accounting, provider/bank, owner decision | M2 | Gift-order privacy, recipient details, tax, delivery, returns and seller liability; distinguish DB-211 stored value. |

## Boundaries

- DB-226: defer the complete reviews platform until moderation, privacy, content rights, retention and Nepal consumer/advertising requirements are validated. AI summaries remain optional; disputed or high-impact moderation requires authorised human review. Marketplace reviews need seller/platform attribution.
- DB-227: F applies to AI-generated answers, not the separate basic human-authored/moderated BIZ-015 L2 candidate. Essential human support remains in scope. Future AI answers require approved fresh sources, uncertainty handling, escalation, privacy-safe visibility, prompt-injection resistance, audit history and human control. Marketplace answers require seller/product attribution.
- DB-228: comparison is a later enhancement. Category attributes, units, missing data, variants, price/stock freshness, accessibility and fair ranking need design. AI explanations require approved evidence; sponsored placement must be disclosed.
- DB-229: wishlists and opt-in alerts are later features. Guest/account merge, revocable sharing, consent, alert suppression and freshness need design. Wishlists must not trigger purchases; marketplace seller attribution and communication boundaries remain open.
- DB-230: gift wrapping, messages, price-free receipts and separate recipient delivery details are later enhancements. Validate permissions, privacy, invoice/tax treatment, delivery, charges, returns/refunds and snapshots. Reuse DB-211 stored-value governance without duplicating it; marketplace fulfilment, liability and settlement remain open.

## Status

Five decisions inventoried: L2 4, F 1; M2 5. This completes the numbered inventory through DB-230, not individual source verification or approval. Earlier outstanding verification gaps remain open. No release, marketplace activation, design amendment, implementation or testing is authorized. F-12 and F-20, LTI-001/LTI-004 and the COD deferral remain unchanged. Phase 4 has not started.
