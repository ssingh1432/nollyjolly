> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# NollyJolly — DB-019–DB-025 Source-Reference Inventory

**Status:** Interim source-discovery inventory only; not a classification decision or approval.  
**Prepared:** 20 December 2026  
**Scope:** DB-019 through DB-025 only.  
**Governing method:** [DB Decision Classification Rules](DB_DECISION_CLASSIFICATION_RULES.md), merged in PR #61.

## 1. Purpose and limits

This inventory records where the original decisions, current Phase 3 design references and supporting requirement mappings can be found. It is intended to make the next controlled reconciliation batch evidence-led.

It does **not**:
- change the DB register, release classes, gate flags or M0–M3 marketplace-impact tags;
- approve, reject, reinterpret or rewrite any original decision;
- resolve a missing design detail, legal question, provider dependency or approval gap;
- amend the approved Phase 3 baseline or authorise implementation; or
- constitute the marketplace Phase 3 impact map.

The existing register tags for DB-019–DB-025 remain first-pass proposals and are not validated by this inventory. The source checks below distinguish exact historical-source verification from gaps in current design traceability.

## 2. Sources and evidence vocabulary

### 2.1 Historical decision source

The individually numbered entries are in [PHASE_3_DECISION_HISTORY.md](PHASE_3_DECISION_HISTORY.md), §9, DB-019–DB-025 (lines 5980–5986 at this repository baseline). Their detailed narratives are in §§7.19–7.25. The exact original decision text is reproduced under each ID below without rewriting it.

### 2.2 Current design sources reviewed

- [Domain Model](DOMAIN_MODEL.md), especially §§2–3 and §7.
- [Commerce Workflows](COMMERCE_WORKFLOWS.md), especially §§2–3, 4, 6 and 8, plus §14 state/projection reconciliation.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md), especially §§6, 7, 14–16 and the warranty-case definition.
- [Schema Catalogue](SCHEMA_CATALOG.md), especially the order, change-request, tracking, return, warranty and notification records.
- [API Contracts](../api/API_CONTRACTS.md), especially §§6–8, §13 and the data/ownership mapping in §16.
- [Phase 3 Decision Traceability Matrix](TRACEABILITY_MATRIX.md), especially the DB-019–DB-048 group row and its open dependencies.
- [Project Requirements Traceability Matrix](../REQUIREMENTS_TRACEABILITY_MATRIX.md), especially BIZ-008–BIZ-011 and BIZ-014.

### 2.3 Evidence labels

- **Source verified:** the individually numbered historical decision and its detailed narrative were located.
- **Source unclear:** the current design or traceability does not provide a sufficiently specific, individually attributable mapping, or a dedicated design element was not located in the reviewed canonical sources.
- **Approval evidence missing:** a required legal, accounting, provider, courier or other external confirmation is not present. Historical owner approval of a business requirement does not substitute for that evidence.

The requirements matrix often maps a family of DB decisions to a BIZ requirement range. A family/range mapping is recorded as such; it is not represented as an individually precise mapping where the source does not provide one.

## 3. Decision-by-decision inventory

### DB-019 — Order processing and automation

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.19 and §9, DB-019.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); detailed states, rules, contracts and workflows pending.

**Original decision wording (preserved):**

> Automated order processing from placement through delivery, with owner-configurable rules and escalation for delayed, suspicious or high-value orders; sensitive financial actions remain subject to authorised human approval.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §2: checkout/order creation and order-state model; §3: payment lifecycle and COD; §8: notification workflow; §14: order-level projections and state reconciliation.
- [Domain Model](DOMAIN_MODEL.md) §7: separate order, payment, fulfilment and return/refund lifecycles.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §6: `orders`, `order_items`, `order_events`, payment attempts and refunds; §7: shipments and tracking events.
- [API Contracts](../api/API_CONTRACTS.md) §§6–7 and §13.4: checkout/order placement and customer order access; §9 admin order actions.
- Supporting requirements: BIZ-008 maps the DB-019–DB-048 family; BIZ-009 explicitly includes DB-019 in its payment-method mapping.

