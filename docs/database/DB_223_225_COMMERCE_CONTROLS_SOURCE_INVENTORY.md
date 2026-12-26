> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# DB-223–225: Inventory, pricing and promotions

## Scope and evidence

Documentation-only inventory under PR #61 rules. Sources: [release and marketplace impact register](DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md) and [historical decision log](PHASE_3_DECISION_HISTORY.md). Grouped traceability is not individual design or approval evidence. Source unclear; approval evidence missing for each row. No historical approval status changed.

| ID | Classification | Gates | Marketplace | Evidence to obtain |
| --- | --- | --- | --- | --- |
| DB-223 | L1 | owner decision | M2 | Stock ownership, availability, reservation and oversell prevention rules. |
| DB-224 | L1 | tax/accounting, owner decision | M2 | Price approval, effective dates, cost evidence and order-price treatment. |
| DB-225 | L1 | legal, tax/accounting, owner decision | M2 | Coupon eligibility, limits, funding, margin and promotion terms. |

## Boundaries

- DB-223: accurate server-side inventory states, checkout revalidation, atomic reservation and oversell prevention are foundational. Back-in-stock alerts and capped preorders are optional extensions, not confirmed supply. Marketplace requires seller-specific stock ownership and fulfilment commitments.
- DB-224: verified cost inputs, effective-dated price history, authorised approval, immutable order-price snapshots and customer confirmation of checkout price changes are foundational. AI recommendations are optional, not autonomous pricing authority. Marketplace requires seller-specific cost, commission and price-authority separation.
- DB-225: basic owner-approved coupons/offers with server-side eligibility, limits, clear terms and immutable order snapshots are reasonable initial capabilities, subject to margin and legal checks. AI campaign optimisation is future. Marketplace promotions require seller/platform funding, commission-base and approval rules.

## Status

Three related decisions inventoried: L1 3; M2 3. This is not approval or completion of individual source verification. No release, marketplace activation, design amendment, implementation or testing is authorized. Existing open findings F-12 and F-20, LTI-001/LTI-004, and the COD deferral remain unchanged. Phase 4 has not started.
