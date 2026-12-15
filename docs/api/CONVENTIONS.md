# API and Application Conventions

- TypeScript strict mode; shared schemas for request validation.
- Keep domain rules in server-side modules, not React components.
- Every route/action authenticates, authorizes, validates, executes and returns minimal data.
- Use consistent errors/status codes without leaking internals.
- Paginate lists and cap page sizes. Use request IDs and redact personal/secrets from logs.
- Document endpoint purpose, permissions, inputs, outputs and side effects.
- Recalculate prices, discounts, applicable taxes, delivery and totals on server.
- Recheck/reserve stock atomically at order creation.
- Use idempotency for checkout and payment callback paths.
- Never mark paid from browser redirect or client assertion.
- Record actor and reason for admin adjustments.
- Integrate providers only using current official docs; configure timeouts, bounded retries, idempotency and failure alerts.