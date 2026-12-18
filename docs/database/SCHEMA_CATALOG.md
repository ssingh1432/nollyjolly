# NollyJolly — Logical Schema Catalogue

**Detailed launch-field dictionary:** [CORE_COMMERCE_DATA_DICTIONARY.md](CORE_COMMERCE_DATA_DICTIONARY.md). This catalogue provides the broader module/table inventory.

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
**Scope:** Logical relational schema; not executable SQL

> This is a logical data dictionary for engineering review. It is not a migration file and must not be executed as SQL.

## 1. PostgreSQL conventions

| Concern | Standard |
|---|---|
| Primary identifiers | UUID |
| Timestamps | timestamptz; persist instants in UTC and display in Nepal time |
| Calendar dates | date only for date-only concepts |
| Money | numeric(18,4) plus char(3) ISO currency code; round at the commercial boundary using currency-specific rules |
| Quantities | numeric(18,3) only where fractional quantities are needed; otherwise integer |
| FX/percentage rates | numeric(18,8), with documented rounding |
| Status values | text with database CHECK constraints and application transition validation |
| Flexible attributes | jsonb only for validated flexible attributes/provider payloads, not core commerce fields |
| Soft deletion | Explicit archive/active state only where restoration/history is needed |
| Audit | Append-only event records; corrections are new events |

Every table requires a documented purpose, owner, sensitivity class, retention rule, indexes, RLS policy and deletion behaviour before migration approval.

## 2. Schema namespaces

| Schema | Purpose | Exposure |
|---|---|---|
| public | Customer catalogue reads and business tables requiring controlled Supabase Data API access | Expose only what is needed; RLS on every table |
| app_private | Permission helpers, workflow support and internal records | Not exposed through Data API |
| integration | Webhook inbox/outbox, provider mapping and execution records | Not exposed directly to customers |
| audit | Append-only security/business audit and privileged-operation evidence | Not exposed through Data API |
| reporting | Approved privacy-filtered views/materialisations | Not exposed by default; each view receives a security review |

A private schema is not automatically secure; grants and RLS still require deliberate configuration. Client-facing views must use security-invoker semantics where supported by the selected PostgreSQL version or remain private behind an authorised server endpoint.

## 3. Shared columns and lifecycle rules

Mutable business entities generally include:
- id uuid primary key
- created_at timestamptz not null
- updated_at timestamptz not null
- created_by uuid null where a human actor is meaningful
- updated_by uuid null where a human actor is meaningful

Do not add these mechanically to immutable ledger/event tables; those tables capture actor and event time at insertion. Use explicit version numbers for concurrent edits and historical interpretation. Use optimistic concurrency for admin edits to products, supplier terms and configuration.

## 4. Identity and access tables

| Table | Principal columns | Key constraints and relationships | Purpose / sensitivity |
|---|---|---|---|
| profiles | id uuid, display_name text, preferred_language text, email_display text null, phone_display text null, avatar_object_key text null | id PK/FK to auth.users.id; language in ne/en/hi | Application profile; confidential |
| customer_profiles | user_id uuid, marketing_consent_state text, marketing_consent_updated_at timestamptz null, customer_state text | user_id PK/FK to profiles; consent state constrained | Customer preferences/status; confidential |
| staff_members | user_id uuid, employee_reference text, employment_state text, primary_warehouse_id uuid null, joined_on date null, ended_on date null | user_id PK/FK to profiles; employee reference unique when present | Staff identity; restricted |
| roles | id uuid, role_key text, display_name text, is_system_role boolean, is_active boolean | unique role_key; protected system roles | Named permission bundles; internal |
| permissions | id uuid, permission_key text, module_key text, action_key text, description text | unique permission_key; catalogue controlled by reviewed migrations | Atomic capabilities; internal |
| role_permissions | role_id uuid, permission_id uuid, granted_at timestamptz, granted_by uuid | composite PK; FKs restrict delete | Role-to-permission mapping; restricted |
| user_role_assignments | id uuid, user_id uuid, role_id uuid, scope_type text, scope_id uuid null, valid_from timestamptz, valid_until timestamptz null, granted_by uuid | valid period check; indexes by user/role/scope | Effective staff roles/scope; restricted |
| user_permission_overrides | id uuid, user_id uuid, permission_id uuid, effect text, scope_type text, scope_id uuid null, valid_until timestamptz null, reason text, approved_by uuid null | explicit allow/deny; temporary overrides expire | Exceptional permissions; restricted |
| approval_requests | id uuid, action_type text, resource_type text, resource_id uuid, requested_by uuid, status text, reason text, payload_snapshot jsonb | requester cannot approve own request where separation is required | Human approval workflow; restricted |
| approval_decisions | id uuid, approval_request_id uuid, decided_by uuid, decision text, reason text, decided_at timestamptz | append-only decision history | Approval evidence; restricted |

