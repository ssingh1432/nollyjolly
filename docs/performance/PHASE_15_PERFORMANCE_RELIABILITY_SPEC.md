# Phase 15 — Performance and Reliability Specification

**Status:** Documentation only. Not implemented, not tested, not approved for production.  
**Date:** 26 December 2026  
**Owner decisions recorded:** D-029 (this phase).  
**Related:** ARCHITECTURE.md, DEPLOYMENT.md, docs/operations/BACKUP_RESTORE.md, INCIDENT_RESPONSE.md, RUNBOOK.md, RELEASE_READINESS.md, docs/testing/TEST_STRATEGY.md, docs/privacy/RETENTION_SCHEDULE.md, Phase 5–14 storefront/orders/payments/support/analytics specs.

This document sets planning targets and operating rules for a small single-vendor shop (~200 products, planning figure ~9 orders/day) that is mobile-first, usable on slow or unreliable connections, and run by a two-person team (Business Owner Punam Kumari Chaudhary and the developer). Proposals that are not yet accepted are marked **“not yet accepted”**.

---

## 1. Page speed targets (mid-range phones, slow networks)

**Context:** Installable web app (PWA) at launch; native store apps later (D-016). Videos play only on tap. Dashboard figures update at least every 15 minutes.

**Planning targets (not yet measured):**

| Metric | Target | Notes |
|--------|--------|-------|
| Largest Contentful Paint (LCP) | ≤ 2.5 s on mid-range Android, 3G/slow-4G | Aligns with TEST_STRATEGY §7 |
| Interaction to Next Paint (INP) | ≤ 200 ms | |
| Cumulative Layout Shift (CLS) | ≤ 0.1 | |
| Time to Interactive (useful catalogue) | ≤ 4 s on slow 3G | Catalogue and product list must be usable before full media load |
| Ordinary API (product list, cart read) | ≤ 300 ms server-side under normal load | |

**Measurement:** Synthetic tests on a mid-range Android profile + throttled network; real-user monitoring after launch. Targets are design goals only until evidence exists. Geography focus: Kathmandu Valley.

**Degraded mode (not yet accepted):** If the network is very poor, prefer text and low-resolution images first; defer non-critical scripts and video.

---

## 2. Image and video compression, sizes and lazy loading

- **Images:** Serve responsive sizes (e.g. ~320 / 640 / 1024 px wide) in modern formats (WebP/AVIF where supported, JPEG fallback). Compress to a practical quality target suitable for product browsing on mobile (exact quality numbers to be set during implementation and verified by visual review).
- **Videos:** Short product clips only. Encode for mobile; load metadata only; play only on explicit user tap. No autoplay.
- **Lazy loading:** All below-the-fold images and every video. Critical above-the-fold product image may be prioritised.
- **Storage:** Cloudflare R2 (approved). Object keys and metadata must stay consistent with product records. Private customer evidence remains private.
- **Budget note:** R2 free tier includes 10 GB-month storage and generous Class B reads; egress is free (official Cloudflare R2 pricing page, checked Dec 2026). Storage rate currently ~$0.015/GB-month (rising to $0.0185 for new subscriptions from 2027 — official docs). Exact production cost is **not verified** until volume is known.

---

## 3. Caching and pagination

- **Public catalogue/content:** Cache at Cloudflare CDN with sensible TTLs. Never cache private customer data, carts, orders, payment state, admin screens or personalised prices publicly.
- **Price and stock:** Always rechecked on the server at checkout (mandatory integrity rule). Cached list/detail pages may show last-known values with a clear “subject to confirmation” behaviour; final order uses server truth.
- **Pagination:** Server-driven; limit page size (proposal: 24–48 products per page — **not yet accepted**). Avoid unbounded list queries.
- **Dashboard:** Figures refresh at least every 15 minutes (owner requirement). Do not require real-time websockets for launch.
- **Private data:** Session/auth-scoped only; no public CDN cache.

