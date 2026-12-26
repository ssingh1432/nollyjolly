# NollyJolly: Phase 5 Storefront Specification

**Status:** Owner choices accepted; verification items open. Documentation only; no implementation is authorised.
**Date:** 25 December 2026
**Builds on:** Architecture 7.1, BIZ-007 search specification, DB-011, DB-226 to DB-229, D-015 to D-017.

## 1. Scope

**In:** home, categories, search, product page, sharing, reviews, product questions, wishlist, comparison, information pages, SEO, installable web app.
**Out:** cart and checkout (Phase 6), payments (Phase 7), marketplace sellers, AI answers, summaries and recommendations (D-017), store apps.

## 2. Pages

| Page | Contents |
|---|---|
| Home | Search, categories, new arrivals, offers, featured products, best sellers |
| Category | Products, filters, sorting, up to three category levels |
| Search results | As defined in BIZ-007 |
| Product `/products/product-name-ID` | Images and video, price, variants, size chart, availability, delivery, return and warranty terms, share, save, compare, reviews, questions |
| Compare | Up to three products side by side |
| Wishlist and shared wishlist | Saved items; read-only view for a shared link |
| Information | About, contact, delivery, returns, warranty, privacy, terms |
| Owner screens | Moderate reviews and questions; choose featured products (detail in Phase 9) |

## 3. Rules

**Home page**
- New arrivals: newest published, in stock.
- Offers: only approved, currently valid discounts. No false "was" prices.
- Featured: chosen by the owner.
- Best sellers: based on real completed orders. The section is hidden until there is sales history.
- An empty section is hidden.

**Product and availability (approved, DB-011)**
- One permanent address per product; old name addresses redirect.
- Share opens the device share menu; Copy link is always available. No login needed to view.
- Messages: "Out of stock", "This product is no longer available", "Unavailable". A pop-up plus a visible status; ordering disabled.
- Show up to eight in-stock alternatives, ranked by category, then type or brand, then closest price.
- Videos play only when the customer taps.

**Search:** follow BIZ-007. English, Nepali, Hindi and Romanised aliases; no personalised ranking.

**Reviews (DB-226)**
- Verified buyers only: star rating, text, optional photos.
- Owners and staff cannot review or rate products (D-025).
- Approved by the owner before showing, within 2 working days (all seven days, excluding public holidays; D-022).
- Approval may reject spam, abuse, unlawful or private content. It must not reject a review because it is negative.
- Keep the rejection reason; the customer can appeal. Editing a review sends it for approval again.

**Product questions (DB-227)**
- Answered by people. Shown only after approval.
- Questions with personal or order details are answered privately.

**Wishlist (DB-229)**
- One list per person at launch. Works for guests and signed-in customers. Merging a guest list at sign-in needs the customer's confirmation.
- Sharing is off by default, per list, revocable, and reveals no account details.
- Back-in-stock and price-drop alerts are for signed-in customers, sent by email, at most one per item per day. They are opt-in, with one-step opt-out. They reserve no stock. Recheck price and stock before sending.

**Comparison (DB-228)**
- Up to three products. No login needed. Missing information is shown as "Not provided".

**All pages:** mobile first, usable on slow connections, keyboard and screen-reader accessible, saved language preferred. Show only published, public data.

## 4. Data and API

- Existing public routes: categories, products, product detail, availability, search.
- Logical tables already listed: product_reviews, review_media, product_questions, product_answers, moderation_cases, wishlists, wishlist_items, wishlist_shares, saved_product_alerts, comparison_sessions.
- Routes to define: home sections, reviews, questions, moderation, wishlist, sharing, alerts, comparison.
- To align: API Contracts still say alternative ranking is open; the later DB-011 approval settles it.

## 5. SEO and sharing previews

Server-rendered pages, one canonical address per product, structured product data, sitemap, and a preview title, image and price for shared links. Shared wishlists and account pages are not indexed.

## 6. Edge cases

- Product becomes unavailable while saved or compared: keep it, show the status.
- Shared wishlist link revoked: show that it is no longer shared.
- Order refunded after a review: keep or relabel the review by published policy, not by rating.
- Missing translation: show the fallback language, never invented details.
- No search results: suggest clearing filters.

## 7. Acceptance checks (planned, not run)

1. A shared product link opens the exact product without login, including inside social apps.
2. Each unavailable state shows its message and blocks ordering.
3. Unpublished products and supplier or cost data never appear.
4. A non-buyer, an owner or a staff member cannot post a review or rating.
5. Unapproved reviews and questions are not visible.
6. A revoked wishlist link shows nothing.
7. No alert is sent without opt-in.
8. Comparison refuses a fourth product.

## 8. Choices accepted by the Business Owner, 25 December 2026

| Topic | Choice |
|---|---|
| Wishlists | One list at launch, several later. This amends DB-229 for launch only |
| Back-in-stock and price-drop alerts | Signed-in customers only |
| Alert channel | Email first; SMS after a cost check |
| Review approval time | Within 2 working days |
| Best sellers | Hidden until there is sales history |
| Price-drop alerts | Any drop, at most one alert per item per day |

**Still to verify:** consumer, privacy, advertising and content rules in Nepal; email and SMS provider; image storage limits; performance targets on real devices.
