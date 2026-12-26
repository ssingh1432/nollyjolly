# NollyJolly: Added Test Cases and Measurable Targets

**Status:** Proposed, awaiting Business Owner approval. Documentation only. No test has been run.
**Date:** 26 December 2026
**Adds to:** [Traceability Register](REQUIREMENT_TEST_TRACEABILITY.md), [Test Strategy](TEST_STRATEGY.md), [Phase 15](../performance/PHASE_15_PERFORMANCE_RELIABILITY_SPEC.md).

F-20 stays open: this gives the targets, but there are no results yet.

## 1. Test cases added (59)

Expected results for NJ-P cases are copied from each phase specification (P04 = Phase 4, and so on). NJ-DA cases come from the design additions (D-033).

All are **Not run**. The developer runs them; the Business Owner accepts. Keep the evidence listed in Register section 4. Where a case depends on legal, provider or margin decisions, it is **Blocked** until they exist.

| Test ID | Requirement | Expected result |
|---|---|---|
| NJ-P04-01 | BIZ-006 | Unknown and known contacts receive the same response. |
| NJ-P04-02 | BIZ-006 | A used or expired code is rejected. |
| NJ-P04-03 | SEC-004 | A revoked session cannot call any protected route. |
| NJ-P04-04 | BIZ-006 | An unverified email match does not merge accounts. |
| NJ-P04-05 | SEC-001 | Admin routes reject a session without the second step. |
| NJ-P05-01 | BIZ-016 | A shared product link opens the exact product without login, including inside social apps. |
| NJ-P05-02 | BIZ-002 | Each unavailable state shows its message and blocks ordering. |
| NJ-P05-03 | SEC-001 | Unpublished products and supplier or cost data never appear. |
| NJ-P05-04 | BIZ-015 | A non-buyer, an owner or a staff member cannot post a review or rating. |
| NJ-P05-05 | BIZ-015 | Unapproved reviews and questions are not visible. |
| NJ-P05-06 | PRIV-001 | A revoked wishlist link shows nothing. |
| NJ-P05-07 | BIZ-014 | No alert is sent without opt-in. |
| NJ-P05-08 | BIZ-007 | Comparison refuses a fourth product. |
| NJ-P06-01 | BIZ-008 | Changed browser totals do not change the amount. |
| NJ-P06-02 | BIZ-005 | Two customers cannot buy the last item. |
| NJ-P06-03 | BIZ-008 | A repeated submission creates one order. |
| NJ-P06-04 | BIZ-008 | Cancel before packing releases stock; after packing it only raises a request. |
| NJ-P06-05 | BIZ-006 | A guest sees only their own order. |
| NJ-P06-06 | BIZ-011 | A mismatched-item claim is accepted for review even after 7 days. |
| NJ-P07-01 | BIZ-009 | A changed amount is rejected. |
| NJ-P07-02 | BIZ-009 | A faked success return does not mark the order paid. |
| NJ-P07-03 | SEC-003 | A repeated provider message changes nothing. |
| NJ-P07-04 | BIZ-009 | A screenshot alone never confirms a bank transfer. |
| NJ-P07-05 | BIZ-009 | A disabled method cannot be used by calling the server directly. |
| NJ-P07-06 | BIZ-010 | Courier collection is not shown as money received. |
| NJ-P08-01 | BIZ-005 | Two orders cannot reserve the same last item. |
| NJ-P08-02 | BIZ-005 | Receiving the same delivery twice adds stock once. |
| NJ-P08-03 | BIZ-005 | Damaged goods never become sellable. |
| NJ-P08-04 | BIZ-005 | A count difference changes nothing until approved. |
| NJ-P08-05 | BIZ-004 | A purchase order cannot be sent without owner approval. |
| NJ-P08-06 | BIZ-012 | A courier "delivered" status does not mark COD money received. |
| NJ-P09-01 | SEC-001 | A customer account cannot open any admin page or call any admin API. |
| NJ-P09-02 | BIZ-013 | An action without the required code is refused. |
| NJ-P09-03 | BIZ-013 | Two people editing one record cannot silently overwrite each other. |
| NJ-P09-04 | BIZ-012 | Confirming the same bank transfer twice counts it once. |
| NJ-P09-05 | BIZ-013 | Every approval appears in history under the correct person. |
| NJ-P09-06 | QA-002 | Every screen is usable on a phone and in both languages. |
| NJ-P12-01 | PRIV-001 | No advertising tracker loads before consent. |
| NJ-P12-02 | BIZ-003 | A coupon and bundle do not both reduce one line, and an entered coupon takes priority. |
| NJ-P12-03 | BIZ-003 | A second first-order coupon for the same verified phone number is refused. |
| NJ-P12-04 | BIZ-003 | A price below the minimum margin cannot be activated. |
| NJ-P12-05 | BIZ-003 | The one-offer notice, the tip and both totals appear before ordering. |
| NJ-P13-01 | BIZ-014 | A retried event sends one message. |
| NJ-P13-02 | BIZ-014 | No WhatsApp message is sent without consent. |
| NJ-P13-03 | BIZ-014 | A failed message appears on the dashboard. |
| NJ-P13-04 | BIZ-011 | Every complaint has a reference and a day-15 due date. |
| NJ-P13-05 | OPS-001 | A safety report outside hours alerts both owners. |
| NJ-P14-01 | BIZ-018 | Report totals match order and payment records. |
| NJ-P14-02 | BIZ-018 | A cancelled order is not counted as a sale. |
| NJ-P14-03 | BIZ-018 | A product without a cost shows "cost missing". |
| NJ-P14-04 | PRIV-001 | Visitor records hold no personal identifier. |
| NJ-P14-05 | BIZ-018 | A month boundary follows Nepal time and the BS calendar. |
| NJ-P14-06 | BIZ-018 | Each card shows its status in words, and too little data shows no status. |
| NJ-P14-07 | BIZ-018 | Missing running costs show "costs missing". |
| NJ-DA-01 | SEC-001 | A customer cannot read item cost through any screen, API or direct database access. |
| NJ-DA-02 | BIZ-003 | A guest cannot get a second first-order coupon for one verified phone, including two orders placed at once. |
| NJ-DA-03 | BIZ-011 | A complaint without an order or account gets a reference and a day-15 due date. |
| NJ-DA-04 | BIZ-020 | A data request is served only after identity is verified; one person never receives another person's data. |
| NJ-DA-05 | SEC-004 | Disabling an owner login ends its sessions at once; nobody can restore their own login. |

