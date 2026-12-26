> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# NollyJolly — BIZ-007 Advanced Catalogue Search Specification

**Status:** Proposed initial-release functional and technical supplement; documentation only  
**Owner scope:** Advanced customer-facing catalogue search approved for initial-release planning on 20 December 2026  
**Target:** Small initial catalogue (approximately 200 SKUs as a planning assumption; verify actual launch catalogue size)  
**Phase boundary:** Phase 3 design reconciliation only. Phase 4 has not started. No implementation, SQL, migration, provider activation or test execution is authorised.

## 1. Purpose and scope

Define the initial customer-facing search experience required by BIZ-007 without conflating it with later AI discovery, personalisation or marketplace search.

Initial-release search must provide:
- Live suggestions/autocomplete.
- Typo-tolerant keyword search.
- Search across product name, brand, category and approved customer-visible product attributes.
- Category and attribute filters, including combined filters.
- Relevance, price and newest sorting.
- Safe highlighting of matched terms.
- Useful no-result guidance and recovery suggestions.
- Responsive desktop and mobile behaviour.
- Nepali, Hindi and English support, including practical Romanised Nepali/Hindi query handling.

Search results may include published, customer-visible products that are out of stock, with accurate availability messaging. Search must not expose supplier identity, supplier cost, internal margin, unpublished/draft products, restricted stock details, private customer information or internal operational records.

Out of scope for initial release: semantic/natural-language AI search, image search, voice search, personalised ranking, behavioural profiling, AI recommendations, external search SaaS, cross-module internal search, and seller-specific marketplace search.

## 2. Search engine and data boundary

**Recommended baseline:** PostgreSQL full-text search plus PostgreSQL `pg_trgm`, hosted within the existing approved PostgreSQL/Supabase platform.

- Use PostgreSQL text-search vectors/configurations for token-based retrieval and weighted ranking over approved public catalogue fields.
- Use `pg_trgm` for bounded fuzzy matching, especially English and Roman-script terms, subject to relevance and latency evaluation.
- Keep search indexes and derived search documents inside the existing database environment. Do not introduce Elasticsearch, Algolia, Typesense, hosted AI search or another external search provider for the initial catalogue.
- Do not send customer queries or catalogue data to an external search provider. Any later provider proposal requires a separate privacy, data-location, cost, security and owner review.
- Keep the database as the source of truth. Search indexes are rebuildable projections and must not become an independent source of product truth.
- Apply public visibility and publication filters in the server-side query itself. Search must not rely on UI hiding or a post-query filter to protect private fields.
- Return an explicit public projection/allow-list, not raw product, supplier, inventory or database rows.

The approximately 200-SKU planning assumption does not justify an additional search service. Reassess only if measured catalogue size, query volume or latency shows PostgreSQL is insufficient.

## 3. Language and query handling

Support Nepali, Hindi and English together, while being honest about differences between scripts and typo behaviour.

| Query type | Initial handling |
|---|---|
| English (Latin script) | Token search, normalisation, weighted relevance, autocomplete and bounded `pg_trgm` typo tolerance. |
| Nepali (Devanagari) | Unicode-normalised token search, exact/prefix matching, curated aliases/synonyms and category/attribute matching. |
| Hindi (Devanagari) | Unicode-normalised token search, exact/prefix matching, curated aliases/synonyms and category/attribute matching. |
| Romanised Nepali | Curated transliteration/alias dictionary for common product/category/attribute terms; normalised token and prefix matching; bounded fuzzy matching only where evaluation shows acceptable false-positive rates. |
| Romanised Hindi | Curated transliteration/alias dictionary for common product/category/attribute terms; normalised token and prefix matching; bounded fuzzy matching only where evaluation shows acceptable false-positive rates. |
| Mixed-language query | Match across the supported language-specific product terms and approved aliases without requiring the query to be in one language only. |

Do not claim that Devanagari typo tolerance is equivalent to English typo tolerance. Broad trigram matching over Devanagari must remain disabled unless a representative query corpus demonstrates acceptable precision, recall and latency. Maintain a versioned, owner-reviewable dictionary for transliteration, common spelling variants, brands and category terms. Do not silently merge distinct products or attributes through an over-broad synonym.

Product translations and language-specific search terms must follow the approved catalogue publication workflow. Missing translations must not cause unpublished or unverified content to become searchable.

## 4. Matching and ranking

Use deterministic, explainable ranking. Initial weighting should prioritise:
1. Exact product title and SKU-visible product name match.
2. Exact brand match.
3. Category and approved attribute match.
4. Token/full-text relevance.
5. Validated fuzzy/alias match.

Do not rank by supplier margin, customer-specific willingness to pay or undisclosed commercial incentives. Do not silently promote sponsored results; sponsored placement is out of scope until separately specified and disclosed.

A result's ranking must be stable for the same query and catalogue state. Relevance must not be personalised in the initial release.

## 5. Autocomplete, filters and sorting

### Autocomplete
- Return suggestions only from published, customer-visible products, brands, categories and approved filter values.
- Use a minimum query length and a small bounded result count; exact thresholds are to be set from representative testing.
- Debounce requests client-side, but enforce server-side rate limits and query limits.
- Do not expose draft names, internal identifiers, supplier names or private attribute values.
- Suggestions must be keyboard accessible and usable with screen readers.

