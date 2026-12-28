# NollyJolly: Frontend Security Rules

**Status:** Proposed for owner approval. Not a security test or certification.
**Date:** 27 December 2026
**Adds to:** [Security Baseline](../../SECURITY.md), [Threat Model](THREAT_MODEL.md). Those still apply.

## 1. The basic fact

Everything sent to a browser can be read, changed and replayed by whoever holds it. The frontend is for showing and collecting. **Every decision is made again on the server.** No frontend measure stops DDoS or SQL injection.

## 2. Never put these in the frontend

| Never in browser code, pages, responses or `NEXT_PUBLIC_` variables | Why |
|---|---|
| Database address or password, Supabase service-role key | Full access to all data |
| Payment secret keys, webhook signing secrets | Forged payments |
| SMS, email, WhatsApp, courier or AI provider keys | Cost abuse and impersonation |
| Session signing keys, private keys | Forged logins |
| Supplier cost, margin, supplier identity, exact stock, unpublished products | Business secrets |
| Other customers' data | Privacy breach |
| Code that decides price, discount, delivery, total, stock, payment status or permission | Can be edited by the user |
| Admin-only checks done by hiding a button or page | The request can be sent directly |
| Card numbers, CVV, wallet PINs, bank passwords | Never handled at all |
| Session tokens in `localStorage` or in web addresses | Readable by scripts; leaked by history and logs |
| Debug details, SQL errors, stack traces, live source maps | Helps an attacker |

A key that a provider documents as public (for example a Supabase publishable key) may be used only with row level security on and tested.

## 3. SQL injection

- Pass every value as a query parameter. Never build SQL by joining strings.
- Column names, sort order and filter keys come from a fixed allow-list on the server.
- Check type, length and range on the server. Browser checks are only for convenience.
- The application connects with the least-privileged database role, never the database owner.
- `SECURITY DEFINER` functions set `search_path` and have narrow grants.
- Test each input with hostile values.

## 4. DDoS, bots and cost abuse

| Layer | Rule | When |
|---|---|---|
| Network edge | Cloudflare proxy, DDoS protection, firewall and bot rules | Before launch |
| Origin | Server accepts web traffic only through the edge; its address is not published | Before launch |
| Proxy | Rate, connection, body-size and time limits. It overwrites the client-address header | Before launch |
| Application | Stricter limits for login, OTP, checkout, coupon, search, uploads and guest order lookup; shared between server processes | With each feature |
| Database | Statement timeouts, capped pages and connections | Now |
| Money | Spend caps and alerts for SMS, email and hosting | With each provider |
| Response | A written plan: who switches on stricter rules, how customers are told | Before launch |

These reduce the risk. They cannot guarantee the site stays up.

## 5. Code swapping: someone replaces or alters the site's code

| Way in | Rule |
|---|---|
| Injected script (XSS) | Let React escape text. No `dangerouslySetInnerHTML` except escaped structured data. No `eval`. |
| Injected script, second line | Send a Content-Security-Policy with per-request nonces, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, limited `form-action` |
| Connection tampering | HTTPS only, with HSTS |
| Outside scripts (ads, analytics) | Only approved ones, only after consent, listed in the policy, never on checkout, payment or owner pages |
| Files from another host | Self-host; otherwise require an integrity hash (SRI) |
| Poisoned package | Lock file and `npm ci`; review new packages; scan for known faults in CI |
| Poisoned build tool | Pin GitHub Actions to a full commit ID; minimal CI permissions |
| Changed repository | Protected `main`, pull request and passing checks required, second sign-in step on GitHub |
| Changed server | Deploy only reviewed commits; SSH keys only; record what was deployed; keep a tested rollback |
| Swapped payment QR or bank details | Change needs the other owner (D-036); history and alert |
| Swapped domain or DNS | Second sign-in step, registrar lock, alerts |
| Old cached code in the installed app | Versioned files; never cache private responses |

A user can always alter code in their own browser. Section 1 is the defence.

## 6. Other rules

- **Requests from other sites:** changes use POST with origin checks and `SameSite` cookies.
- **Cookies:** `HttpOnly`, `Secure`, `SameSite`, short life for owners.
- **Redirects:** only to addresses on an allow-list.
- **Uploads:** allow-listed types checked by content, size limits, random names, metadata (including photo location) removed, private by default.
- **IDs:** an unguessable ID is not permission; check ownership every time.
- **Forms:** block double submission with an idempotency key on the server.
- **Privacy:** no personal data in web addresses, logs or lock-screen notifications.
- **Phone numbers:** a text message alone never restores an owner login or changes payment details (SIM swap, reassigned numbers).
- **Scams:** tell customers NollyJolly never asks for a PIN, password or OTP.

## 7. Where the code stands today (steps 1 to 3)

| Item | State |
|---|---|
| Parameterised queries, filter and sort allow-lists | Done |
| Row level security; restricted database roles | Done, local only |
| No `NEXT_PUBLIC_` variables or browser storage of tokens | Done |
| Known package faults (`npm audit`, 27 December 2026) | None reported |
| Content-Security-Policy, HSTS | Done in code (`src/proxy.ts`); inline styles still allowed |
| Rate limit | **Partial:** pages, actions and API, but one process only and trusts only the header named in `CLIENT_IP_HEADER` (D-046) |
| GitHub Actions pinned to commit ID; package scan in CI | Done |
| Branch protection on `main` | **Not checked** |
| Real owner sign-in | **Missing** (step 4); test login is local only |
| Edge protection, server hardening | Not started; nothing is deployed |

## 8. Checklist for every pull request

1. No secret or restricted field in the browser bundle or responses.
2. New inputs validated on the server.
3. New queries parameterised.
4. New actions check permission on the server and are rate-limited where abusable.
5. New package or outside script justified.
6. A test for the refused case.
