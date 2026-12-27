# Speed checklist (27 December 2026)

Already in place: debounced search with cancelled old requests; paginated search; pooled database connections; query and statement limits; server rendering; per-page code splitting; self-hosted fonts (3 weights); gzip; long browser caching of static files; no third-party scripts; no unused runtime packages.

Added: loading placeholders; buttons locked while sending; press feedback; search request time limit; missing indexes; one extra product query now runs in parallel.

| Later | When |
|---|---|
| WebP/AVIF and lazy images (`next/image`) | Product photos exist |
| CDN, Brotli, server near database, load balancer (needs a shared request limit) | Hosting is chosen |
| OpenTelemetry tracing, real-user speed (needs consent wording) | Staging and launch |
| Background job queue | Real SMS, email or payments (steps 4 and 5) |
| Redis | Measurements show a need |
| Long-list virtualisation | Only if pagination is not enough |
| AI streaming | Only if an AI feature is added |
