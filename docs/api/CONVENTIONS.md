# API and Application Conventions

The detailed proposed route catalogue and contracts are maintained in [API_CONTRACTS.md](API_CONTRACTS.md). Database permissions and business workflows are defined in [ACCESS_CONTROL_RLS.md](../database/ACCESS_CONTROL_RLS.md) and [COMMERCE_WORKFLOWS.md](../database/COMMERCE_WORKFLOWS.md).

## Core conventions

- TypeScript strict mode; shared runtime schemas for request validation.
- Keep domain rules in server-side modules, not React components.
- Next.js Route Handlers/Server Actions are the initial API boundary; do not add a separate backend service without an approved architecture change.
- Every route/action authenticates where required, authorizes, validates, executes, audits sensitive changes and returns minimum data.
- Treat browser input, query parameters, hidden UI state and client-calculated totals as untrusted.
- Recalculate price, discount, tax, delivery and total on the server.
- Recheck and reserve stock atomically during order creation.
- Use separate order, payment, fulfilment and return/refund lifecycles.
- Use idempotency for checkout, payment callbacks, refunds, inventory changes and retriable external effects.
- Never mark an order paid from a browser redirect or client assertion.
- Use consistent error codes/statuses without leaking SQL, stack traces, provider payloads or secrets.
- Paginate lists and cap page sizes; use request/correlation IDs and redact personal data/secrets from logs.
- Use decimal strings for monetary values in JSON and include currency code.
- Record actor, reason, approval and outcome for sensitive admin actions.
- External providers are integrated only against current official documentation, with signature verification, timeouts, bounded retries, reconciliation and failure alerts.
- API contracts must match the database schema, RLS design and workflow rules. A route must not weaken any of them.
- Maintain OpenAPI documentation for stable route contracts and automated contract tests.

This document is a standard, not an implemented API. Coding remains blocked until the documentation programme is approved.