Authorization must never rely on user-editable user_metadata. Permission changes are server-mediated, audited and revalidated for sensitive actions.

## 5. Catalogue tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| categories | id uuid, parent_id uuid null, category_key text, is_active boolean, sort_order integer | unique category_key; parent cannot equal self; prevent cycles | Category tree |
| category_translations | category_id, language_code, name, description, seo_title, seo_description | composite PK category/language; language ne/en/hi | Multilingual category content |
| products | id uuid, product_code text, primary_category_id uuid, brand_id uuid null, publication_state text, published_at timestamptz null | unique product_code; primary category FK; constrained publication state | Product identity |
| product_translations | product_id, language_code, name, slug, short_description, description, seo fields, content_state | unique language/slug; approved translation required for publication | Multilingual product content |
| product_categories | product_id uuid, category_id uuid | composite PK; additional categories only; category_id differs from products.primary_category_id | Additional category assignments |
| brands | id, name, slug, website_url nullable, verification_state | unique slug; provenance for material brand claims | Brand reference |
| product_variants | id uuid, product_id uuid, sku text, barcode text null, variant_label text, is_active boolean, fulfilment_mode text | unique SKU; unique barcode when present; FK to product | Independently purchasable item |
| preorder_rules | id uuid, variant_id uuid, maximum_preorder_quantity integer, supplier_product_id uuid, purchase_order_id uuid null, expected_availability_date date null, customer_terms_version text, status text, approved_by uuid null | approved supply/cap required before activation | Controlled preorder availability |
| preorder_allocations | id uuid, preorder_rule_id uuid, order_item_id uuid, quantity integer, status text | quantity cap enforced transactionally | Preorder-to-order allocation |
| product_attribute_definitions | id, category_id, attribute_key, label, data_type, unit_code, is_variant_defining, is_filterable, is_required, validation_rules jsonb | unique category/key; data type constrained | Category data rules |
| product_attribute_values | id, product_id, attribute_definition_id, value_text, value_numeric, value_boolean, value_json | exactly one typed value; unique product/definition | Product specifications |
| variant_attribute_values | id, variant_id, attribute_definition_id, typed value fields | exactly one typed value; only variant-defining attributes | Size/colour/capacity options |
| product_media | id, product_id, variant_id nullable, object_key, media_type, alt_text, sort_order, publication_state | unique object key; variant belongs to product | Product media reference |
| size_chart_templates | id, category_id, chart_name, measurement_subject | subject distinguishes body from garment | Reusable charts |
| size_chart_versions | id, template_id, version_number, unit_code, published_at | unique template/version; published versions immutable | Versioned chart |
| size_chart_measurements | id, chart_version_id, measurement_key, label, sort_order | unique chart/key | Measurement dimensions |
| size_chart_values | id, chart_version_id, size_label, measurement_id, minimum_value, maximum_value, nominal_value | unique chart/size/measurement; range checks | Size values |
| product_size_chart_assignments | product_id, chart_version_id, override_state | product PK; explicit chosen chart | Product chart assignment |

### Pricing and promotions

| Table | Key columns and types | Constraints / relationships | Purpose |
|---|---|---|---|
| variant_prices | id uuid, variant_id uuid, currency_code char(3), selling_price numeric(18,4), compare_at_price numeric(18,4) null, effective_from timestamptz, effective_until timestamptz null, approval_reference uuid null | no overlapping effective price periods for same variant/currency; approved change reference | Current and scheduled approved prices |
| price_history | id uuid, variant_id uuid, old_price numeric(18,4) null, new_price numeric(18,4), currency_code char(3), reason text, changed_by uuid, approved_by uuid null, effective_at timestamptz | append-only; link to approval where required | Price audit history |
| promotion_campaigns | id uuid, campaign_key text, status text, starts_at timestamptz, ends_at timestamptz, discount_type text, discount_value numeric(18,4), budget_cap numeric(18,4) null, approval_reference uuid | valid dates, caps, stacking and margin rules; approval before activation | Owner-approved promotion rules |
| coupons | id uuid, promotion_id uuid, code_hash text, usage_limit integer null, per_customer_limit integer null, is_active boolean | unique code hash; usage limits enforced transactionally | Coupon codes; raw secret code is not stored |
| coupon_redemptions | id, coupon_id, order_id, customer_id nullable, idempotency_key, request_hash, redeemed_at | unique idempotency key and coupon/order pair; usage limits enforced under coupon-row lock | Coupon usage history |
| order_promotions | id uuid, order_id uuid, promotion_id uuid, coupon_id uuid null, discount_amount numeric(18,4), currency_code char(3), rule_snapshot jsonb | immutable order-time snapshot | Applied promotion and discount allocation |

