# Backup, Restore and Disaster Recovery Design

**Status:** Planning target; no production database, storage bucket or backup job is configured.  
**Source of truth:** Approved Architecture Design and this recovery procedure.  
**Owner:** Business Owner accepts recovery objectives and cost; Developer / Technical Lead designs, tests and records recovery.

## 1. Recovery objectives

| Objective | Planning target | Qualification |
|---|---|---|
| RPO | 1 hour | Only if point-in-time recovery or equivalent is available, enabled, affordable and successfully tested. Otherwise publish the actual achievable RPO from the selected backup schedule. |
| RTO | 8 hours | Engineering target, not a guarantee. Must be tested against the actual VPS, Supabase plan, data volume, provider support and recovery access. |
| Retention | Daily backups for 30 days | Initial target; legal, tax, customs and dispute records may require longer retention or separate archival. |
| Restore test | Monthly | Restore to an isolated environment and verify data, media references and critical business invariants. |

Never claim an RPO/RTO until the selected service plan and a timed restore exercise demonstrate it.

## 2. What must be recoverable

- PostgreSQL business data, schema, constraints, functions, policies and migration history.
- Supabase Auth configuration and identity recovery dependencies to the extent supported/exportable.
- R2 product media, customer evidence and approved business documents.
- Application source code, release tags and deployment configuration.
- Non-secret environment/configuration inventory and documented secret names.
- DNS/domain configuration and account recovery information.
- Payment, courier, messaging and webhook reconciliation references.
- Audit, invoice, transaction, grievance and financial records.
- Operational runbooks and recovery procedures.

Do not put live secrets, private keys or production credentials into Git or ordinary backup archives. Keep secrets in an appropriately protected provider/secret manager and maintain a separate controlled recovery method.

## 3. Backup design requirements

### Database
- Verify the actual Supabase plan's backup frequency, retention, PITR availability, restore method, region and pricing before selecting a production plan.
- Use provider-managed backups plus an independent export/backup where technically and legally appropriate.
- Backups must be encrypted in transit and at rest.
- Restrict backup creation, read and deletion to explicitly approved, named people and least-privilege scopes. At launch, these responsibilities must map to the Business Owner and Developer / Technical Lead in the Responsibility Matrix; do not infer a separate recovery team or grant blanket administrator access. Exact grants, emergency scope and approval/review workflow remain subject to F-12 and must be approved before implementation.
- Keep at least one recovery copy outside the normal production account/credential blast radius where practical.
- Preserve schema/migration version and timestamp with every backup.
- Never assume a dashboard success badge proves recoverability.

### Object storage
- Confirm Cloudflare R2 support, object versioning/retention options, lifecycle behaviour, export method and costs before implementation.
- Back up object keys, metadata, access policy and the actual objects needed for recovery.
- Keep relational references and object keys consistent.
- Do not make private customer uploads public as a shortcut during recovery.

### Application and configuration
- Source code is versioned in GitHub; tag approved releases and preserve the exact commit used for each release.
- Keep deployment configuration and infrastructure decisions documented.
- Maintain an inventory of required environment variables by name, owner and rotation procedure, without values.
- Protect domain registrar, Cloudflare, GitHub and hosting recovery methods with MFA and restricted access.

## 4. Restore procedure

1. Declare recovery event and record incident/change ID.
2. Identify the last known-good recovery point and estimate data loss.
3. Confirm backups are not affected by the same compromised credentials or failure.
4. Create an isolated recovery environment; block public traffic and disable outbound payment, email, SMS and courier actions.
5. Restore PostgreSQL and apply only the migration state consistent with the selected recovery point.
6. Restore required object storage and verify object references.
7. Restore the application from the exact approved source commit and documented configuration.
8. Verify authentication, access policies, RLS, grants and server secrets.
9. Run schema and data integrity checks.
10. Reconcile orders, payments, refunds, COD, stock reservations, inventory ledger, invoices, shipments and audit events against provider/bank/courier evidence.
11. Run smoke, security and critical workflow tests.
12. Obtain Developer / Technical Lead confirmation and Business Owner approval before public traffic is restored.
13. Record elapsed recovery time, estimated data loss, discrepancies and follow-up actions.

## 5. Minimum restore validation

- Database schema and migration version are correct.
- All critical tables and foreign-key relationships are present.
- Order totals match immutable item snapshots and payment records.
- Payment state is based on verified provider facts, not client redirects.
- Refund and COD evidence is present and reconcilable.
- Inventory ledger and balance projections agree.
- Active reservations do not create overselling or duplicate consumption.
- Invoice and grievance records are preserved.
- Required R2 objects resolve and remain private where appropriate.
- RLS, column grants, service-principal scope and staff/customer isolation pass negative tests.
- No test-mode or restored environment can send real customer messages or trigger real payments.

## 6. Backup monitoring and failure response

Monitor:
- Last successful database backup and export.
- Backup age, size and expected growth.
- Object backup/version status.
- Encryption and access-control status.
- Failed or incomplete jobs.
- Storage capacity and provider cost.
- Backup deletion/permission changes.
- Restore test date and result.

A missed backup, unexpected deletion or loss of recovery access is an incident. Escalate according to the Incident Response Plan. Do not silently reset retention or reduce recovery scope to save cost.

## 7. Recovery exercises

Monthly:
- Restore a representative database backup into an isolated environment.
- Restore a sample of product and private document objects.
- Run integrity and access-control tests.
- Time the exercise and record actual RPO/RTO achieved.
- Verify that no external side effects were triggered.
- Record defects and corrective actions.

At least annually and after major architecture changes:
- Rehearse a full environment recovery, including domain/DNS access, application host, database, object storage, secrets rotation and provider reconciliation.

## 8. Decisions that remain open

- Supabase plan and exact PITR/backup features, limits, retention and pricing.
- Independent backup destination, encryption key ownership and immutable/versioned copy method.
- R2 versioning/backup/export design and cost.
- Named backup operator and emergency recovery approval assignments within the two-person model; exact access grants, emergency scope and compensating review remain subject to F-12 and owner approval.
- Actual RPO/RTO achievable after a timed end-to-end exercise.
- Longer retention periods required by tax, customs, employment, warranty or litigation rules.

No production backup capability is claimed until it is configured and a restore test has passed.