**Uncertainty / evidence note**
- The order/payment/fulfilment separation and server-side transition controls are documented.
- Detailed configurable automation rules, escalation thresholds and complete exception handling remain open in the historical narrative.
- LTI-001 affects COD payment projection and order-completion semantics. Written advice is deferred by owner decision; the approved Phase 3 mapping remains unchanged. This inventory does not select an alternative.
- **Source status:** historical source verified; current design partly mapped; COD external evidence missing.

### DB-020 — Customer-requested order cancellations and changes

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.20 and §9, DB-020.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); detailed status matrix, policy defaults and workflows pending.

**Original decision wording (preserved):**

> Customer cancellation/change requests with owner-configurable rules by product/category, payment method, order/fulfilment status and time window; automatically apply eligible low-risk actions and route exceptions for staff review; refunds and material financial adjustments require authorised approval.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §2: order state and the rule that a cancellation request is not itself a cancellation; §6: return/refund lifecycle.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §16: `order_change_requests`; related order/event records in §6.
- [API Contracts](../api/API_CONTRACTS.md) §7: `POST /api/orders/{orderNumber}/change-requests`; §13.7: cancellation/change request contract; §9 refund approval/administration.
- Supporting requirements: BIZ-008 maps the DB-019–DB-048 family. The matrix does not isolate a separate BIZ row for DB-020.

**Uncertainty / evidence note**
- Request capture, server-side validation, separate request/decision/execution and authorised financial approval are represented.
- The detailed category/payment/status/time-window policy matrix, default cut-offs, permitted change types and exception thresholds remain pending.
- **Source status:** historical source verified; current design partly mapped; detailed policy evidence incomplete.

### DB-021 — Customer order tracking and delivery exception alerts

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.21 and §9, DB-021.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); courier capabilities, event mapping and thresholds pending.

**Original decision wording (preserved):**

> Customer-facing order timeline, courier tracking where supported, estimated delivery information and proactive alerts for delays, failed attempts or unusual tracking activity; distinguish live courier data from last recorded status.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §2: order and fulfilment states; §8: customer notifications; §14: order-level projections.
- [Domain Model](DOMAIN_MODEL.md) §§2–3 and §7: shipment/tracking relationship to orders.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §7: `shipments` and `tracking_events`.
- [API Contracts](../api/API_CONTRACTS.md) §7: customer order read; courier/provider event handling is covered by the webhook/idempotency contract in §10.
- Supporting requirements: BIZ-010 explicitly maps DB-021; BIZ-008 maps the broader DB-019–DB-048 family. The DB traceability matrix also identifies courier selection and tracking/COD API verification as open.

**Uncertainty / evidence note**
- The data model supports shipment-linked tracking events and the workflow distinguishes recorded status from independently supplied courier events.
- Courier selection, coverage, contract, event mapping, API/webhook capability, delay thresholds and manual fallback remain unverified.
- A dedicated customer tracking endpoint was not separately identified in the reviewed API contract sections; confirm whether the existing order-read response is intended to expose the customer-safe timeline.
- **Source status:** historical source verified; current data/workflow mapping found; courier/provider evidence missing and one API response detail unclear.

### DB-022 — Customer order notifications and delivery monitoring

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.22 and §9, DB-022.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); providers, templates, retry schedules and escalation rules pending.

**Original decision wording (preserved):**

> Email, SMS and WhatsApp order notifications with owner-configurable event/channel rules, eligible fallbacks, bounded retries, delivery-status tracking and staff alerts for important failures; transactional messages separated from marketing consent.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §8: notification and customer-language workflow.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §15: `notification_preferences`, `notification_outbox` and `notification_attempts`.
- [Schema Catalogue](SCHEMA_CATALOG.md) §11: notification/outbox/attempt records.
- [API Contracts](../api/API_CONTRACTS.md) §16 data/ownership mapping: notification dispatch through worker-owned outbox/attempt records.
- Supporting requirements: BIZ-014 explicitly maps DB-022; BIZ-008 maps the broader DB-019–DB-048 family.