Product variants must not carry independent free-text prices that can drift from the approved pricing model. Current price is resolved from pricing records and snapshotted into orders.

## 6. Supplier and procurement tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| suppliers | id, supplier_code, legal_name, country_code, supplier_state, risk_state | unique supplier code; country/state validated | Supplier master; confidential |
| supplier_contacts | id, supplier_id, name, role, email, phone, is_primary | supplier FK | Supplier contacts |
| supplier_documents | id, supplier_id, document_type, object_key, issued_on, expires_on, verification_state | private storage object | Compliance evidence; restricted |
| supplier_products | id, supplier_id, variant_id, supplier_sku, minimum_order_quantity, lead_time_days, quoted_cost, currency_code, valid_from, valid_until | positive cost/MOQ; supplier and variant FKs | Supplier quote history |
| purchase_orders | id, po_number, supplier_id, status, currency_code, ordered_at, approved_by, expected_at, totals | unique PO number; approval before sent/committed state | Supplier commitment |
| purchase_order_items | id, purchase_order_id, variant_id, description_snapshot, quantity_ordered, unit_cost, currency_code | positive quantity/cost | Ordered item snapshot |
| goods_receipts | id, purchase_order_id, warehouse_id, received_at, received_by, receipt_state | PO/warehouse/staff FKs; in_progress/inspected/partially_accepted/accepted/disputed/closed | Physical receipt |
| goods_receipt_items | id, goods_receipt_id, purchase_order_item_id, quantity_received, quantity_accepted, quantity_damaged, quantity_rejected | non-negative; accepted+damaged+rejected <= received | Inspection outcome |
| landed_cost_batches | id, purchase_order_id, currency_code, allocation_method, status | PO FK; batch totals reconcile | Cost allocation batch |
| landed_cost_expenses | id, batch_id, expense_type, amount, currency_code, source_reference, evidence_object_key | positive amount; evidence/actor recorded | Freight/customs/insurance/etc. |
| landed_cost_allocations | id uuid, landed_cost_expense_id uuid, purchase_order_item_id uuid, allocated_amount numeric(18,4), currency_code char(3), allocation_basis numeric(18,6) | FK to source expense and PO item; unique expense/item pair; batch reconciliation | Item-level allocated landed cost |

A purchase order is not proof of payment or receipt. Supplier invoice approval, payment and goods receipt are separate controls.

## 7. Inventory tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| warehouses | id, warehouse_code, name, address_snapshot jsonb, location_state, is_active | unique warehouse code | Physical stock location |
| inventory_balances | variant_id, warehouse_id, on_hand, reserved, damaged, version, updated_at | composite PK; non-negative quantities; reserved + damaged <= on_hand; available = on_hand-reserved-damaged; version increments atomically | Transactional availability projection |
| inventory_movements | id, variant_id, warehouse_id, movement_type, quantity_delta, reference_type, reference_id, actor_id, occurred_at, reason, idempotency_key | append-only; non-zero delta; unique source/idempotency reference | Authoritative stock ledger |
| stock_reservations | id, order_id, status, idempotency_key, expires_at, created_at, released_at | order_id required; created atomically with order; no checkout-session-owned hold | Order-owned stock hold |
| stock_reservation_items | id uuid, reservation_id uuid, variant_id uuid, warehouse_id uuid, quantity integer | positive quantity; unique reservation/variant/warehouse | Reserved quantities |
| stock_reservation_events | id uuid, reservation_id uuid, event_type text, actor_type text, actor_id uuid null, reason text null, occurred_at timestamptz | append-only; controlled event types | Reservation lifecycle history |
| stock_counts | id, warehouse_id, status, started_at, completed_at, approved_by | controlled transitions; approval before adjustment | Stocktake |
| stock_count_items | id, stock_count_id, variant_id, system_quantity, counted_quantity, variance | unique count/variant | Count evidence |
| stock_transfers | id, from_warehouse_id, to_warehouse_id, status, requested_by, approved_by | source and destination differ | Inter-warehouse transfer |
| stock_transfer_items | id, transfer_id, variant_id, quantity_requested, quantity_dispatched, quantity_received | non-negative; received <= dispatched | Transfer lines |

