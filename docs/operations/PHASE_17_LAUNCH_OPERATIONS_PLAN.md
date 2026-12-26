# NollyJolly: Phase 17 Launch and Operations Plan

**Status:** Owner choices recorded; proposed defaults await acceptance. Plan only. No launch, deployment or implementation is authorised.
**Date:** 26 December 2026
**Builds on:** [Runbook](RUNBOOK.md), [Release Readiness](RELEASE_READINESS.md), [Incident Response](INCIDENT_RESPONSE.md), Phase 15 and 16. Their checklists still apply and are not repeated here.

## 1. Owner choices, 26 December 2026 (D-031)

| Topic | Choice |
|---|---|
| Restoring a disabled owner login | In person with ID |
| Saturday packing | Punam |
| Festivals | Public launch well away from Dashain and Tihar |
| Business review | Weekly for 3 months, then monthly |

## 2. Path to launch

1. Business registration, PAN/VAT, business bank account.
2. Legal advice on the open questions.
3. Build and test (Phase 16), only after implementation is authorised.
4. Security test, any required audit, then e-commerce listing.
5. Payment and courier approvals.
6. Recorded go or no-go by the Business Owner.
7. Two-week friends-and-family pilot, then a second go or no-go before public launch.

No date is set.

## 3. Restoring a disabled owner login (closes the D-024 follow-up)

1. The other owner meets the person face to face and checks original photo ID. No ID copy or number goes into the repository or audit note.
2. The cause of disabling is dealt with first (lost phone, suspected takeover).
3. All old sessions and authenticator factors are revoked.
4. The person secures their email and phone, then signs in and enrols a new authenticator.
5. The restore is recorded: who, when, why, and confirmation that ID was checked. Alert both owners' verified contacts.
6. Review recent actions on the account.

A phone call, message or video call is not enough. If both owners are locked out, recovery goes through the hosting and database provider accounts, whose recovery codes are kept offline. That procedure must be tested before launch.

## 4. Daily rhythm

| When | Who | What |
|---|---|---|
| Sunday to Friday | Punam, developer backing up | Today screen, money checks, packing, courier, support |
| Saturday | Punam | Packs orders; support stays closed with the automatic reply (D-027) |
| Weekly, first 3 months | Both | Business at a glance, problems, stock, complaints |
| Monthly | Both | Runbook monthly checks, accountant file |

Public holidays follow D-021 and D-022. Saturday packing and courier pickup must be confirmed with the courier.

## 5. Proposed defaults, not yet accepted

| Topic | Proposal |
|---|---|
| Festival window | No public launch from 4 weeks before Dashain to 2 weeks after Tihar |
| Freeze | No planned releases in that window; urgent fixes only |
| Launch day | A weekday morning, both owners available all day |
| First week | Daily 10-minute review |
| Punam unavailable | Developer covers orders and support; if neither can, pause new orders and show a notice |

## 6. Open

Registration, advice, listing, providers, courier, margin floors, budget and data-loss conflict (Phase 15), F-12, F-20, Stage 6 and LTI-001 to LTI-007.