**Uncertainty / evidence note**
- The notification records, preference/consent boundaries, retry/deduplication and operational failure handling have design references.
- Provider selection, sender registration, Nepal delivery capability, template approval, language content, costs, delivery receipts, retry intervals and event-to-channel mapping remain unverified or incomplete.
- **Source status:** historical source verified; current workflow/data mapping found; provider evidence and detailed configuration remain missing.

### DB-023 — Customer returns, exchanges and refunds

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.23 and §9, DB-023.
- Historical status: Business requirement selected (Option 4) on 16 December 2026; final legal review, policy matrix and detailed workflow required before launch.

**Original decision wording (preserved):**

> Configurable returns, exchanges and refunds workflow with customer requests, condition/evidence assessment, inspection, pickup coordination, escalation and authorised refund approval; mandatory compliance with Nepalese consumer/e-commerce law, including lawful used-goods distinctions and protection for genuine defect/mismatch/late-delivery claims.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §6: return states, inspection, exchange and refund controls; §14: return-request and refund-state reconciliation.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) §6: refunds; §14: `return_requests`, `return_items`, `return_inspections`.
- [Domain Model](DOMAIN_MODEL.md) §§2–3 and §7: returns/service domain and order-linked return requests.
- [API Contracts](../api/API_CONTRACTS.md) §7: customer return request and case listing; §9: return administration and refund approval/execution.
- Supporting requirements: BIZ-009 explicitly includes DB-023 in payment/refund scope; BIZ-011 maps DB-023–DB-030/DB-040; BIZ-008 maps the broader DB-019–DB-048 family. The DB traceability matrix identifies Nepal legal review as an open dependency.

**Uncertainty / evidence note**
- Request, inspection, remedy and refund-approval structures are present.
- Final Nepal legal interpretation, category-specific policy, statutory interaction, customer wording, pickup rules and response deadlines remain open. LTI-003 and LTI-004 are relevant external dependencies; LTI-005 may affect seller/customer responsibility.
- The historical decision is a selected business requirement, not proof that the final legal policy or launch acceptance has been approved.
- **Source status:** historical source verified; current workflow/data/API mapping found; legal approval evidence missing.

### DB-024 — Electronics warranty and after-sales support

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.24 and §9, DB-024.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); legal/provider verification and detailed schema/workflow pending.

**Original decision wording (preserved):**

> Configurable electronics warranty and after-sales workflow by product, supplier and manufacturer, with recorded terms, online claims, automated preliminary eligibility checks, claim tracking, staff escalation, and repair/replacement/refund tracking; refunds and material financial adjustments require authorised human approval.

**Current design references located**
- [Domain Model](DOMAIN_MODEL.md) §2: Returns and service module includes `warranty_cases`; §3: core entity relationships; §7: post-sale case separation.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md) includes `warranty_cases` at the additional customer/order-control records section.
- [API Contracts](../api/API_CONTRACTS.md) §16 data/ownership mapping includes warranty cases in the return/warranty/support data group.
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §6 mentions electronics warranty/repair claims as a case category; no separate detailed warranty lifecycle section was identified in the reviewed workflow.
- Supporting requirement: BIZ-011 maps DB-023–DB-030/DB-040, including the warranty requirement family.

**Uncertainty / evidence note**
- A warranty-case record and broad service-domain references exist.
- The reviewed canonical workflow/API sections do not identify a dedicated warranty claim endpoint or a complete warranty-specific state machine, supplier/manufacturer responsibility matrix, evidence rules or repair/replacement lifecycle.
- Verified warranty terms, supplier/manufacturer service capability and Nepal legal obligations remain external verification items.
- **Source status:** historical source verified; current foundation identified; detailed workflow/API traceability and external verification remain incomplete.

### DB-025 — Product recalls and safety warnings

**Historical source — source verified**
- [Decision history](PHASE_3_DECISION_HISTORY.md) §7.25 and §9, DB-025.
- Historical status: Approved by Business Owner on 16 December 2026 (Option 4); legal/regulatory verification and detailed schema/workflow pending.