Every balance change must occur in the same transaction as its inventory movement and reservation adjustment. The balance projection must reconcile to the ledger.

## 8. Customer, cart and checkout tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| customer_addresses | id, customer_id, label, recipient/contact fields, structured address, latitude/longitude nullable, is_default | customer FK; coordinate range; one default per customer | Saved addresses; confidential |
| carts | id, customer_id nullable, guest_session_hash nullable, status, currency_code, expires_at | exactly one customer or guest identity; never store raw guest secret | Shopping cart |
| cart_items | id, cart_id, variant_id, quantity, added_at | unique cart/variant; positive quantity | Cart lines; price revalidated |
| checkout_sessions | id (= API quote_id), cart_id, customer_id nullable, guest_contact_snapshot jsonb, delivery_snapshot jsonb, quote_snapshot jsonb nullable, quoted_at nullable, status, idempotency_key, request_hash, expires_at | immutable quote snapshot; quote does not reserve stock; unique actor/operation idempotency scope | Checkout and quote progression |
| guest_order_access_tokens | id uuid, order_id uuid, token_hash text, purpose text, verified_channel text, expires_at timestamptz, revoked_at timestamptz null | unique token hash; raw token never stored; narrow purpose/expiry | Secure guest order access |
| customer_consent_events | id, customer_id nullable, guest_reference nullable, consent_type, decision, policy_version, captured_at, source | append-only consent evidence | Consent history |
| notification_preferences | id, customer_id, channel, message_type, language_code, frequency, quiet_hours jsonb, enabled | unique customer/channel/message type; essential security/order messages handled separately | Communication preferences |

## 9. Orders, payments and fulfilment tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| orders | id, order_number, customer_id nullable, guest_contact_snapshot jsonb, delivery_address_snapshot jsonb, currency_code, subtotal/discount/tax/delivery/grand totals, order_status, payment_status, fulfilment_status, placed_at | unique order number; exact total reconciliation; immutable commercial fields after placement | Commercial order |
| order_items | id, order_id, product_id nullable, variant_id nullable, product/name/SKU/variant snapshots, quantity, unit/discount/tax/line totals | positive quantity; preserve snapshot even if catalogue changes | Purchased item snapshot |
| order_events | id, order_id, event_type, from_state, to_state, actor_type, actor_id, reason, occurred_at | append-only timeline | Order history |
| order_change_requests | id uuid, order_id uuid, requester_customer_id uuid null, request_type text, requested_change jsonb, status text, reviewed_by uuid null | server-validated allow-listed changes; approval separate from execution | Cancellation/address/quantity change requests |
| order_documents | id uuid, order_id uuid, document_type text, document_number text null, document_state text, object_key text null, totals_snapshot jsonb, issued_at timestamptz null | immutable issued snapshot; invoice numbering/legal fields pending accountant review | Invoice/receipt/credit/fulfilment documents |
| payment_attempts | id, order_id, provider_key, payment_method, provider_reference, amount, currency_code, status, created_at, expires_at | unique provider reference when present; amount/currency reconciles to order | Payment attempt |
| payment_events | id, payment_attempt_id, webhook_inbox_id nullable, provider_key, provider_event_id, event_type, verified_state, provider_occurred_at, received_at, payload_reference | unique provider_key/provider_event_id; unique webhook_inbox_id when present; immutable normalised event linked to durable receipt | Verified provider event history |
| refunds | id, order_id, payment_attempt_id nullable, amount, currency_code, reason_code, status, requested_by, approved_by, provider_reference | amount within refundable balance; approval policy | Refund request/execution |
| refund_items | id, refund_id, order_item_id, quantity nullable, amount | item/order consistency; transactional over-refund prevention | Item refund allocation |
| courier_providers | id, provider_key, display_name, status, capabilities jsonb | unique provider key; capabilities verified before activation | Approved courier registry |
| delivery_zones | id uuid, zone_key text, name text, coverage_definition jsonb, is_active boolean, effective_from timestamptz, effective_until timestamptz null | unique zone key; coverage versioned and verified | Delivery serviceability zones |
| delivery_rate_rules | id uuid, delivery_zone_id uuid, rule_key text, fee_amount numeric(18,4), currency_code char(3), free_delivery_minimum numeric(18,4) null, effective_from timestamptz, effective_until timestamptz null, approval_reference uuid null | owner approval for activation; effective-date validation | Delivery fees and conditional free-delivery rules |
| shipments | id, order_id, courier_provider_id nullable, tracking_reference, shipment_status, dispatched_at, delivered_at | order FK; unique provider tracking reference when present | Shipment |
| shipment_items | id, shipment_id, order_item_id, quantity | cannot exceed ordered/unshipped quantity | Shipment contents |
| tracking_events | id, shipment_id, provider_event_id, event_code, description, occurred_at, received_at, source | deduplicate provider events; append-only | Courier timeline |
| cod_remittances | id, shipment_id, courier_provider_id, expected_amount, collected_amount nullable, remitted_amount nullable, received_amount nullable, currency_code, status, evidence references, variance_reason, settled_at | distinct expected/collected/remitted/received amounts; each verified transition audited; no delivery-event shortcut | COD settlement and reconciliation |

