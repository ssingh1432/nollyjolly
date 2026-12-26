> **Read [ROADMAP.md](../../ROADMAP.md) first.** Status, roadmap and pull request statements below are dated history. They do not control coding.

# Stage 6 — Privacy documentation follow-up (DB-138–140)

Status: proposed documentation follow-up only; not a completed PR #61 classification batch. Historical Phase 3 decisions remain unchanged.

## Scope and source

Source: Phase 3 Decision History, DB-138 (consent and preferences), DB-139 (customer data rights), and DB-140 (retention). This note records outstanding business and privacy questions, not legal advice or implementation approval. Individual design and traceability mapping and release/marketplace classification remain pending.

| Decision | Business/privacy follow-up |
|---|---|
| DB-138 | Document purposes, notice versions, channel preferences, withdrawal and evidence; obtain Nepal legal and provider validation of lawful bases and retention. |
| DB-139 | Define request intake, guest verification, deadlines, human review, lawful refusals, processor acknowledgements and customer status updates; validate legal holds and backup expiry with advisers and providers. |
| DB-140 | Prepare category-specific retention schedules with purpose, trigger, jurisdiction, owner, legal basis, disposition and holds; validate periods and archive/backup handling with Nepal legal/accounting advisers. |

## Open dependencies

- Obtain professional advice and provider evidence before implementation; do not invent statutory periods or treat historical approval as legal clearance.
- Preserve the distinction between anonymisation and pseudonymisation; do not promise immediate deletion from immutable backups.
- No live customer data is accessed or changed. No technical security assessment is performed here; specialist review remains separate.
- No release class, marketplace classification, gate closure or Phase 3 amendment is asserted by this note. Do not count these rows as reconciled until the required individual review is complete.
- No marketplace impact map until all 230 decisions are individually reconciled. F-12 and F-20 remain open; Phase 4 has not started. COD deferral and LTI-001/LTI-004 remain unchanged.
- Documentation only: no code, SQL, migrations, integrations, provider setup, tests, deployment or launch work.