---

## 4. Offline behaviour

- PWA install is in scope (D-016).
- **No offline orders, payments, COD confirmation, refunds, stock adjustments or any admin money action.** These require a live server round-trip and current price/stock/payment state.
- Offline: previously viewed catalogue pages and product images may be available from cache where the browser allows; show a clear “you are offline — cannot place orders” message.
- When connectivity returns, refresh cart/price/stock before allowing checkout.

---

## 5. Database indexes and query limits (existing design only)

- Use indexes already implied by the Phase 3 logical design and later amendments (primary keys, foreign keys, common filter columns for category, publish state, stock location, order status, created_at, etc.).
- **No new schema** in this phase. Any missing index is recorded as an open item for a future controlled design change.
- Query limits: always paginate list endpoints; enforce maximum page size and maximum result windows for admin reports. Prefer covering indexes for high-frequency catalogue and order-list queries once implementation begins.
- Dashboard aggregations may be pre-computed or refreshed on a ≤15-minute schedule rather than live full-table scans.

---

## 6. Load test plan (synthetic data only)

**Status:** Planning only. No load tests have been run.

| Scenario | Planning load | Purpose |
|----------|---------------|---------|
| Normal | ~9 orders/day average; concurrent browsing consistent with small catalogue (~200 SKUs) | Baseline latency and error rate |
| Festival / peak day | 5–10× normal order rate for several hours (synthetic) | Queue behaviour, stock reservation, checkout under load |
| Campaign spike | Short burst (marketing-driven traffic) on product and cart endpoints | CDN and origin behaviour |

- Use synthetic products, customers and orders only. Never production data.
- Measure: p50/p95 latency, error rate, stock oversell attempts, payment webhook backlog, VPS CPU/memory, Supabase connection usage.
- Tools and exact numbers remain open; results must be recorded before any capacity claim.
- Success criteria and pass/fail thresholds are **not yet accepted**.

---

## 7. Monitoring, alerts and who receives them

**D-029 choice:** Both Business Owner and developer are alerted. Developer leads technical response; Business Owner decides business impact (store status, refunds, customer messaging).

**Minimum monitoring (planning):**
- Uptime / health of the public site and critical APIs.
- Error rate and latency on checkout, payment confirmation and admin login.
- Backup success/failure and age.
- Disk, memory and CPU on the VPS.
- Provider status where available (Supabase, Cloudflare, payment gateways).

**Alert channels:** To be chosen from email / push / SMS within the monthly budget. Exact tool (e.g. simple uptime monitor + provider dashboards) is open.

**Escalation:** Follow INCIDENT_RESPONSE.md severity table. SEV-1/SEV-2 always notify both people.

---

## 8. Backups, restore drills, RTO and RPO

**Aligned with existing BACKUP_RESTORE.md and D-029.**

| Objective | Owner-accepted planning target (D-029) | Qualification |
|-----------|----------------------------------------|---------------|
| RPO (acceptable data loss) | ≤ 15–30 minutes | Preferred; requires PITR or equivalent that is available, affordable and tested. Otherwise publish the actual achievable RPO from the chosen backup schedule. |
| RTO (time to restore service) | Engineering target still 8 hours (existing design); aim to keep customer-visible downtime within the 4-hour monthly budget where possible | Must be demonstrated by timed restore exercises. Not a guarantee. |
| Acceptable downtime | Up to 4 hours per month (planned + unplanned) | Prefer off-peak windows for planned work. |
| Retention | Daily backups, initial 30-day target | Legal/tax/dispute records may need longer separate retention. |
| Restore drills | Monthly to an isolated environment | Record actual RPO/RTO achieved. |

### Open conflicts, 26 December 2026