### Filters
- Category filters and multi-select attribute filters are supported.
- Filterable attributes must be explicitly configured per category and have stable public labels, types and normalised values.
- Reject unknown or non-filterable attribute keys. Do not permit arbitrary SQL/order expressions or unbounded JSON-path queries from clients.
- Combined filters use documented AND/OR semantics; default is AND across selected filter groups, with OR among values within the same multi-select group.
- Show active filters and provide a clear-all action.

### Sorting
- Relevance is the default.
- Price ascending and descending must use the currently published customer-facing price and deterministic tie-breakers.
- Newest uses the published/created timestamp defined by the catalogue contract, not supplier arrival or internal update time.
- Sorting must not disclose internal price/cost fields.

## 6. No-results and error behaviour

For zero results:
- Offer spelling/alias suggestions only when confidence is adequate.
- Suggest removing one or more filters and show a clear reset action.
- Offer related categories or popular published products only if those suggestions are based on approved public catalogue data and are not personalised.
- Explain when no matching products are currently published; do not imply inventory exists when it does not.

For timeout, rate limit, malformed query or service failure:
- Return a stable, non-sensitive error contract.
- Preserve safe user-entered query text for retry in the browser, but do not log raw queries indefinitely.
- Do not fall back to a broader query that could bypass visibility or privacy restrictions.

## 7. Performance, abuse and privacy controls

- Use bounded query length, page size, filter count, sort choices and execution time.
- Apply server-side rate limits and abuse monitoring to public search/autocomplete routes.
- Use parameterised queries and allow-listed filter/sort fields.
- Avoid leading-wildcard scans and unbounded fuzzy matching.
- Index only measured query paths; review write overhead and query plans.
- Define latency and load acceptance thresholds from representative mobile/network conditions and the actual launch catalogue.
- Aggregate search analytics by query class, language, result count and outcome where useful. Avoid retaining raw personal or sensitive query text; apply a documented short retention period if raw query samples are needed for quality review.
- Respect privacy notices and consent requirements for analytics. No behavioural profile or personalisation is created by this specification.
- Ensure RLS, server authorisation and public projection rules remain effective; search is not a way around row- or field-level restrictions.

## 8. API and data-design implications

The existing public catalogue search route should be refined to document:
- Query text and optional language hint.
- Category and allow-listed attribute filters.
- Sort key and direction.
- Cursor/page pagination and bounded page size.
- Public result projection and safe availability label.
- Suggestion response shape and matched-term highlight ranges or safe snippets.
- Stable error codes for invalid filters, rate limiting, timeout and service failure.
- Rate-limit policy and privacy-aware telemetry.
- Deterministic ranking/version information for reproducibility.

The Phase 3 data design should identify:
- Published language-specific title/description and approved search aliases.
- Public brand/category/attribute values and filterability metadata.
- Search-document/index strategy and rebuild/reconciliation process.
- Explicit separation of public searchable fields from supplier, landed-cost, margin, internal stock and customer fields.

This supplement does not prescribe final table names, SQL, generated columns, triggers or indexes. Those belong in the coordinated Phase 3 design amendment after reviewing the current 93-table baseline.

## 9. Acceptance and test specification

The following are planned acceptance scenarios, not executed tests:
- English, Nepali and Hindi exact queries return only published customer-visible products.
- Common Romanised Nepali/Hindi aliases return the intended products without broad false positives.
- English typo cases return useful matches; Devanagari fuzzy behaviour remains conservative until benchmarked.
- Mixed-language query terms are handled consistently.
- Product name, brand, category and approved attributes are searchable.
- Combined category/attribute filters return the expected intersection.
- Relevance, price and newest sorting are deterministic and use only public values.
- Matched-term highlighting cannot inject HTML or script.
- Draft/unpublished products, supplier identities/costs, internal margins, restricted stock and customer data never appear in results, suggestions, snippets or counts.
- Unknown filter keys and malicious sort/query inputs are rejected safely.
- Rate limits, query length, page size, timeout and concurrency bounds are enforced.
- No-result guidance, service errors and mobile/keyboard/screen-reader journeys behave accessibly.
- Index rebuilds and catalogue publication/unpublication changes do not expose stale private or unpublished records.

Performance thresholds, test corpus, language coverage, false-positive/false-negative targets and supported device/network matrix must be approved before implementation.

## 10. Traceability and exclusions

- Primary business requirement: BIZ-007.
- Related Phase 3 decisions: DB-006, DB-011, DB-012, DB-115, DB-121, DB-126, DB-127, DB-129 and DB-204. DB-129 concerns broad permission-aware internal business search; it must not be treated as the public BIZ-007 route. DB-204 includes AI/natural-language/semantic discovery and remains a later capability beyond the initial conventional search specification.
- Related test mapping: NJ-BIZ-007-01 through NJ-BIZ-007-06 in the Requirement-to-Test Traceability Register. All are planned acceptance cases; none has been executed.
- Related controls: public catalogue projection, RLS/server authorisation, privacy, rate limits, accessibility and operational monitoring.

No AI, semantic, image, voice or personalisation feature is implied. No external search provider is selected. No tests have been executed.
