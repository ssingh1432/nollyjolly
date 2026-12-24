# Stage 6 — BIZ-007 advanced catalogue search traceability crosswalk

**Prepared:** 24 December 2026  
**Baseline:** `main` at `646f7300d3cc5574f75fcc30a31f4fb02c5e0421` (post-PR #143).  
**Status:** Cross-document mapping and gap identification; BIZ-007 remains partially evidenced, not complete.  
**Authority:** Documentation-only. No provider, threshold, implementation or test approval is created.

## 1. Approved scope boundary

BIZ-007 initial-release planning covers conventional catalogue search in English, Nepali and Hindi, including curated Romanised Nepali/Hindi aliases, autocomplete, bounded typo tolerance, published product/brand/category/approved-attribute search, combined filters, relevance/price/newest sorting, matched-term highlighting and no-result recovery. AI/semantic, image, voice, personalised and marketplace search remain outside the initial BIZ-007 scope.

## 2. Cross-document mapping

| Surface | Canonical source and exact location | What is currently covered | Remaining gap / disposition |
|---|---|---|---|
| Business requirement | `docs/REQUIREMENTS_TRACEABILITY_MATRIX.md`, BIZ-007 row | Defines conventional multilingual search and excludes later AI/image/voice/semantic capability. | Row-to-source mapping is present; acceptance thresholds and exact evidence ownership remain open. |
| Functional specification | `docs/business/BIZ_007_ADVANCED_CATALOGUE_SEARCH_SPEC.md`, §§1–8 | Search scope, languages/scripts, public-field boundary, engine direction, autocomplete, filters/sorting, no-result recovery, abuse/privacy and acceptance scenarios. | Language corpus, precision/recall/false-positive targets, performance thresholds, supported devices/networks and owner acceptance are not final. |
| DB decision linkage | `docs/database/TRACEABILITY_MATRIX.md`, DB-006–DB-018 and relevant later decision ranges; BIZ-007 spec §8 | DB-006 variants; DB-011 categories; DB-012 attributes; DB-115/121/126/127/129/204 related search/discovery decisions. | The exact per-decision contribution and initial-release versus later-capability split must be maintained. DB-129 internal permission-aware search and DB-204 AI/semantic discovery must not be conflated with public BIZ-007. |
| Data model | `docs/database/SCHEMA_CATALOG.md`, §5; `docs/database/CORE_COMMERCE_DATA_DICTIONARY.md`, §§3 and 11 | Products, product translations, brands, categories, product-category links, variants and typed category/product/variant attributes provide the public catalogue source data. | Search document/index fields, language-specific configuration, alias/synonym storage/versioning, index rebuild/reconciliation and migration-safe index strategy are not fully specified. Do not add tables or columns by inference. |
| API | `docs/api/API_CONTRACTS.md`, §§5 and 13.1 | `GET /api/catalog/search`; bounded query, language hint, allow-listed filters/sorts, bounded pagination, published-only public projection, safe availability, suggestions, highlighting and rate limiting. | Stable error codes, exact query bounds, timeout/concurrency values and full request/response schema need completion and acceptance. |
| Security/access control | `docs/database/ACCESS_CONTROL_RLS.md`, §§1, 5, 7, 9 and 12.1; API §5 | Deny-by-default; published public catalogue reads; private supplier/cost/margin/customer data excluded; server-side authorisation and public field allow-lists. | Add an explicit search-specific negative-test mapping for suggestions, snippets, counts, metadata, filters, timing side channels and direct-client bypass. No security test has run. |
| Operations/observability | `docs/database/INTEGRATIONS_STORAGE_TESTING.md`, §§7–8; `docs/operations/RUNBOOK.md` | General observability, alerting and testing/runbook foundations. | No search-specific runbook is located for index health/rebuild, stale search documents, query error/latency monitoring, abusive query response, language-alias updates or rollback. Define owners and operational thresholds. |
| Tests | `docs/testing/REQUIREMENT_TEST_TRACEABILITY.md`, BIZ-007 index and NJ-BIZ-007-01–06; QA-003 | Six planned BIZ-007 cases cover languages, private-data exclusion, alias/typo handling, filters/sorting/highlighting/no-result, abuse limits and accessibility. | All are planned/unexecuted. QA-003 has generic performance tests; a BIZ-007-specific performance corpus and measurable acceptance thresholds are still needed. |

## 3. Exact requirement-to-test references

- BIZ-007: NJ-BIZ-007-01 through NJ-BIZ-007-06 (planned, not executed).
- QA-003: NJ-QA-003-01 and NJ-QA-003-02 (generic performance/capacity tests; they do not by themselves define BIZ-007 search thresholds).
- SEC-001: NJ-SEC-001-01 and NJ-SEC-001-02 (general RLS/grant tests; they do not replace search-specific projection and suggestion tests).

## 4. Required acceptance decisions before BIZ-007 can be marked complete

1. Approve a representative versioned search corpus for English, Nepali, Hindi, Romanised Nepali and Romanised Hindi, including product/brand/category/attribute fixtures and known ambiguous terms.
2. Set measurable precision/recall and false-positive/false-negative criteria for exact, prefix, alias and fuzzy matching. Keep Devanagari fuzzy behaviour disabled or conservative unless corpus evidence supports it.
3. Approve query length, page size, suggestion count, rate limits, timeout, concurrency and latency thresholds for the actual launch catalogue and mobile/network population.
4. Approve the search index and alias/synonym storage/versioning/rebuild approach against the current schema; do not assume a new table or external search provider.
5. Define the search-specific operational owner, monitoring, alert thresholds, rebuild/reconciliation procedure, incident response and rollback.
6. Expand tests to record corpus version, query fixtures, result relevance, private-field negative evidence, accessibility and performance population. All tests remain planned until an implementation exists and execution is separately authorised.
7. Obtain explicit Business Owner acceptance of the final measurable acceptance criteria.

## 5. Disposition

The functional scope and baseline architecture/API/security/test references are present. The data-index details, search-specific operational controls and measurable acceptance criteria are incomplete. Therefore **Stage 6 criterion 3 (BIZ-007 search) remains partially evidenced**. No AI/semantic/image/voice search, external search SaaS, implementation, migration, provider activation or test execution is authorised.

