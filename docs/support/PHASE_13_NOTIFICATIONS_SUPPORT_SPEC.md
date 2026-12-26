# NollyJolly: Phase 13 Notifications and Customer Support Specification

**Status:** Owner choices recorded; proposed defaults await acceptance. Documentation only. No provider account, message, spending or implementation is authorised.
**Date:** 26 December 2026
**Builds on:** DB-035, API Contracts (support cases, notification dispatch), Discovery sections 7 and 8, LTI-003, Phases 4 to 7, D-022.

## 1. Owner choices, 26 December 2026 (D-027)

| Topic | Choice |
|---|---|
| Order messages | Email for updates, SMS for key steps, WhatsApp from launch |
| Support hours | 10 am to 5 pm Nepal time, Sunday to Friday |
| First human reply | Within 1 support working day |
| Who answers | Punam; developer as backup |

WhatsApp at launch depends on provider approval, approved message templates, cost and customer consent. Email and SMS must work without it.

Support days (Sunday to Friday, excluding public holidays) differ from delivery days (all seven, D-022). D-022 is unchanged.

## 2. Messages

| Event | Email | SMS | WhatsApp (with consent) |
|---|---|---|---|
| Order received and confirmed | Yes | Yes | Yes |
| Payment confirmed or failed | Yes | Failed only | Failed only |
| Dispatched | Yes | Yes | Yes |
| Delivery failed or delayed | Yes | Yes | Yes |
| Delivered | Yes | No | No |
| Cancellation, return, refund update | Yes | Refund sent only | Refund sent only |
| Product safety or recall | Yes | Yes | Yes |
| Sign-in or contact change | As Phase 4 | As Phase 4 | No |

- Where a customer gave only a phone number, send by SMS anything listed for email that they need to act on, with a link to the order.
- Essential order, security and safety messages are separate from marketing. Marketing needs its own opt-in.
- No card, bank or full address details in any message.
- A retry never sends a duplicate. Failed messages appear on the dashboard for follow-up.
- A message is shown as delivered only if the provider confirms it.

## 3. Help pages and FAQ

Delivery area and time, payment methods, returns and exchange, cancellation, refunds, warranty, offers (one per item), account and sign-in, privacy, complaints. Provided in English, Nepali and Hindi. Answers must match the published policies. Show support hours and the response time.

## 4. Support cases

- Channels: WhatsApp, phone, website form, email, Messenger, Instagram.
- Every complaint from any channel is recorded as a case with a reference and received time. Calls and chats are entered by hand.
- An automatic receipt is sent at once where the channel allows.
- Guests use verified phone or email; no account is needed.
- Statuses: new, open, waiting for customer, resolved, closed, reopened.
- The customer can ask for further review. History is kept.

## 5. Complaint deadlines (LTI-003, open)

- The 15-day business clock starts on first receipt through any channel, including Saturdays and outside support hours.
- Calendar days until a lawyer confirms counting. Waiting for the customer does not pause it.
- Alert at day 7; target decision by day 10; never later than day 15.
- A Department complaint has its own case and clock.
- The written outcome and reasons are kept as evidence.

## 6. Proposed defaults, not yet accepted

| Topic | Proposal |
|---|---|
| Cost control | Customers who opted into WhatsApp get WhatsApp instead of SMS; SMS if it fails |
| Saturdays and closed hours | Automatic reply with support hours. Safety, injury, fraud and account takeover reports alert both owners at once |
| Saturday deliveries | Courier follows the normal failed-delivery steps; support follows up on Sunday |
| Backup | Developer takes over if a case has no human reply by half of the reply time |
| Chat bot | None at launch |

## 7. Planned checks (not run)

1. A retried event sends one message.
2. No WhatsApp message is sent without consent.
3. A failed message appears on the dashboard.
4. Every complaint has a reference and a day-15 due date.
5. A safety report outside hours alerts both owners.

## 8. Open

Email, SMS and WhatsApp providers, prices and approval; complaint counting rules; message retention; template wording and translations.