1. **Data-loss target against budget.** Supabase lists point-in-time recovery at about USD 100 a month for 7 days, before the plan itself ([usage page](https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery)). This is likely above the NPR 10,000–15,000 ceiling. Daily backups alone could lose up to a day of data. An option to check, not yet accepted: an own database copy every 30 minutes, stored separately and encrypted, with tested restores.
2. **Recovery time against downtime.** An 8-hour recovery target can exceed the 4-hour monthly downtime limit after one serious failure.

**Decided 26 December 2026 (D-032):** keep the 15–30 minute data-loss target using an own frequent database copy, which is still to be proven; keep the 8-hour recovery target, accepting that a major failure may break the monthly downtime limit, until a restore drill shows 4 hours is achievable.

No production backup is claimed until configured and a restore test has passed. Secrets stay out of ordinary backups.

---

## 9. Provider outage behaviour

| Provider | Expected behaviour |
|----------|--------------------|
| Database (Supabase) | Site read-only or maintenance mode if possible; no new orders that cannot be recorded. Preserve evidence. Restore from backup per runbook. |
| Payment gateways | Do not mark orders paid without verified provider confirmation. Queue or pause online payment methods; COD may continue if courier and legal rules allow. |
| SMS / email | Transactional messages may be delayed; do not invent success. Retry with backoff; fall back to in-app or support ticket. |
| Courier | Manual status updates and reconciliation; do not auto-advance order state from missing tracking events. |
| Cloudflare / VPS | Follow incident plan; DNS and origin health checks. |

Always reconcile after recovery. Business Owner authorises resumption of sales after technical confirmation (INCIDENT_RESPONSE.md).

---

## 10. Planned checks, open items and cost assumptions

### Planned checks (before any production claim)
- Live verification of Hostinger KVM 2 (or chosen) current price, region, bandwidth, backup options and renewal price.
- Supabase plan, Mumbai region availability, PITR/backup retention, connection limits and current pricing.
- Cloudflare R2 usage estimate and free-tier headroom.
- Actual mid-range phone + slow-network page-speed measurements once a staging build exists.
- First restore drill timing and result.
- Monitoring tool selection and alert routing to both people.

### Open items
- Exact image quality settings and video bitrates (implementation-time).
- Final pagination page size.
- Monitoring product and SMS/email alert costs.
- Whether Supabase PITR is affordable inside the budget; if not, document the achievable RPO.
- Reverse-proxy final choice (Caddy vs Nginx) still open (D-009).
- All legal, provider eligibility and payment gates remain open (unchanged).

### Cost assumptions (planning only — verify before purchase)

| Item | Planning figure | Source / note |
|------|-----------------|---------------|
| Hostinger KVM 2 (2 vCPU, 8 GB, 100 GB NVMe, ~8 TB) | Intro ~$9/mo on longer term; list/renewal higher (~$15–25/mo range observed Dec 2026) | Third-party price trackers and Hostinger listings; **not verified on live checkout** |
| Supabase | Free for early staging; Pro from $25/mo (~NPR 2,400–3,300) + usage | Official pricing / recent summaries; Mumbai region available; **exact project cost not verified** |
| Cloudflare (DNS/CDN) + R2 | Free tier often sufficient at launch; R2 storage ~$0.015/GB-mo | Official Cloudflare pages |
| Monthly ceiling (D-029) | NPR 10,000–15,000 (~USD 75–110) | Owner choice; includes VPS + Supabase + R2 + messaging + monitoring headroom |
| SMS / email / alerts | Variable; keep inside ceiling | Not verified |

No paid service is activated without owner authorisation and a fresh price check.

---

## Summary of D-029 owner choices (this phase)

- Acceptable downtime: up to 4 hours per month.
- Acceptable data loss (RPO target): ≤ 15–30 minutes (subject to affordable, tested capability).
- Monthly hosting/infrastructure budget ceiling: NPR 10,000–15,000.
- Outage response: both Business Owner and developer are responsible and alerted; developer leads technical work, Owner decides business impact.

All other performance numbers in this document remain planning targets or proposals until measured and accepted.
