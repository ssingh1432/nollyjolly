# Stage 6 — Business continuity and API lifecycle source inventory

Documentation only, under PR #61. Existing classifications are preserved. This is not approval.

| Decision | Release | Marketplace | Outstanding evidence |
| --- | --- | --- | --- |
| DB-157 Compliance evidence | L1 | M2 | Ownership, retention, legal holds, approval authority and marketplace attribution |
| DB-158 Business continuity | L1 | M2 | Emergency roles, recovery priorities, provider capabilities and exercise evidence |
| DB-159 Safe order continuity | L1 | M2 | Degraded-service messaging, reconciliation and marketplace state handling |
| DB-161 API documentation | L1 | M1 | Approved initial scope, owners and change communication |
| DB-163 API usage and cost governance | L2 | M1 | Usage attribution, budget thresholds and owner approval for paid changes |
| DB-165 API version lifecycle | L1 | M2 | Support windows, notice periods, compatibility matrix and retirement authority |
| DB-166 Provider API change management | L1 | M1 | Provider notices, support windows, affected workflows and migration ownership |
| DB-167 Integration failure handling | L1 | M1 | Provider-specific retry limits, ambiguous transaction reconciliation and approved fallback |

## Source status and boundaries

Historical section 9 and grouped traceability do not establish complete individual current-design mapping. Preserve source unclear and approval evidence missing; verify individual sources and obtain the outstanding evidence before clearance.

DB-157–159 require business continuity and compliance evidence, with seller/platform responsibilities separately assessed. No technical security assessment is performed or implied.

DB-161 and DB-165 do not authorize new public API scope. DB-163 keeps detailed cost forecasting separate from baseline monitoring. DB-166 requires provider-specific evidence and human approval for production changes. DB-167 retains DB-153 as the shared resilience baseline; no silent payment-provider switch is authorized.

Other decisions in this numerical range remain outstanding for specialist review. No implementation, testing, Phase 4 start, marketplace activation or scope change is authorized. F-12, F-20, LTI-001 and LTI-004 remain open. COD remains deferred pending written Nepal professional legal/accounting advice and an owner-approved design amendment.
