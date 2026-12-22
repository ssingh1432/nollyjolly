# DB-019–DB-026 source verification batch

## Scope and status

Documentation-only crosswalk under unchanged PR #61 rules. Historical owner decisions are in PHASE_3_DECISION_HISTORY.md §9 (16 December 2026). The register remains the source of existing L/M classifications; no classification or canonical count is changed. References below identify design material, not completed implementation, specialist assurance or final approval. Individual requirement and planned-test mapping remains incomplete.

| ID | Existing L / M | Current source references and finding | Outstanding evidence |
|---|---|---|---|
| DB-019 | L1 / M2 | COMMERCE_WORKFLOWS §2 and §12.1; SCHEMA_CATALOG §9 orders and order events; CORE_COMMERCE_DATA_DICTIONARY §6. Order lifecycle and events are represented. | Owner-configured automation rules, thresholds and exception approvals need individual mapping and owner confirmation; provider and COD gates remain. |
| DB-020 | L1 / M2 | CORE_COMMERCE_DATA_DICTIONARY §16 order_change_requests; COMMERCE_WORKFLOWS §2 and §12.1. | Confirm policy defaults by category, payment, state and time window; exception handling and provider refund behaviour remain open. |
| DB-021 | L1 / M2 | SCHEMA_CATALOG §9 shipments and tracking events; CORE_COMMERCE_DATA_DICTIONARY §6 shipments, shipment_items and tracking_events; COMMERCE_WORKFLOWS §12.6. | Courier coverage, event mapping, ETA reliability, thresholds and manual fallback require verification. |
| DB-022 | L1 / M1 | CORE_COMMERCE_DATA_DICTIONARY §15 notification_outbox and notification_attempts; COMMERCE_WORKFLOWS §8. | Confirm event/channel rules, bounded retries, delivery receipts, provider availability and separate transactional consent. |
| DB-023 | L1 / M2 | COMMERCE_WORKFLOWS §6 and §12.4; CORE_COMMERCE_DATA_DICTIONARY §14 return_requests, return_items and return_inspections; §6 refunds. | Final legal policy matrix, used-goods distinctions, remedy rules and accountant/provider treatment remain pending. |
| DB-024 | L1 / M1 | CORE_COMMERCE_DATA_DICTIONARY §17 warranty_cases; historical decision records warranty and after-sales scope. | Complete warranty-specific lifecycle and workflow mapping; confirm supplier/manufacturer terms and legal/provider evidence. |
| DB-025 | L1 / M2 | SCHEMA_CATALOG §§6–7 supplier and inventory records; historical decision requires recall, affected-order trace and human closure. | Dedicated recall case and evidence lifecycle not established by these references. Verify regulator duties and traceability; do not infer a completed design. |
| DB-026 | L1 / M1 | CORE_COMMERCE_DATA_DICTIONARY §17 complaint_cases; historical decision records intake, escalation and resolution history. | Counsel to confirm distinct grievance clocks; owner to set response targets, escalation and reopen defaults. |

## Evidence and next steps

The historical approval is not approval of every detailed design. The existing grouped traceability references are not individual approval evidence. Reconcile applicable BIZ requirements and planned test IDs against exact source sections, record gaps and seek owner approval where necessary. No test execution is claimed.

F-12 and F-20 remain open. LTI-001 and LTI-004 remain open. COD remains deferred subject to the existing written Nepal professional advice gate. No coding, marketplace Phase 3 impact map or coordinated design amendment is authorised by this batch. No canonical completion count is changed.