Order, payment, fulfilment and return states are separate. Detailed state values are in COMMERCE_WORKFLOWS.md.

## 10. Returns and customer service tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| return_requests | id, order_id, customer_id nullable, reason_code, description, status, requested_at, reviewed_by | customer ownership/guest verification; state transitions | Return/exchange request |
| return_items | id, return_request_id, order_item_id, quantity, requested_remedy, condition_report | quantity <= eligible quantity after previous returns | Return lines |
| return_inspections | id, return_item_id, inspected_by, condition, findings, evidence_object_keys jsonb, inspected_at | append-only inspection history | Returned goods inspection |
| warranty_cases | id, order_item_id, customer_id nullable, supplier_id nullable, warranty_reference, status, opened_at | warranty-term snapshot required | Warranty claim |
| complaint_cases | id, order_id nullable, customer_id nullable, category, priority, status, assigned_to, opened_at, closed_at | valid customer/order context required | Complaint/dispute |

## 11. Integration, notifications and audit tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| integration_accounts | id, provider_key, environment, status, credential_reference, approved_scope jsonb | unique provider/environment; never store raw secrets | Provider configuration metadata |
| service_principals | id, principal_key, principal_type, status, approved_scope jsonb, created_at, updated_at | unique principal_key; worker/provider/AI identity registry; no self-provisioning or self-scope change | Non-human actor identity registry |
| webhook_inbox | id, provider_key, provider_event_id, received_at, signature_valid, processing_status, payload_object_key, attempt_count | unique provider/event; payload retention/redaction | Durable inbound event |
| idempotency_records | id, scope_key, idempotency_key, request_hash, result_reference, status, expires_at | unique scope/key; reject same key with different request hash | Duplicate request protection |
| outbox_events | id, event_type, aggregate_type, aggregate_id, payload jsonb, created_at, published_at, attempt_count | transactional event intent; minimise payload | External-effect queue |
| background_jobs | id, job_type, status, run_after, locked_at, attempt_count, idempotency_key, last_error_code | unique job idempotency key; bounded retries | Scheduled/retryable work |
| notification_outbox | id, customer_id nullable, recipient_snapshot jsonb, channel, template_key, language_code, message_class, status, scheduled_at | purpose/consent check and dedupe key | Outbound message |
| notification_attempts | id, notification_id, provider_key, provider_message_id, status, attempted_at, failure_code | append-only bounded retries | Delivery attempt history |
| audit_events | id, actor_type, actor_id, action_key, resource_type, resource_id, outcome, reason, before_snapshot, after_snapshot, occurred_at, correlation_id | append-only; no application update/delete grants | Restricted audit |
| data_subject_requests | id uuid, customer_id uuid null, guest_reference text null, request_type text, status text, received_at timestamptz, verified_at timestamptz null, completed_at timestamptz null, decision_reason text null | verified requester; retention exceptions recorded | Privacy-rights workflow |

## 12. Required constraints and indexes