## 2. Speed targets

| Item | Target |
|---|---|
| Pages measured | Home, category, search, product, cart, checkout, owner Today screen |
| Test phone and network | Mid-range Android; "slow 4G" (1.6 Mbps down, 0.75 Mbps up, 150 ms delay) |
| Before launch | Middle result of 5 runs per page |
| After launch | 75th percentile of real visits over 28 days, only when a page has at least 100 samples |
| Largest content shown (LCP) | 2.5 s or less |
| Response to a tap (INP) | 200 ms or less (before launch, checked by hand) |
| Layout movement (CLS) | 0.1 or less |
| Catalogue usable | 4 s or less |
| Server reply for ordinary requests | 95 of 100 within 300 ms |
| Server reply for placing an order | 95 of 100 within 2 s, not counting the payment provider's page |
| 3G | Measured and recorded, not pass or fail |

This changes Phase 15, which named 3G for these targets. 2.5 s on 3G is unlikely to be achievable.

## 3. Load and reliability targets

| Item | Target |
|---|---|
| Normal load | 50 visitors browsing, 5 checking out at once, for 30 minutes |
| Peak load | 200 browsing, 20 checking out, 90 orders in a day |
| Server errors | Under 0.5% at normal load, under 1% at peak |
| Orders, stock and payments | No lost or duplicate order, oversold item or double payment at any load |
| Availability | No more than 4 hours down a month (D-029) |
| Data loss | 15 to 30 minutes or less (D-032), proven by a restore drill |
| Recovery | 8 hours or less (D-032) |

The visitor numbers are planning assumptions, not forecasts.

## 4. Abuse and cost limits

Starting values, to be adjusted after the pilot.

| Item | Limit |
|---|---|
| Sign-in code | 10 minutes, 5 tries, 60 seconds before resend (Phase 4), 5 codes per contact per hour |
| Search | 60 a minute per visitor |
| Reviews and questions | 5 a day per account or contact |
| Support messages | 10 an hour per contact |
| Uploads | Photos up to 5 MB, at most 4 per review; payment proof up to 5 MB |
| Shared mobile networks | Limits by address are set higher than limits by contact |
| Spending alerts | At 70% and 90% of the monthly ceiling (D-029); daily SMS cap set with the provider |

## 5. Devices and accessibility

| Item | Choice |
|---|---|
| Devices | The owners' Android phone, iPhone or iPad and computer; exact models and versions recorded at test time |
| Browsers | Chrome, Safari, Firefox, Edge; inside Facebook, Messenger and TikTok |
| HarmonyOS | Required by Phase 4. A device must be borrowed, or the gap recorded before launch |
| Screen readers | TalkBack, VoiceOver, NVDA |
| Journeys checked | Sign in, search, product, checkout, order status, return, complaint, owner Today screen |
| Also | Keyboard only, 200% zoom, contrast, English, Nepali and Hindi |
| Pass rule | WCAG 2.2 AA on these journeys; no High or Critical fault (D-030) |
| Reviewer | Developer, with the outside tester where possible |

The register asks for a qualified accessibility reviewer (NJ-QA-002-01). Using the developer instead is a change and needs your agreement.

## 6. Still open

Provider limits and prices, legal retention, real device models, and every test result.
