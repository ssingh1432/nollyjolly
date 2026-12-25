# NollyJolly: Phase 10 Security Reconciliation

**Status:** Documentation check; not a security assessment or test. No implementation is authorised.
**Date:** 25 December 2026

## 1. Result by decision

| Decision | Security effect | Action |
|---|---|---|
| D-015 sign-in | New providers and long customer sessions | TH-18, TH-19, retention row |
| D-016 installed web app | Data cached on devices | TH-22 |
| D-017, D-018 storefront | Public content, share links, alerts | TH-21, retention rows |
| D-019 orders and returns | Guest access already covered by TH-01 | No change |
| D-020 payments | Card and transfer fraud | TH-20 |
| D-021 delivery | Courier status is not proof of money; covered by TH-07 | No change |
| D-022 working days | None | No change |
| D-023 second owner login | Two accounts with full authority; older documents said otherwise | TH-17; Access Control, Responsibility Matrix, Test Strategy and Data Governance amended |

## 2. Owner answers, 25 December 2026 (D-024)

| Question | Why it matters | Accepted |
|---|---|---|
| Lost or stolen owner login | Phase 9 section 7 needs the other owner to approve access changes, so a locked-out owner cannot approve their own recovery | Either owner may disable the other's login at once; restoring it follows a documented recovery check |
| Scope of D-023 outside the dashboard | Risk acceptance, restarting sales after an incident, production releases and legal decisions still name the Business Owner | Leave these with the Business Owner |

## 3. Unchanged

LTI-001 to LTI-007, F-12 and F-20 keep their status. Threat model tests TH-01 to TH-22 have not been run.