The final migration design must include:
- Unique product SKU, order number, PO number, provider event identity and idempotency scope.
- Exactly one primary category per product.
- Valid address defaults and valid coordinate ranges.
- Positive quantities and non-negative monetary totals where applicable.
- Exact reconciliation of order grand total to subtotal, discounts, tax, delivery and other explicit charges.
- Payment/refund currency consistency unless a separately approved FX refund flow exists.
- Successful refunds cannot exceed captured/collected funds less previous successful refunds.
- Stock reservations cannot exceed available stock under row-lock/atomic transaction.
- Inventory balances cannot become negative in normal workflows.
- Foreign-key indexes and measured composite indexes for customer order history, variant/warehouse availability, order queues, payment reconciliation, tracking and notification dispatch.
- Partial indexes for active reservations, pending jobs, active products and unresolved cases where query plans justify them.

Every index must have a known query/use case and be reviewed against write overhead and measured query plans.

## 13. Deletion and retention

- Orders, order items, payment attempts/events, refunds, stock movements, posted accounting entries, approvals and audit events are not hard-deleted through normal application workflows.
- Account closure revokes sessions and anonymises only eligible profile data; records required for legal/accounting/consumer duties remain under documented retention.
- Product removal means unpublish/archive where historical orders reference it.
- Storage objects are deleted only after reference, retention and legal-hold checks.
- Retention durations require a Nepal legal/accounting schedule; do not invent statutory periods.

## 14. Future capability extension catalogue

These are planned module-level entity groups, not launch tables. Each requires a detailed data dictionary, access model, workflow and release approval before implementation.

| Capability group | Planned logical records | Related approved requirements |
|---|---|---|
| Reviews, ratings and Q&A | product_reviews, review_media, product_questions, product_answers, helpful_votes, moderation_cases | DB-215, DB-226, DB-227 |
| Wishlists and comparison | wishlists, wishlist_items, wishlist_shares, saved_product_alerts, comparison_sessions | DB-209, DB-228, DB-229 |
| Bundles and kits | product_bundles, bundle_versions, bundle_components, bundle_price_snapshots | DB-210 |
| Gift cards, store credit and gift orders | gift_instruments, gift_transactions, gift_order_details, gift_messages, gift_redemptions | DB-211, DB-230 |
| Subscriptions and recurring orders | subscriptions, subscription_items, subscription_events, renewal_attempts | DB-212 |
| Referrals and loyalty | referral_codes, referral_events, referral_rewards, reward_accounts, reward_transactions, loyalty_tiers | DB-201, DB-213 |
| Feedback and surveys | surveys, survey_questions, survey_responses, feedback_cases | DB-214 |
| Customer community and live assistance | conversations, conversation_messages, handoff_events, customer_ugc, moderation_actions | DB-215, DB-216 |
| Household/shared shopping | households, household_members, shared_lists, shared_list_items, invitations | DB-217 |
| Customer retention and personalisation | customer_segments, campaign_definitions, campaign_recipients, personalisation_preferences, experiments, suppression_records | DB-205, DB-206, DB-222 |
| Search and recommendations | search_events, recommendation_events, product_impressions, ranking_experiments | DB-203, DB-204 |
| Fraud/risk governance | risk_assessments, risk_signals, investigations, customer_appeals | DB-202 |
| AI governance | ai_agents, agent_permissions, agent_runs, agent_tool_calls, agent_approvals, evaluation_results, provider_cost_events | DB-171–DB-200 |
| Business/enterprise operations | accounting journals, expenses, payroll, HR, contracts, compliance registers, fleet, projects, tasks, knowledge and document records | DB-063–DB-107, DB-119–DB-170 |
| Multi-location operations | locations, location_assignments, stock_transfer_extensions, location_service_areas | DB-088, DB-092 and later expansion |

Future records reuse shared identity, permissions, approvals, audit, storage, notification and integration controls. Their presence in this catalogue does not authorise implementation.

## 15. Open schema decisions

1. Currency-specific precision and rounding.
2. Whether launch products require fractional quantities; default to integer units if not.
3. Exact staff permission catalogue and location scope.
4. Final state enumerations.
5. Whether typed attribute-value tables meet all launch filter requirements.
6. SKU/barcode generation standards.
7. Invoice/tax document model after accountant review.
8. Importer-of-record and landed-cost source-document requirements.
9. Data retention schedule and legal holds.
10. Supabase region, plan, exposed-schema grants and PITR availability.