**Original decision wording (preserved):**

> Owner-controlled product recall and safety-warning workflow with affected-product/order identification, stock quarantine and sale/dispatch blocking, supplier coordination, customer safety notifications, remedy tracking and auditable closure; urgent credible risks are escalated and stock release/closure require authorised human decisions.

**Current design references located**
- [Commerce Workflows](COMMERCE_WORKFLOWS.md) §4: stock ledger and rule that damaged/recalled/quarantined stock is unavailable for sale; §8: notification workflow.
- [Domain Model](DOMAIN_MODEL.md) §§2–3 and §7: product/inventory and order/fulfilment relationships, but no dedicated recall case lifecycle was identified in the reviewed sections.
- [Core Commerce Data Dictionary](CORE_COMMERCE_DATA_DICTIONARY.md): stock/inventory and notification records provide supporting foundations; no dedicated recall-case record was identified in the reviewed sections.
- [Schema Catalogue](SCHEMA_CATALOG.md): inventory, tracking and notification records are present; no dedicated recall-case table was identified in the reviewed catalogue.
- [Decision history](PHASE_3_DECISION_HISTORY.md) §9, DB-051 and DB-052: later decisions explicitly extend post-sale recall and product-safety incident handling around DB-025.
- Supporting requirement: BIZ-011 maps DB-023–DB-030/DB-040, including returns/warranty/recalls/customer grievances.

**Uncertainty / evidence note**
- The stock workflow has a generic recalled/quarantined-stock safeguard, and DB-051/DB-052 add related recall/safety requirements.
- The reviewed canonical sources do not yet identify a dedicated recall case/data model, affected-order/customer trace process, notification evidence lifecycle, remedy workflow or API contract for DB-025.
- Nepal legal/regulatory duties, product-category requirements and expert safety protocols remain unverified.
- **Source status:** historical source verified; shared safety/inventory foundations identified; dedicated recall design and external verification remain unclear/incomplete.

## 4. Cross-row findings — source discovery only

1. The exact historical decision entries and detailed narratives for all seven decisions were located. Their historical owner approval/selection statuses are preserved above.
2. The Phase 3 traceability matrix maps DB-019–DB-048 as one group to the commerce workflows, data dictionary, API contracts, RLS and integration/testing design. It expressly records that legal policy, invoice/tax rules, courier mapping and several product-safety details require further specification and professional verification.
3. The project Requirements Traceability Matrix provides more specific family mappings: BIZ-008 covers DB-019–DB-048; BIZ-009 explicitly includes DB-019–DB-023 and COD/payment controls; BIZ-010 explicitly includes DB-021; BIZ-011 covers DB-023–DB-030/DB-040; BIZ-014 explicitly includes DB-022. These are requirement-family mappings, not proof that every detailed acceptance criterion is complete.
4. The reviewed design sources are strongest for core order processing, cancellation/change requests, tracking records, notification records and returns/refunds. Warranty has a foundation record but incomplete detailed workflow/API evidence. Recall/safety has shared inventory/quarantine foundations and later related decisions, but a dedicated end-to-end recall case design was not identified in the reviewed canonical sources.
5. External legal, accounting, courier/provider and product-safety evidence remains outstanding where noted. This inventory does not create or close an LTI or finding.

## 5. Next controlled use

- Use this inventory as the source-reference starting point when the DB-019–DB-025 batch is formally reconciled under the merged classification rules.
- At that time, compare each row's original wording, historical approval status, current design references and supporting requirements before proposing any release class, typed gate flag or M0–M3 impact.
- Record unresolved evidence as uncertainty; do not infer classifications from adjacent IDs, keyword matches or grouped requirement ranges.
- Do not build the marketplace impact map from these seven rows alone. Complete the individually evidenced DB-001–DB-230 reconciliation first.

**Boundary:** Documentation only. No Phase 3 baseline change, code, SQL, migration, provider setup, integration, test execution or deployment. F-12 and F-20 remain open. Phase 4 has not started.
