# NollyJolly — Database and Backend Design

**Phase:** 3 — Database and Backend Design  
**Status:** Completed and approved by the Business Owner on 18 December 2026; design only  
**Baseline:** Approved Phase 1 Business Discovery and Phase 2 Architecture Design  
**Merged review:** [PR #5](https://github.com/ssingh1432/nollyjolly/pull/5) — merged to `main` on 18 December 2026

> **Documentation only.** No Supabase project, database object, SQL migration, API route, application code, provider integration, VPS or production system has been created or changed by this design work. No coding or development is authorised.

## 1. Purpose

This document is the entry point for the database/backend design pack. It gives engineers one navigation point and establishes which document is authoritative for each technical subject. The historical working notes and approved decision detail are preserved separately in [PHASE_3_DECISION_HISTORY.md](PHASE_3_DECISION_HISTORY.md). Stage 4 reconciliation and approval evidence is recorded in [STAGE_4_RECONCILIATION_LOG.md](STAGE_4_RECONCILIATION_LOG.md). The reconciled technical specifications in this design pack are approved design artifacts, not implementation evidence.

## 2. Authoritative Phase 3 specifications

| Document | Authority |
|---|---|
| [DOMAIN_MODEL.md](DOMAIN_MODEL.md) | Domain boundaries, core entities, ownership and relationships |
| [SCHEMA_CATALOG.md](SCHEMA_CATALOG.md) | Exhaustive table and field-name catalogue; detailed SQL types are in the data dictionary |
| [CORE_COMMERCE_DATA_DICTIONARY.md](CORE_COMMERCE_DATA_DICTIONARY.md) | Canonical typed fields, nullability, defaults, field rules and relationships for the launch-support schema |
| [INDEX_AND_CONSTRAINT_CATALOG.md](INDEX_AND_CONSTRAINT_CATALOG.md) | Exact uniqueness, check, foreign-key indexing, concurrency and currency integrity rules |
| [TRACEABILITY_MATRIX.md](TRACEABILITY_MATRIX.md) | Maps DB-001 through DB-230 to Phase 3 technical design documents and open closure items |
| [ACCESS_CONTROL_RLS.md](ACCESS_CONTROL_RLS.md) | Actors, roles, permissions, scope, approvals and RLS outcomes |
| [COMMERCE_WORKFLOWS.md](COMMERCE_WORKFLOWS.md) | Checkout, order, payment, COD, stock, procurement, returns and approval state machines |
| [API_CONTRACTS.md](../api/API_CONTRACTS.md) | Server endpoints, actors, validation, errors, idempotency and side effects |
| [INTEGRATIONS_STORAGE_TESTING.md](INTEGRATIONS_STORAGE_TESTING.md) | Provider boundaries, webhooks, jobs, storage, migrations, backups and test strategy |

Project-wide requirements traceability is maintained separately in [REQUIREMENTS_TRACEABILITY_MATRIX.md](../REQUIREMENTS_TRACEABILITY_MATRIX.md). It maps Phase 1 business requirements and master-prompt modules across workflows, database/API, authorization, privacy, operations, compliance and tests. This Phase 3 matrix remains the detailed authority for DB-001 through DB-230.

Supporting engineering standards:
- [Database Standards](STANDARDS.md)
- [API and Application Conventions](../api/CONVENTIONS.md)
- [Security Baseline](../../SECURITY.md)
- [Architecture Design Document](../architecture/ARCHITECTURE_DESIGN.md)
- [Business Discovery](../business/DISCOVERY.md)
- [Project Decision Register](../../DECISIONS.md)

## 3. Scope and design rules

The design follows the approved architecture:
- PostgreSQL through Supabase; Supabase Auth for identity.
- Next.js server-side application layer and modular monolith.
- Launch business model: sole-owner, single-vendor retail. The owner-approved future marketplace-seller capability is disabled at launch and is not included in this approved Phase 3 schema/tenant design. Any future marketplace-seller tenancy, seller records, payment allocation or settlement model requires separate legal/provider clearance, a controlled design amendment and explicit owner approval before implementation.
- NPR customer-facing currency; NPR/INR/USD supplier/import cost support.
- Exact monetary arithmetic, immutable order snapshots, append-only stock movement history and idempotent payment processing.
- Separate development/staging and production environments; no production customer data in non-production.
- RLS on every exposed-schema table, plus server-side authorization.
- No privileged key or secret in browser code.
- Human approval for protected financial, legal, pricing, procurement and privileged-access actions.
- Future capabilities are modular and staged; approval of a capability does not automatically make it launch scope.

## 4. Design status

| Area | Current state |
|---|---|
| Business and architecture baseline | Approved in Phases 1 and 2 |
| Database engine and identity provider | Approved direction: PostgreSQL/Supabase and Supabase Auth |
| Domain model | Reconciled design; Business Owner approved 18 December 2026 |
| Relational schema and field dictionary | 99 tables: 93 approved 18 December 2026 plus 6 approved 22 December 2026; the 6 additions were checked for dictionary/schema/RLS table-name parity only |
| RLS and permission matrix | 99/99 table assignments with explicit client grant outcomes and safe projections; DB-007 design approved 18 December 2026, 6 additions approved 22 December 2026; implementation security tests remain required |
| API and workflow contracts | Reconciled checkout/order/payment/COD/inventory/procurement and customer order identifiers; DB-008 design approved; implementation contract tests remain required |
| Integration, storage, migration and test strategy | Proposed; provider/plan-specific verification remains open |
| Legal/tax/invoice/retention rules | Require qualified Nepal professional review |
| Provider API details | Require official current documentation and merchant/provider onboarding |
| Supabase region/plan/PITR | Verify at project creation/purchase time |

## 5. Engineering consistency rules

1. The schema catalogue is the source of truth for proposed table names and relationships.
2. The access-control document is the source of truth for intended actor permissions and RLS outcomes.
3. The workflow document is the source of truth for state transitions and transactional invariants.
4. API contracts must implement the workflow and permission rules; they may not weaken them.
5. Integration events must enter through verified, deduplicated inbox processing and leave through the transactional outbox.
6. Any discrepancy between documents must be recorded and resolved before implementation; engineers must not choose whichever interpretation is easiest.
7. Changes to approved business or architecture decisions require a documented proposal, impact analysis and Business Owner approval.
8. Technical design decisions in this pack are approved for documentation purposes; they do not authorise implementation.

## 6. Phase 3 completion criteria and approval record

The following design-phase criteria were reviewed and accepted:
- [x] The domain model and ERD cover launch-critical and approved extension domains.
- [x] Every launch-critical table has a complete typed field dictionary, nullability/defaults, keys, relationships, checks, indexes, sensitivity, retention and deletion behaviour.
- [x] Every exposed table has explicit grants/RLS policy design and negative authorization test specifications (execution remains a later implementation gate).
- [x] Checkout, order, payment, COD, inventory, procurement, returns and refund state machines are specified.
- [x] API contracts match the workflows and permissions.
- [x] Webhook, outbox, job, storage and provider failure behaviour is specified.
- [x] Migration, seed, backup, restore, rollback/forward-fix and test plans are specified.
- [x] All open decisions and professional/provider verification dependencies are visible.
- [x] Cross-document consistency checks passed and the Business Owner explicitly approved the Phase 3 design on 18 December 2026; PR #5 was merged to `main`.

## 7. Explicit boundary

Approval of this design pack does not authorise application coding, Supabase project creation, SQL execution, migration application, R2 bucket creation, provider configuration, infrastructure purchase, DNS changes or production deployment. The entire documentation programme and final cross-document audit must be approved before any coding or development begins.
