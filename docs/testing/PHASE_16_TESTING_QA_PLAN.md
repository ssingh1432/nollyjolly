# NollyJolly: Phase 16 Testing and QA Plan

**Status:** Owner choices recorded; proposed defaults await acceptance. Plan only. No application exists and no test has been run.
**Date:** 26 December 2026
**Builds on:** [Test Strategy](TEST_STRATEGY.md), [Requirement-to-Test Register](REQUIREMENT_TEST_TRACEABILITY.md), Release Readiness, Phase 4 to 15 specifications. Where this plan is silent, those apply.

## 1. Owner choices, 26 December 2026 (D-030)

| Topic | Choice |
|---|---|
| Owner test devices | Android phone, iPhone or iPad, Windows or Mac computer |
| First launch | Friends and family, 2 weeks, real orders |
| Security test | One outside tester before launch |
| High-severity defects | Fix before launch; no temporary-fix exception |

The last choice tightens Test Strategy section 9 for launch. Huawei/HarmonyOS is not among the owners' devices; borrow one or use a paid device service, otherwise record it as not tested.

## 2. Order of testing

1. Automated checks while building (Test Strategy sections 3 and 8).
2. Full journeys on staging with test payment accounts.
3. Device, language and accessibility checks.
4. Speed, load and restore tests (Phase 15).
5. Outside security test, fixes and retest.
6. Practice day run by both owners.
7. Go or no-go by the Business Owner, then the pilot.

## 3. Checks for recent decisions

IDs are provisional until added to the traceability register.

| ID | Check | Source |
|---|---|---|
| P16-01 | Each sign-in method, in real social-app browsers; admin idle and 12-hour sign-out | D-015 |
| P16-02 | Guest and signed-in order from cart to delivery; cancel before and after packing | D-019 |
| P16-03 | Each enabled payment method, 24-hour bank hold, refunds | D-020 |
| P16-04 | Lost-login disable and recovery; no self-approval | D-023, D-024 |
| P16-05 | Owners and staff cannot review | D-025 |
| P16-06 | One offer per item, coupon priority, notice and both totals | D-026 |
| P16-07 | Email, SMS, WhatsApp consent and failures; complaint due dates | D-027 |
| P16-08 | Report totals match records; BS month boundary | D-028 |
| P16-09 | Restore drill records real data loss and recovery time | D-029 |

## 4. Devices and access

- Android Chrome, iPhone Safari, desktop Chrome, Edge, Safari and Firefox.
- Install, update and offline behaviour of the web app.
- Nepali, English and Hindi on a small screen; slow and interrupted networks.
- WCAG 2.2 AA: keyboard, screen reader on phone and computer, contrast, zoom.

## 5. Practice day

Both owners, on their own phones, with test data: receive stock, publish a product, take orders, pack, hand to courier, record a failed delivery, reconcile COD and bank transfer, refund a return, answer a complaint, disable and restore a login.

## 6. Outside security test

Independent tester with written scope and permission, on staging with synthetic data. Covers accounts, admin, payments, data access and uploads. Ask whether the report can serve as the listing audit (Phase 11, G-01); do not assume so.

## 7. Pilot

Real orders are trading. The pilot starts only after registration, e-commerce listing, payment and courier approvals and every release gate.

## 8. Proposed defaults, not yet accepted

| Topic | Proposal |
|---|---|
| Pilot group | 10 to 30 invited people |
| Pilot exit | At least 20 delivered orders; no open Critical or High defect; all money reconciled; no complaint past its due date |
| Pilot too small | Extend by 2 weeks |
| Stop rule | Pause orders on any release-readiness rollback trigger |
| Medium defects | Owner, due date and workaround recorded |

## 9. Open

Security tester, cost and budget; Huawei device; test accounts from providers; F-12 and F-20.
