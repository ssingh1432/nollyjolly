# Operations Runbook — Initial Template

## Daily checks
- Review new orders and payment/COD states.
- Confirm stock before dispatch; review low-stock and receiving discrepancies.
- Review failed payments, delivery attempts and support queue.
- Reconcile courier/rider COD handovers against orders.
- Review approval queue for sensitive actions.

## Incident response
1. Identify customer/business impact and affected services.
2. Pause unsafe processing if payment or data integrity is uncertain.
3. Preserve relevant logs/references; never expose secrets or customer data.
4. Notify responsible operator/developer.
5. Contain, investigate, recover and verify.
6. Record timeline, root cause, impact and prevention actions.

## Pre-launch procedures
Application rollback; database restore test; media recovery; payment callback reconciliation; COD reconciliation; staff credential/device revocation; customer data request handling as legally applicable.