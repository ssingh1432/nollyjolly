# NollyJolly — Documentation Authority Map

**Status:** Controlled documentation-normalisation baseline; approved decisions and historical records are preserved.  
**Date:** 24 December 2026  
**Scope:** Define the authoritative home for current facts and decisions before reducing duplicated full-text material. This map does not itself change any business or technical decision.

## 1. Authority rules

1. A decision has one canonical current record. Other documents may summarise its operational impact, but should link to the canonical record rather than reproduce the full decision.
2. Domain specifications remain authoritative for their own technical detail. An owner decision does not replace the physical schema, API, workflow, privacy or security specification.
3. The current project status is a summary, not a substitute for the underlying decision, evidence or technical contract.
4. Dated checkpoints, approval records, superseded wording and audit evidence are historical evidence. Do not silently delete or rewrite them. If historical text is misleading, add a dated precedence/supersession note and link to the controlling record.
5. A link is not evidence that a gate is closed. Each gate must retain its own evidence, owner, status and acceptance record.
6. Planned tests are not executed tests. Test specifications remain in the traceability register; actual execution evidence must be recorded separately.
7. Where two documents appear to conflict, do not guess which one controls. Record the conflict, identify the latest attributable owner decision or approved technical source, and reconcile it through a reviewed documentation change.

## 2. Canonical authority by information type

| Information type | Canonical source | Supporting documents and permitted use |
|---|---|---|
| Coding order and precedence between documents | `ROADMAP.md` | Older phase lists are history or documentation subjects. |
| Current project phase, overall status, open gates and next actions | `PROJECT_STATUS.md` | Other files may state local status but must not present an older checkpoint as current. |
| Business Owner decisions and decision history | `DECISIONS.md` | Domain documents may restate only the operational consequence and link to the decision. Preserve dated approvals and superseded wording. |
| Business scope decisions and their cross-phase impact | `docs/business/OWNER_SCOPE_DECISIONS_AND_IMPACT_ASSESSMENT.md` | Project status may summarise current scope; detailed rationale and impact stay in this source. |
| Stage 6 audit criteria and completion evidence | `docs/STAGE_6_COMPLETION_CRITERIA.md` and `docs/STAGE_6_FINAL_AUDIT.md` | The consolidated gap assessment tracks findings and disposition; it must not redefine completion criteria. |
| Cross-document gap status and reconciliation | `docs/STAGE_6_CONSOLIDATED_GAP_ASSESSMENT.md` | Status file summarises material blockers; source documents retain technical detail. |
| DB-001–DB-230 decision classification and release/marketplace impact | `docs/database/DB_DECISION_RELEASE_AND_MARKETPLACE_IMPACT_REGISTER.md` | The source-verification register records source evidence and confidence; do not duplicate the entire classification table. |
| DB-010–DB-018 owner-approved decision text | `DECISIONS.md` | `docs/database/CATALOGUE_INVENTORY_GAP_DESIGN.md` retains unique domain-specific technical specification. Other documents retain only their local schema, API, workflow, source, status or test detail and link to the owner-approved decision text. |
| DB-010–DB-018 source verification, evidence confidence and unresolved source mapping | `docs/database/DB_010_018_SOURCE_VERIFICATION.md` | Do not copy its full source tables into other documents. Link to the exact decision/source row. |
| Logical entities, relationships and domain boundaries | `docs/database/DOMAIN_MODEL.md` | Data dictionary and schema catalogue refine the logical model; neither silently changes domain policy. |
| Typed fields, meanings, nullability and field-level rules | `docs/database/CORE_COMMERCE_DATA_DICTIONARY.md` | Schema catalogue references table/field definitions; APIs and workflows describe usage, not duplicate the whole dictionary. |
| Logical table inventory and table-level catalogue | `docs/database/SCHEMA_CATALOG.md` | Domain model and data dictionary provide semantic detail; do not maintain a second full table catalogue elsewhere. |
| API request/response and contract behaviour | `docs/api/API_CONTRACTS.md` | Workflow documents may link to the relevant endpoint/contract rather than reproduce payloads. |
| Business and system workflow/state transitions | `docs/database/COMMERCE_WORKFLOWS.md` | API contracts describe interface behaviour; the workflow source owns end-to-end state transitions. |
| Authentication, authorization and RLS design | `docs/database/ACCESS_CONTROL_RLS.md` and `docs/security/THREAT_MODEL.md` | Privacy requirements remain in the privacy source; actual deployed configuration and test evidence are separate gates. |
| Personal-data purpose, minimisation, retention and privacy controls | `docs/privacy/DATA_GOVERNANCE.md` | Legal interpretation and external advice remain in the LTI records; provider evidence remains in due diligence records. |
| Nepal legal-to-technical issue status | `docs/compliance/LEGAL_TECHNICAL_IMPACT_REGISTER.md` | Detailed proposed controls and professional questions remain in `docs/compliance/LTI_RESOLUTION_DESIGN.md`; neither is legal advice. |
| Provider selection, security terms, data processing and exit evidence | `docs/operations/PROVIDER_DUE_DILIGENCE.md` | Provider-specific contracts and written confirmations are evidence attachments/records; generic design text is not proof. |
| Requirement-to-test mapping and planned acceptance cases | `docs/testing/REQUIREMENT_TEST_TRACEABILITY.md` | Test execution results/evidence must be added only after a real test run against a recorded build/environment. |

## 3. Normalisation approach

Use small, reviewable batches. For each batch:

1. Identify an exact repeated passage and all copies.
2. Confirm the canonical source contains the complete, approved and current wording.
3. Confirm whether each copy is a historical record, a current summary, or an accidental full-text duplicate.
4. Preserve historical approval and audit evidence. Do not remove a dated record merely to reduce line count.
5. Replace only unnecessary current full-text copies with a short context-appropriate summary and a relative link to the canonical section.
6. Keep domain-specific requirements in the document that owns them; do not replace a real API, field, workflow or test specification with a generic link.
7. Check relative links, heading anchors, cross-document references and searchability.
8. Compare before/after content and report exactly what was shortened, what was retained and why.
9. Run a cross-document consistency check and obtain review before merging each batch.

## 4. Explicit exclusions

This authority map does not:
- approve a new business, pricing, payment, authentication, privacy or security policy;
- close F-12, F-20 or any LTI gate;
- declare Stage 6 complete;
- approve a schema, API, migration, implementation or test execution;
- authorise removal of historical or previously approved wording;
- imply that all repeated text is erroneous. Repetition required for traceability, context or a self-contained operational contract may remain where justified.

## 5. Initial normalisation candidates

The first candidate is repeated DB-010–DB-018 owner-decision prose copied across status, decision, schema, API, workflow, data-dictionary, source-verification, gap-assessment and test documents. Each passage must be classified individually; the canonical owner decision remains in `DECISIONS.md`, while domain-specific technical requirements remain in their respective technical source.

The second candidate is repeated legal/provider gate summaries. These should be shortened only where the LTI register or provider due-diligence source already contains the authoritative current disposition. Local documents must retain the gate consequence that is material to their own scope.

No mass replacement is approved by this map. Each normalisation batch requires its own exact scope and diff review.
