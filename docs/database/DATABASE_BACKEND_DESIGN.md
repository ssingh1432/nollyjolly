# NollyJolly — Database and Backend Design

**Phase:** 3 — Database and Backend Design  
**Status:** In progress — proposed technical specifications; Business Owner review required  
**Baseline:** Approved Phase 1 Business Discovery and Phase 2 Architecture Design  
**Working branch:** `docs/phase-3-database-backend-reconciled`

> **Documentation only.** No Supabase project, database object, SQL migration, API route, application code, provider integration, VPS or production system has been created or changed by this design work. No coding or development is authorised.

## 1. Purpose

This document is the entry point for the database/backend design pack. It gives engineers one navigation point and establishes which document is authoritative for each technical subject. The historical working notes and approved decision detail are preserved separately in [PHASE_3_DECISION_HISTORY.md](PHASE_3_DECISION_HISTORY.md). Internal reconciliation findings are tracked in [STAGE_4_RECONCILIATION_LOG.md](STAGE_4_RECONCILIATION_LOG.md); this log is a review aid, not an approved technical specification.

## 2. Authoritative Phase 3 specifications

| Document | Authority |
|---|---|
| [DOMAIN_MODEL.md](DOMAIN_MODEL.md) | Domain boundaries, core entities, ownership and relationships |
| [SCHEMA_CATALOG.md](SCHEMA_CATALOG.md) | Exhaustive table and field-name catalogue; detailed SQL types are in the data dictionary |
| [CORE_COMMERCE_DATA_DICTIONARY.md](CORE_COMMERCE_DATA_DICTIONARY.md) | Canonical typed fields, nullability, defaults, field rules and relationships for the launch-support schema |
| [INDEX_AND_CONSTRAINT_CATALOG.md](INDEX_AND_CONSTRAINT_CATALOG.md) | Exact uniqueness, check, foreign-key indexing, concurrency and currency integrity rules |
| [TRACEABILITY_MATRIX.md](TRACEABILITY_MATRIX.md) | Maps DB-001 through DB-230 to design documents and open closure items |
| [ACCESS_CONTROL_RLS.md](ACCESS_CONTROL_RLS.md) | Actors, roles, permissions, scope, approvals and RLS outcomes |
| [COMMERCE_WORKFLOWS.md](COMMERCE_WORKFLOWS.md) | Checkout, order, payment, COD, stock, procurement, returns and approval state machines |
| [API_CONTRACTS.md](../api/API_CONTRACTS.md) | Server endpoints, actors, validation, errors, idempotency and side effects |
| [INTEGRATIONS_STORAGE_TESTING.md](INTEGRATIONS_STORAGE_TESTING.md) | Provider boundaries, webhooks, jobs, storage, migrations, backups and test strategy |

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
- Single-vendor business model; no marketplace seller/tenant architecture.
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
| Domain model | Reconciled proposed design; owner review required |
| Relational schema and field dictionary | Reconciled across 93 tables and all field names; owner review required |
| RLS and permission matrix | 93/93 table assignments with explicit client grant outcomes and safe projections; DB-007 awaits owner approval and implementation security tests |
| API and workflow contracts | Reconciled checkout/order/payment/COD/inventory/procurement and customer order identifiers; DB-008 awaits owner approval and implementation contract tests |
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
6. Any discrepancy between documents must be recorded and resolved before Phase 3 approval; engineers must not choose whichever interpretation is easiest.
7. Changes to approved business or architecture decisions require a documented proposal, impact analysis and Business Owner approval.
8. Technical defaults in these proposed specifications are not approved implementation authority until reviewed and accepted.

## 6. Phase 3 completion criteria

Phase 3 is not complete until:
- The domain model and ERD cover launch-critical and approved extension domains.
- Every launch-critical table has a complete typed field dictionary, nullability/defaults, keys, relationships, checks, indexes, sensitivity, retention and deletion behaviour.
- Every exposed table has explicit grants/RLS policy design and negative authorization tests.
- Checkout, order, payment, COD, inventory, procurement, returns and refund state machines are unambiguous.
- API contracts match the workflows and permissions.
- Webhook, outbox, job, storage and provider failure behaviour is specified.
- Migration, seed, backup, restore, rollback/forward-fix and test plans are complete.
- All open decisions and professional/provider verification dependencies are visible.
- Cross-document consistency checks pass and the Business Owner explicitly approves the Phase 3 design.

## 7. Explicit boundary

Completing or approving this design pack does not by itself authorise application coding, Supabase project creation, SQL execution, migration application, R2 bucket creation, provider configuration, infrastructure purchase, DNS changes or production deployment. The entire documentation programme and final cross-document audit must be approved before any coding or development begins.
