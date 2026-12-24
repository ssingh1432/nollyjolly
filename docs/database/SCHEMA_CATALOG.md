# NollyJolly — Logical Schema Catalogue

**Detailed launch-field dictionary:** [CORE_COMMERCE_DATA_DICTIONARY.md](CORE_COMMERCE_DATA_DICTIONARY.md). This catalogue provides the broader module/table inventory.

**Phase:** 3 — Database and Backend Design  
**Status:** Approved logical design — Business Owner approval recorded 18 December 2026; provider/legal-dependent implementation details require verification before migrations  
**Scope:** Logical relational schema; not executable SQL

> This is a logical data dictionary for engineering review. It is not a migration file and must not be executed as SQL.

## 1. PostgreSQL conventions

> The second column in each table row is the exhaustive ordered field-name list. `CORE_COMMERCE_DATA_DICTIONARY.md` is the canonical source for SQL types, nullability, defaults and field-level rules; this catalogue is the concise structural index.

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
| profiles | id, display_name, preferred_language, email_display, phone_display, avatar_object_key, created_at, updated_at | id PK/FK to auth.users.id; language in ne/en/hi | Application profile; confidential |
| customer_profiles | user_id, customer_state, marketing_consent_state, marketing_consent_updated_at, created_at, updated_at | user_id PK/FK to profiles; consent state constrained | Customer preferences/status; confidential |
| staff_members | user_id, employee_reference, employment_state, primary_warehouse_id, joined_on, ended_on, created_at, updated_at | user_id PK/FK to profiles; employee reference unique when present | Staff identity; restricted |
| roles | id, role_key, display_name, is_system_role, is_active, created_at | unique role_key; protected system roles | Named permission bundles; internal |
| permissions | id, permission_key, module_key, action_key, description, created_at | unique permission_key; catalogue controlled by reviewed migrations | Atomic capabilities; internal |
| role_permissions | role_id, permission_id, granted_by, granted_at | composite PK; FKs restrict delete | Role-to-permission mapping; restricted |
| user_role_assignments | id, user_id, role_id, scope_type, scope_id, valid_from, valid_until, granted_by, reason | valid period check; indexes by user/role/scope | Effective staff roles/scope; restricted |
| user_permission_overrides | id, user_id, permission_id, effect, scope_type, scope_id, reason, approved_by, valid_from, valid_until | explicit allow/deny; temporary overrides expire | Exceptional permissions; restricted |
| approval_requests | id, action_type, resource_type, resource_id, requested_by, assigned_approver_id, status, reason, payload_snapshot, expires_at, created_at, resolved_at | requester cannot approve own request where separation is required | Human approval workflow; restricted |
| approval_decisions | id, approval_request_id, decided_by, decision, reason, decided_at | append-only decision history | Approval evidence; restricted |

Authorization must never rely on user-editable user_metadata. Permission changes are server-mediated, audited and revalidated for sensitive actions.

## 5. Catalogue tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| categories | id, parent_id, category_key, is_active, sort_order, created_at, updated_at | unique category_key; parent cannot equal self; prevent cycles | Category tree |
| category_translations | category_id, language_code, name, description, seo_title, seo_description, updated_at | composite PK category/language; language ne/en/hi | Multilingual category content |
| products | id, product_code, primary_category_id, brand_id, publication_state, published_at, created_at, updated_at | unique product_code; primary category FK; constrained publication state | Product identity |
| product_translations | product_id, language_code, name, slug, short_description, description, seo_title, seo_description, content_state, updated_at | unique language/slug; approved translation required for publication | Multilingual product content |
| product_categories | product_id, category_id | composite PK; additional categories only; category_id differs from products.primary_category_id | Additional category assignments |
| brands | id, name, slug, website_url, verification_state, created_at | unique slug; provenance for material brand claims | Brand reference |
| product_variants | id, product_id, sku, barcode, variant_label, is_active, fulfilment_mode, created_at, updated_at | unique SKU; unique barcode when present; FK to product | Independently purchasable item |
| preorder_rules | id, variant_id, maximum_preorder_quantity, supplier_product_id, purchase_order_id, expected_availability_date, customer_terms_version, status, approved_by, created_at | approved supply/cap required before activation | Controlled preorder availability |
| preorder_allocations | id, preorder_rule_id, order_item_id, quantity, status, created_at | quantity cap enforced transactionally | Preorder-to-order allocation |
| product_attribute_definitions | id, category_id, attribute_key, label, data_type, unit_code, is_variant_defining, is_filterable, is_required, validation_rules, description, display_order, lifecycle_state, version, created_at, updated_at | unique category/key; data type constrained | Category data rules |
| product_attribute_values | id, product_id, attribute_definition_id, value_text, value_numeric, value_boolean, value_date, value_json, updated_at | exactly one typed value; unique product/definition | Product specifications |
| variant_attribute_values | id, variant_id, attribute_definition_id, value_text, value_numeric, value_boolean, value_date, value_json, created_at | exactly one typed value; only variant-defining attributes | Size/colour/capacity options |
| product_attribute_translations | attribute_definition_id, language_code, label, description | composite PK; language ne/en/hi | Translated attribute labels |
| product_attribute_options | id, attribute_definition_id, option_key, sort_order, is_active | unique definition/key | Choice values |
| product_attribute_option_translations | option_id, language_code, label | composite PK; language ne/en/hi | Translated choice labels |
| product_media | id, product_id, variant_id, object_key, media_type, alt_text, sort_order, publication_state, created_at | unique object key; variant belongs to product | Product media reference |
| size_chart_templates | id, category_id, chart_name, measurement_subject, created_at | subject distinguishes body from garment | Reusable charts |
| size_chart_versions | id, template_id, product_id, version_number, unit_code, publication_state, published_at, created_at | unique template/product/version; product_id set only for a product override; published versions immutable | Versioned chart |
| size_chart_measurements | id, chart_version_id, measurement_key, label, sort_order | unique chart/key | Measurement dimensions |
| size_chart_values | id, chart_version_id, measurement_id, size_label, minimum_value, maximum_value, nominal_value, created_at | unique chart/size/measurement; range checks | Size values |
| product_size_chart_assignments | product_id, chart_version_id, override_state, assigned_by, assigned_at | product PK; explicit chosen chart | Product chart assignment |

### Pricing and promotions

| Table | Key columns and types | Constraints / relationships | Purpose |
|---|---|---|---|
| variant_prices | id, variant_id, currency_code, selling_price, compare_at_price, effective_from, effective_until, approval_reference, created_by, created_at | no overlapping effective price periods for same variant/currency; approved change reference | Current and scheduled approved prices |
| price_history | id, variant_id, old_price, new_price, currency_code, reason, source_evidence, changed_by, approved_by, effective_at | append-only; link to approval where required | Price audit history |
| promotion_campaigns | id, campaign_key, status, starts_at, ends_at, discount_type, discount_value, budget_cap, stacking_policy, approval_reference, created_by, created_at | valid dates, caps, stacking and margin rules; approval before activation | Owner-approved promotion rules |
| coupons | id, promotion_id, code_hash, usage_limit, per_customer_limit, is_active, created_at | unique code hash; usage limits enforced transactionally | Coupon codes; raw secret code is not stored |
| coupon_redemptions | id, coupon_id, order_id, customer_id, idempotency_key, request_hash, redeemed_at | unique idempotency key and coupon/order pair; usage limits enforced under coupon-row lock | Coupon usage history |
| order_promotions | id, order_id, promotion_id, coupon_id, discount_amount, currency_code, rule_snapshot | immutable order-time snapshot | Applied promotion and discount allocation |
| promotion_targets | id, promotion_id, target_type, target_id, is_excluded | FK campaign; validated target | Items a promotion covers |
| pricing_rules | id, scope_type, scope_id, target_margin_percent, minimum_margin_percent, effective_from, approval_reference | margin below 100; owner approved | Margin targets; restricted |

Product variants must not carry independent free-text prices that can drift from the approved pricing model. Current price is resolved from pricing records and snapshotted into orders.

## 6. Supplier and procurement tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| suppliers | id, supplier_code, legal_name, country_code, supplier_state, risk_state, created_at | unique supplier code; country/state validated | Supplier master; confidential |
| supplier_contacts | id, supplier_id, name, role, email, phone, is_primary | supplier FK | Supplier contacts |
| supplier_documents | id, supplier_id, document_type, object_key, issued_on, expires_on, verification_state, verified_by, verified_at | private storage object | Compliance evidence; restricted |
| supplier_products | id, supplier_id, variant_id, supplier_sku, minimum_order_quantity, lead_time_days, quoted_cost, currency_code, valid_from, valid_until | positive cost/MOQ; supplier and variant FKs | Supplier quote history |
| purchase_orders | id, po_number, supplier_id, status, currency_code, ordered_at, approved_by, expected_at, subtotal, created_at, updated_at | unique PO number; approval before sent/committed state | Supplier commitment |
| purchase_order_items | id, purchase_order_id, variant_id, description_snapshot, quantity_ordered, unit_cost, currency_code | positive quantity/cost | Ordered item snapshot |
| goods_receipts | id, purchase_order_id, warehouse_id, received_at, received_by, receipt_state | PO/warehouse/staff FKs; in_progress/inspected/partially_accepted/accepted/disputed/closed | Physical receipt |
| goods_receipt_items | id, goods_receipt_id, purchase_order_item_id, quantity_received, quantity_accepted, quantity_damaged, quantity_rejected, inspection_notes | non-negative; during in_progress accepted+damaged+rejected <= received; must equal received before inspected/accepted disposition; cumulative receipts per PO line cannot exceed ordered quantity without approved over-delivery exception | Inspection outcome |
| landed_cost_batches | id, purchase_order_id, currency_code, allocation_method, status, approved_by, created_at | PO FK; batch totals reconcile | Cost allocation batch |
| landed_cost_expenses | id, batch_id, expense_type, amount, currency_code, source_reference, evidence_object_key, fx_rate, created_at | positive amount; evidence/actor recorded | Freight/customs/insurance/etc. |
| landed_cost_allocations | id, landed_cost_expense_id, purchase_order_item_id, allocated_amount, currency_code, allocation_basis, created_at | FK to source expense and PO item; unique expense/item pair; batch reconciliation | Item-level allocated landed cost |

A purchase order is not proof of payment or receipt. Supplier invoice approval, payment and goods receipt are separate controls.

## 7. Inventory tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| warehouses | id, warehouse_code, name, address_snapshot, location_state, is_active, created_at | unique warehouse code | Physical stock location |
| inventory_balances | variant_id, warehouse_id, on_hand, reserved, damaged, version, updated_at | composite PK; non-negative quantities; reserved + damaged <= on_hand; available = on_hand-reserved-damaged; version increments atomically | Transactional availability projection |
| stock_thresholds | variant_id, warehouse_id, low_stock_quantity, updated_by, updated_at | composite PK; quantity >= 0 | Low-stock alert level |
| inventory_movements | id, variant_id, warehouse_id, movement_type, quantity_delta, reference_type, reference_id, idempotency_key, actor_type, actor_profile_id, actor_service_principal_id, reason, occurred_at | append-only; non-zero delta; unique source/idempotency reference | Authoritative stock ledger |
| stock_reservations | id, order_id, status, idempotency_key, expires_at, created_at, released_at | order_id required; created atomically with order; no checkout-session-owned hold | Order-owned stock hold |
| stock_reservation_items | id, reservation_id, variant_id, warehouse_id, quantity, created_at | positive quantity; unique reservation/variant/warehouse | Reserved quantities |
| stock_reservation_events | id, reservation_id, event_type, actor_type, actor_profile_id, actor_service_principal_id, reason, occurred_at | append-only; controlled event types | Reservation lifecycle history |
| stock_counts | id, warehouse_id, status, started_at, completed_at, approved_by, created_by, created_at | controlled transitions; approval before adjustment | Stocktake |
| stock_count_items | id, stock_count_id, variant_id, system_quantity, counted_quantity, variance, notes | unique count/variant | Count evidence |
| stock_transfers | id, from_warehouse_id, to_warehouse_id, status, requested_by, approved_by, dispatched_at, received_at | source and destination differ | Inter-warehouse transfer |
| stock_transfer_items | id, transfer_id, variant_id, quantity_requested, quantity_dispatched, quantity_received | non-negative; received <= dispatched | Transfer lines |

Every balance change must occur in the same transaction as its inventory movement and reservation adjustment. The balance projection must reconcile to the ledger.

## 8. Customer, cart and checkout tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| customer_addresses | id, customer_id, label, recipient_name, phone, address_line_1, address_line_2, municipality, district, province, postal_code, latitude, longitude, delivery_instructions, is_default, created_at, updated_at | customer FK; coordinate range; one default per customer | Saved addresses; confidential |
| carts | id, customer_id, guest_session_hash, status, currency_code, version, expires_at, created_at | exactly one customer or guest identity; never store raw guest secret | Shopping cart |
| cart_items | id, cart_id, variant_id, quantity, added_at | unique cart/variant; positive quantity | Cart lines; price revalidated |
| checkout_sessions | id, cart_id, customer_id, guest_contact_snapshot, delivery_snapshot, quote_snapshot, quoted_at, status, actor_scope_hash, idempotency_key, request_hash, expires_at, created_at | immutable quote snapshot; quote does not reserve stock; unique actor_scope_hash/idempotency_key | Checkout and quote progression |
| guest_order_access_tokens | id, order_id, token_hash, purpose, verified_channel, issued_at, expires_at, last_used_at, revoked_at | unique token hash; raw token never stored; narrow purpose/expiry | Secure guest order access |
| customer_consent_events | id, customer_id, guest_reference, consent_type, decision, policy_version, source, captured_at | append-only consent evidence | Consent history |
| notification_preferences | id, customer_id, channel, message_type, language_code, frequency, quiet_hours, enabled, updated_at | unique customer/channel/message type; essential security/order messages handled separately | Communication preferences |

## 9. Orders, payments and fulfilment tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| orders | id, order_number, customer_id, guest_contact_snapshot, delivery_address_snapshot, currency_code, subtotal, discount_total, tax_total, delivery_total, other_charges_total, grand_total, order_status, payment_status, fulfilment_status, placed_at, created_at, updated_at | unique order number; exact total reconciliation; immutable commercial fields after placement | Commercial order |
| order_items | id, order_id, product_id, variant_id, product_name_snapshot, sku_snapshot, variant_snapshot, quantity, unit_price, discount_amount, tax_amount, line_total, currency_code | positive quantity; preserve snapshot even if catalogue changes | Purchased item snapshot |
| order_events | id, order_id, event_type, from_state, to_state, actor_type, actor_profile_id, actor_service_principal_id, reason, correlation_id, occurred_at | append-only timeline | Order history |
| order_change_requests | id, order_id, requester_customer_id, request_type, requested_change, reason, status, reviewed_by, created_at, resolved_at | server-validated allow-listed changes; approval separate from execution | Cancellation/address/quantity change requests |
| order_documents | id, order_id, document_type, document_number, document_state, object_key, currency_code, totals_snapshot, issued_at, created_at | immutable issued snapshot; invoice numbering/legal fields pending accountant review | Invoice/receipt/credit/fulfilment documents |
| payment_attempts | id, order_id, provider_key, payment_method, provider_reference, amount, currency_code, status, created_at, expires_at | unique provider reference when present; amount/currency reconciles to order | Payment attempt |
| payment_events | id, payment_attempt_id, webhook_inbox_id, provider_key, provider_event_id, event_type, verified_state, provider_occurred_at, received_at, payload_reference | unique provider_key/provider_event_id; unique webhook_inbox_id when present; immutable normalised event linked to durable receipt | Verified provider event history |
| refunds | id, order_id, payment_attempt_id, return_request_id, amount, currency_code, reason_code, status, requested_by, approved_by, provider_reference, created_at, updated_at | amount within refundable balance; approval policy | Refund request/execution |
| refund_items | id, refund_id, order_item_id, quantity, amount, created_at | item/order consistency; transactional over-refund prevention | Item refund allocation |
| courier_providers | id, provider_key, display_name, status, capabilities, created_at | unique provider key; capabilities verified before activation | Approved courier registry |
| delivery_zones | id, zone_key, name, coverage_definition, is_active, effective_from, effective_until | unique zone key; coverage versioned and verified | Delivery serviceability zones |
| delivery_rate_rules | id, delivery_zone_id, rule_key, fee_amount, currency_code, free_delivery_minimum, effective_from, effective_until, approval_reference, is_active | owner approval for activation; effective-date validation | Delivery fees and conditional free-delivery rules |
| shipments | id, order_id, courier_provider_id, tracking_reference, shipment_status, dispatched_at, delivered_at, created_at | order FK; unique provider tracking reference when present | Shipment |
| shipment_items | id, shipment_id, order_item_id, quantity | cannot exceed ordered/unshipped quantity | Shipment contents |
| tracking_events | id, shipment_id, provider_event_id, event_code, description, occurred_at, received_at, source, raw_payload_reference | deduplicate provider events; append-only | Courier timeline |
| cod_remittances | id, shipment_id, courier_provider_id, expected_amount, collected_amount, remitted_amount, received_amount, currency_code, status, collection_evidence_reference, remittance_evidence_reference, receipt_evidence_reference, variance_reason, settled_at | distinct expected/collected/remitted/received amounts; each verified transition audited; no delivery-event shortcut | COD settlement and reconciliation |

Order, payment, fulfilment and return states are separate. Detailed state values are in COMMERCE_WORKFLOWS.md.

## 10. Returns and customer service tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| return_requests | id, order_id, customer_id, reason_code, description, status, requested_at, reviewed_by | customer ownership/guest verification; state transitions | Return/exchange request |
| return_items | id, return_request_id, order_item_id, quantity, requested_remedy, condition_report | quantity <= eligible quantity after previous returns | Return lines |
| return_inspections | id, return_item_id, inspected_by, condition, findings, evidence_object_keys, inspected_at | append-only inspection history | Returned goods inspection |
| warranty_cases | id, order_item_id, customer_id, supplier_id, warranty_reference, warranty_terms_snapshot, status, opened_at | warranty-term snapshot required | Warranty claim |
| complaint_cases | id, order_id, customer_id, guest_contact_reference, category, priority, status, assigned_to, opened_at, closed_at | valid customer/order context required | Complaint/dispute |

## 11. Integration, notifications and audit tables

| Table | Principal columns | Key constraints and relationships | Purpose |
|---|---|---|---|
| integration_accounts | id, provider_key, environment, status, credential_reference, approved_scope, created_at | unique provider/environment; never store raw secrets | Provider configuration metadata |
| service_principals | id, principal_key, principal_type, status, approved_scope, created_at, updated_at | unique principal_key; worker/provider/AI identity registry; no self-provisioning or self-scope change | Non-human actor identity registry |
| webhook_inbox | id, provider_key, provider_event_id, received_at, signature_valid, processing_status, payload_object_key, attempt_count, last_error_code | unique provider/event; payload retention/redaction | Durable inbound event |
| idempotency_records | id, scope_key, idempotency_key, request_hash, result_reference, status, expires_at, created_at | unique scope/key; reject same key with different request hash | Duplicate request protection |
| outbox_events | id, event_type, aggregate_type, aggregate_id, payload, created_at, published_at, attempt_count, idempotency_key | transactional event intent; minimise payload | External-effect queue |
| background_jobs | id, job_type, status, run_after, locked_at, attempt_count, idempotency_key, last_error_code | unique job idempotency key; bounded retries | Scheduled/retryable work |
| notification_outbox | id, customer_id, recipient_snapshot, channel, template_key, language_code, message_class, status, dedupe_key, scheduled_at, created_at | purpose/consent check and dedupe key | Outbound message |
| notification_attempts | id, notification_id, provider_key, provider_message_id, status, failure_code, attempted_at | append-only bounded retries | Delivery attempt history |
| audit_events | id, actor_type, actor_profile_id, actor_service_principal_id, action_key, resource_type, resource_id, outcome, reason, before_snapshot, after_snapshot, correlation_id, occurred_at | append-only; no application update/delete grants | Restricted audit |
| data_subject_requests | id, customer_id, guest_reference, request_type, status, received_at, verified_at, completed_at, decision_reason | verified requester; retention exceptions recorded | Privacy-rights workflow |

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

## 15. Open schema and external verification dependencies

The core relational model and launch-support field catalogue are specified. The following items remain explicit dependencies; they must be resolved before the affected feature is implemented, but they do not justify inventing legal or provider facts in this design:

1. **Nepal tax/invoice treatment:** final invoice, receipt, credit-note, tax and statutory numbering fields and rounding presentation require qualified Nepal accountant/legal review.
2. **Staff role templates and approval thresholds:** the permission vocabulary and scope model are specified; final role bundles, monetary thresholds and approver delegation require Business Owner approval.
3. **Provider-specific identifiers and callback mapping:** eSewa, Khalti, IME Pay, ConnectIPS, selected-bank and courier identifiers, event schemas, signature rules, QR capabilities and settlement evidence must be taken from current official provider documentation after onboarding. The approved payment-method scope is COD, eSewa, Khalti, IME Pay, ConnectIPS and bank transfer; QR support is required for each method, but the exact QR flow remains provider/bank-specific and unverified.
4. **Supplier/importer evidence chain:** importer-of-record, title transfer, customs documents, supplier invoice chain and landed-cost evidence require legal/accounting validation for the selected sourcing route.
5. **Retention and legal holds:** exact retention periods and deletion/anonymisation exceptions require a Nepal legal/accounting schedule.
6. **Supabase region, plan and recovery features:** verify actual Mumbai-region availability, project plan, Data API exposure settings, backup/PITR capability and pricing at project creation.
7. **Quantity exceptions:** launch quantities default to integer piece counts. Fractional quantities are not enabled unless a product category and its pricing/inventory/return rules are explicitly approved.
8. **SKU/barcode issuance:** define the final human-readable SKU and barcode issuance convention before catalogue import; database uniqueness is already specified.
9. **Future-module states:** future capabilities in Section 14 require their own detailed state, schema, RLS, API, workflow and test design before release approval.

No dependency above authorises application code, SQL migrations, project creation, provider configuration or deployment during the documentation phase.


## Future conditional marketplace-seller, payment collection and settlement requirements (disabled at launch)

No marketplace-seller-facing registration, marketplace-seller product management, marketplace-seller checkout or marketplace-seller payout endpoint/workflow/table is part of the launch implementation. NollyJolly launches as a single-vendor store. This section records future requirements only; it does not approve schema/API changes or implementation.

If the marketplace-seller facility is legally authorised and explicitly activated later:
- Applicants must be Nepal-registered businesses. Verify identity, registration, PAN, VAT where applicable, authorised representative, verified bank account and all other legally required evidence. Maintain review status, evidence references, reviewer, decision and re-verification/expiry controls.
- Marketplace sellers propose products and selling prices; the Business Owner approves listings and proposed prices before publication. Marketplace-seller-submitted content is untrusted data and never grants access or approval.
- NollyJolly collects customer payments through merchant arrangements expressly approved for the marketplace-seller model. Existing single-vendor provider accounts must not be presumed sufficient. Keep order payment, marketplace-seller payable, platform commission, refund/chargeback, reserve/hold and payout ledgers distinct and auditable.
- Apply only an agreed, clearly disclosed and legally permissible commission and other contractually agreed adjustments. The six open decisions must not be inferred: commission percentage; whether commission is calculated before or after discounts; who funds promotional discounts; marketplace-seller payout schedule; refund, chargeback and reserve rules; and legal classification plus the exact required government registration, listing, licence or authorisation.
- Release net marketplace-seller payout only to the verified marketplace-seller bank account after applicable fulfilment, delivery, return/refund, dispute and reconciliation conditions. Generate marketplace-seller statements with gross amount, discounts/funding, commission, statutory/other deductions, adjustments, net payable and payout evidence.
- Owner controls marketplace-seller admission, listing/price approval, commission terms, suspension, settlement policy and exceptions. Use least privilege, immutable event/evidence history, maker-checker or compensating independent review, reconciliation and dispute workflows.
- Before implementation, obtain Nepal legal/tax/accounting advice and written payment-provider/bank approval; complete government registration/listing/authorisation, marketplace-seller contracts, customer disclosures, privacy terms, product/logistics/consumer obligations, financial controls and end-to-end test specifications. Contracts must not remove NollyJolly's statutory duties or customers' rights.

The future operating model may be legally classified as a marketplace or intermediary. Do not represent the future model as legally exempt based on branding. No activation or implementation is authorised by this design note.

## DB-017 promotion schema approval boundary — 23 December 2026

The promotion_campaigns table's stacking_policy column is included in the logical catalogue, but the owner approved only the existence of a field. The catalogue's generic references to stacking and margin rules do not approve a field default, enum values, campaign eligibility semantics, permission to combine campaigns, sequential discount application, campaign ordering, exclusions, rounding or exception authority. Those remain open and require a coordinated owner-approved amendment before the logical schema can be treated as settled for DB-017. This catalogue remains a logical design, not executable SQL.


## DB-011 final owner-policy approval and supersession — 23 December 2026

The Business Owner approved the exact consolidated DB-011 policy now recorded in DECISIONS.md. This later decision supersedes earlier wording that category depth is configurable without a numeric maximum and earlier wording that product URL format, hierarchy bounds or alternative-ranking priority were still awaiting owner policy decisions.

Controlling policy: product URLs use `/products/product-name-ID`; the unique product ID is permanent and independent of product name/category; old product-name URLs permanently redirect to the current canonical URL; category depth is at most three levels including the top-level category; sharing uses the native device/browser share menu with Copy link always available; public product viewing requires no login; unavailable products retain their URL, disable ordering and show the approved pop-up plus persistent status wording; and up to eight in-stock alternatives are ranked by category relevance, then product type or brand relevance, then closest price. If no suitable alternatives exist, link to the main shop page.

Still-open technical specification only: slug normalization/ID representation, redirect status and canonical/chain mechanics, discontinued/fault-withdrawn record retention, API availability-state mapping, multiple-category matching, exact price tolerance and tie-breaking. Do not describe the newly approved policy points as unresolved owner decisions. Tests remain planned/unexecuted. This note does not authorise implementation, migration, professional-gate closure, independent assurance or merge of PR #132.


## DB-010 owner-approved size-chart and purchase-time snapshot policy — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-010 policy below. This entry controls over earlier descriptions that left the approved behaviour unresolved. It is a documentation policy; it does not authorise implementation, migration or test execution.

### 1. Product-specific size-chart overrides

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 2. Published chart versions

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 3. Purchase-time snapshot

When an order is placed, the system must save a self-contained snapshot of the exact size chart applicable to each ordered product. The snapshot must preserve:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The snapshot is stored with the order item and remains independently interpretable even if the original chart is later changed, unpublished or removed from public use.

### 4. No applicable chart

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. Checkout and publication concurrency

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Snapshot retention

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 7. Implementation and verification boundary

This policy defines required behaviour, not a specific database storage format, JSON payload structure, transaction implementation or migration. Implementation must demonstrate correct override precedence, immutable versions, complete interpretable snapshots, explicit chart absence, safe concurrent-change handling and retention consistent with the approved order-retention policy. Tests are planned and must be executed before implementation readiness is claimed.

Remaining technical specification and evidence work includes the concrete snapshot representation and serialization, precision/unit encoding, transaction/concurrency implementation and approved order-retention schedule. These are not grounds to weaken the approved customer/order-history behaviour. No tests are represented as executed or passed. No professional advice or independent assurance is claimed.



## DB-012 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the exact consolidated DB-012 policy proposed for review. This approval is recorded append-only and controls over any earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-013 owner-policy approval — 23 December 2026

The Business Owners approved the exact proposed DB-013 attribute-history and versioning policy. This approval is recorded append-only and controls over earlier conflicting or incomplete wording. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, test execution/pass, professional-gate closure or independent assurance is authorised or claimed by this approval. All other open project gates and the instruction not to merge PR #132 without separate explicit owner instruction remain unchanged.


## DB-014 owner confirmation — 23 December 2026

The Business Owners expressly approve retaining DB-014 (AI-generated product descriptions) as **deferred**. No launch implementation is authorised, and no AI provider is approved for launch. A human-reviewed AI-draft workflow may be considered only as a separate future scope and would require its own explicit owner approval before implementation. Automatic publication of AI-generated descriptions is not approved. This confirmation preserves the existing deferral; it does not approve a workflow, provider, schema, API, migration, implementation or test execution. All other open project gates remain unchanged, and PR #132 must not be merged without separate explicit owner instruction.


## DB-015 owner-policy approval — 23 December 2026

The Business Owner approved the exact proposed DB-015 administrative-permissions policy. This approval is recorded append-only and controls over earlier incomplete or conflicting descriptions. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Audit evidence
Record the actor, action, affected records, scope, timestamp, previous and new permission assignments, approving owner, decision and outcome. Permission changes and consequential actions must be traceable.

### E. Security and implementation boundary
This is a business-policy approval, not an access-control implementation or security assessment. No RLS/security file or policy has been inspected or changed as part of this approval. Independent qualified security/access-control review remains mandatory. F-12 remains open until the required permission bundles, grants/scopes, thresholds, delegation rules and supporting evidence are complete. Technical implementation and tests remain blocked/planned until policy and independent review requirements are satisfied. No implementation, migration, test execution/pass, professional-gate closure or independent assurance is claimed or authorised by this approval. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-016 owner-policy approval and delivery-area decision — 23 December 2026

The Business Owner approves the exact DB-016 target/minimum margin policy presented for review. The approved policy is:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Outstanding matters and limits
Actual target/minimum percentages; total-cost composition (including landed and operating costs); cost allocation and accounting treatment; currency precision and suggested-price rounding; effective-period end/overlap rules; and written accountant advice remain open. The approval does not claim accountant validation and does not authorise implementation, migration or test execution.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This delivery decision does not approve an NCM integration, API implementation, courier contract, production credentials or launch readiness. All other project gates remain unchanged. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 owner-policy approval — 23 December 2026

The Business Owner explicitly approved the following promotion policy. This approval supersedes earlier sequential-discount wording as launch policy; earlier wording and examples remain historical only.

### A. Promotion combination
1. Promotions must not automatically combine on the same product or order line.
2. Only one promotion may be applied to an order line.
3. The existence of the `stacking_policy` field does not itself authorise promotion combination.
4. No sequential or additive discount calculation is authorised.

### B. Campaign eligibility and exclusions
1. Every campaign must explicitly identify its eligible products, variants or categories.
2. Explicit exclusions take precedence over inclusions within the same campaign.
3. A product or variant excluded from a campaign must not receive that campaign's discount, even if its category is included.
4. Campaign eligibility must be evaluated against the actual purchased product or variant.

### C. Multiple eligible campaigns
1. If multiple campaigns are eligible for the same order line, use an explicitly configured campaign priority.
2. The highest-priority eligible campaign is applied.
3. Campaign priority must be explicit and auditable.
4. If priorities are missing or tied, no promotion is automatically selected. The conflict must be flagged for resolution.

### D. Discount calculation and rounding
1. Percentage discounts are calculated against the applicable undiscounted selling price.
2. Only the selected campaign's discount is applied.
3. Currency rounding occurs once at the final payable amount using the separately approved currency precision rules.
4. No intermediate sequential-discount rounding is authorised.

### E. Minimum profit margin protection
1. Every promotional price must be checked against the applicable minimum profit margin.
2. A promotional price below the minimum margin must be blocked from automatic activation.
3. No below-minimum-margin exception is authorised under this policy.
4. Any future exception mechanism requires a separate explicit owner decision.

### F. Approval and audit
1. Every promotion requires Business Owner approval before activation.
2. Changes to campaign eligibility, exclusions, priority, discount value or validity require the applicable approval.
3. The system must preserve the campaign, discount, eligibility and price calculation applied to each order.
4. Historical orders must retain the promotion rules and discount actually applied at purchase time.

### G. Technical and implementation boundaries
The following remain separate technical specifications:
- Exact `stacking_policy` values and storage representation.
- Campaign priority representation and conflict handling.
- Product, variant and category matching mechanics.
- Currency precision and rounding implementation.
- Promotion snapshots and historical retrieval.
- API validation and checkout failure behaviour.

This is a documentation policy approval only. It does not authorise implementation, migration or test execution. No test is represented as executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 1 — stacking_policy launch values — 23 December 2026

The Business Owner approved the following exact technical specification for the existing `promotion_campaigns.stacking_policy` field:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This specification aligns the field with the approved DB-017 rule that only one promotion may apply per order line. It does not authorise implementation, migration or test execution; it does not claim that validation or tests have been implemented or passed. The remaining DB-017 technical specifications are still open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 2 — campaign priority — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

Draft campaigns may temporarily have no priority, but they cannot be approved or activated without one. Priority changes must not rewrite historical order records. No automatic fallback to lowest discount, newest campaign, oldest campaign or any other tie-break rule is permitted. Integer range and database/API validation details remain open for coordinated technical design.

This is an approved documentation-level technical specification only. It does not authorise implementation, migration or test execution, and does not claim that validation or tests have been implemented or passed. DB-017 implementation details not expressly settled above remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 3 — campaign eligibility and target matching — 23 December 2026

The Business Owner approved the following exact technical specification for campaign eligibility and target matching:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No automatic category inheritance, cross-campaign exclusion effects or promotion stacking are introduced. The approved highest-priority campaign rule applies after eligibility evaluation. Exact database constraints and referential-integrity implementation for polymorphic target IDs; handling category reassignment or product deletion while campaigns are active; and API validation and checkout error details remain open for separate technical decisions.

This is documentation-level technical approval only. It does not authorise implementation, migration or test execution and does not claim that validation or tests have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 4 — database constraints and referential integrity — 23 December 2026

The Business Owner approved the following exact technical specification for campaign target integrity:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The exact column data types must match the referenced primary keys. The design must be checked against the actual database engine and existing schema before implementation. This is documentation-level approval only; it does not authorise schema migration, triggers, application code or test execution and does not claim that these have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 5 — campaign priority range and validation — 23 December 2026

The Business Owner approved the following exact technical specification for campaign priority values and validation:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This settles the priority value and validation rules only. It does not settle migration details or the API error-response format, and it does not authorise implementation, migration or test execution. No validation or tests are claimed to have been implemented or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 6 — immutable applied-promotion evidence per order line — 23 December 2026

The Business Owner approved the following exact technical specification for preserving applied-promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision does not introduce promotion stacking or sequential discounts. DB-016 currency precision, rounding and accounting treatment remain open. This is documentation-level approval only; it does not authorise implementation, migration or test execution and does not claim that any tests have been executed or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 7 — calculation precision and currency rounding — 23 December 2026

The Business Owner approved the following exact technical specification for promotion calculation precision and currency rounding:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 5. DB-016 boundary
This decision does not approve actual target or minimum profit-margin percentages, total-cost composition or accounting treatment, suggested-price rounding rules, or currency precision or rounding rules for DB-016 pricing proposals. Those remain open under DB-016 pending the required accounting advice and separate decisions.

### 6. Implementation boundary
This is a documentation-level technical decision only. It does not approve a particular database column type, calculation library, table layout, migration, API implementation or test execution. No implementation or tests are claimed to have been completed.

This decision does not authorise implementation, migration or test execution. It does not close DB-016 accounting dependencies or professional-advice gates. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 8 — campaign behaviour after catalogue changes — 23 December 2026

The Business Owner approved the following exact technical specification for campaign behaviour when products, variants or category assignments change after a campaign is configured or activated:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Implementation boundary
This decision defines required behaviour only. It does not approve database state values, transaction design, event handling, API implementation, migrations or tests. Those remain subject to separate technical specification.

This is documentation-only approval. No implementation, migration or test execution is authorised or claimed complete. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 9 — API validation and checkout error behaviour — 23 December 2026

The Business Owner approved the following technical specification for administrative campaign validation, API errors and checkout behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 6. Audit evidence
Preserve sufficient evidence to reconstruct and audit the validation and checkout outcome, including campaign ID and configuration version; validation result and reason; affected product, variant and category references; selected campaign and priority where applicable; quote ID and version; discount and calculation evidence; final amount and currency; and request/correlation ID and timestamp. Historical order evidence remains immutable under Technical Decision 6.

### 7. Implementation boundary
This decision specifies required behaviour and API error conventions only. It does not approve a final JSON schema, new database objects or constraints, transaction/locking implementation, routes, migrations, application code or tests. No implementation or tests are authorised or claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 technical decision 10 — order-level rounding and line-level evidence — 23 December 2026

The Business Owner approved the following technical specification for reconciling order-level currency rounding with immutable order-line promotion evidence:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision resolves the order-level versus line-level evidence reconciliation requirement only. It does not choose the currency minor-unit precision or rounding mode; those remain subject to the DB-016 pricing/accounting decision and appropriate professional advice. It does not authorise implementation, migrations or test execution, and no implementation or tests are claimed complete or passed. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-017 consolidated current status and historical-summary precedence — 23 December 2026

This addendum is the controlling current-status summary for DB-017. It is additive: all earlier summaries, gap descriptions, examples, crosswalk rows and test-case wording are retained as historical records and are not silently rewritten. Where earlier text says a matter remains undecided, or describes sequential/combined discounts, that text records an earlier checkpoint or draft and does not override the approvals below.

### Approved owner policy

The controlling owner policy is: promotions do not automatically combine; only one promotion may apply to each order line; the existence of a `stacking_policy` field does not itself authorise stacking; each campaign has explicit product, variant or category targets; exclusions override matching inclusions within that campaign; eligibility is evaluated against the purchased product/variant and explicit category assignments; the highest-priority eligible campaign is selected only where its priority is valid and unambiguous; a missing or tied highest priority causes a flagged conflict and no promotion; percentage discounts use the applicable undiscounted selling price; currency rounding occurs once at the final order payable; below-minimum-margin promotions cannot be automatically activated and no exception is authorised without a separate owner decision; Business Owner approval is required before activation and for material campaign changes; purchase-time campaign, eligibility, discount and calculation evidence is retained immutably.

### Approved technical decisions

The Business Owner has approved DB-017 Technical Decisions 1–10:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Current DB-017 status and remaining boundaries

**Owner policy and the ten separately approved DB-017 technical decisions are complete at the documentation-approval level.** No further DB-017 owner-policy or technical decision is presently awaiting approval within this ten-decision reconciliation.

The following dependencies and implementation/verification work remain open and must not be described as completed:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

No implementation, migration, database trigger, application code, test execution/pass, independent assurance or professional-gate closure is claimed or authorised by these documentation approvals. F-12, F-20 and the applicable legal/independent assurance gates remain open. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


## DB-017 remaining-items closure review — 23 December 2026

This is an additive closure-review record. It does not delete or rewrite earlier text. The approved DB-017 owner policy and Technical Decisions 1–10 remain controlling. Older examples, draft schema notes and test descriptions that conflict with those approvals are historical and must not be treated as launch requirements.

### Item-by-item disposition

1. **Typed target references against the actual database engine and primary-key types — OPEN / BLOCKED.** The approved design direction is PostgreSQL through Supabase, with one-to-one typed references, real foreign keys, exact target-type/ID matching, exactly one matching typed reference, transaction-safe enforcement and `ON DELETE RESTRICT`. The actual database project/schema and referenced primary-key definitions are not available for verification. This is a technical verification dependency, not an owner-policy decision. Close only after the actual schema and engine are available and reviewed. No database object or migration has been created.

2. **Final physical schema, columns and constraints — PARTIALLY RECONCILED / OPEN.** The approved logical requirements are settled: `stacking_policy` is required text with launch default/value `exclusive` only; campaign `priority` is a positive signed 32-bit integer (NULL only while draft); target types are product/variant/category with typed references and the approved integrity rules; and each discounted order line requires immutable purchase-time promotion evidence. Existing logical catalogues and dictionary drafts are not executable or final physical DDL. Exact physical table/column representation, key compatibility, evidence storage fields and any implementation-only indexes/constraints remain for coordinated technical design after the actual schema is available. No new owner decision is identified.

3. **Transactions, concurrency and campaign state transitions — REQUIREMENTS SETTLED / IMPLEMENTATION DESIGN OPEN.** The approved outcomes require target and typed-reference creation/validation to be atomic; order-line placement, discount and evidence snapshot to commit consistently; no incomplete order if required evidence cannot be saved; stale checkout quotes to be rejected and refreshed; retries not to duplicate orders, reservations or financial effects; and affected active campaigns to be review-required/suspended with no promotion applied until owner approval of eligibility-affecting catalogue changes. Exact isolation/locking strategy, trigger/event mechanics, conflict handling, retry implementation and physical state representation remain technical design/verification work. No owner decision is pending for the approved outcomes.

4. **API routes and exact request/response schemas — BEHAVIOUR APPROVED / CONTRACT DETAIL OPEN.** Technical Decision 9 controls server-side campaign validation, checkout revalidation, the existing error envelope/status conventions, approved customer messages, no silent fallback and explicit customer acceptance of a refreshed total. Exact route inventory, request/response JSON schemas, field-level validation payloads and route-specific contract details are not fully specified by that decision and remain open technical documentation. Do not infer new routes or payload fields.

5. **Immutable promotion-evidence storage and retrieval — EVIDENCE REQUIREMENTS APPROVED / PHYSICAL REPRESENTATION OPEN.** Technical Decisions 6 and 10 define the per-discounted-line snapshot contents, purchase-time immutability, historical readability independent of live campaign changes, correction-by-separate-traceable-record, unrounded line evidence and authoritative rounded order payable. Exact physical table/column or JSON representation, serialization/versioning, retrieval/read contract and retention mechanics remain technical design work. DB-016 currency precision and rounding mode remain a dependency.

6. **DB-016 currency precision, rounding mode and accounting advice — OPEN / EXTERNAL DEPENDENCY.** DB-017 does not choose currency minor-unit precision or rounding mode. The related DB-016 pricing/accounting decisions and professional advice remain prerequisites. No default, currency-specific value or rounding mode is inferred here.

7. **Stale DB-017 test drafts — DOCUMENTATION RECONCILIATION COMPLETE; EXECUTION BLOCKED.** Existing rows NJ-PRI-017-01 through NJ-PRI-017-05 are retained as historical draft records, not deleted. Their former sequential/stacked/multiple-campaign expectations are superseded and must not be executed or used as launch pass criteria. The replacement acceptance coverage is: (a) only one selected eligible campaign per order line and `exclusive` launch value; (b) explicit positive priority, highest eligible priority, and no application on missing/invalid/tied highest priority; (c) product/variant/direct-category matching and same-campaign exclusion precedence; (d) typed-reference exactness, one-to-one integrity, invalid-reference blocking and delete restriction; (e) eligibility-affecting catalogue change identifies all affected campaigns, suspends/requires review and prevents application until approval; (f) immutable purchase-time evidence per discounted line and failure-safe order placement; (g) exact decimal arithmetic without intermediate rounding or binary floating point; (h) order-level aggregation/one final payable rounding with unrounded line evidence and no unapproved line allocation; (i) administrative API validation and approved error behaviour; and (j) checkout revalidation, refreshed-total customer acceptance, stale-quote handling and idempotent retry. These are planned coverage requirements only; no test is executed or passed. Numeric margin/currency cases remain blocked by DB-016.

8. **Implementation tests and verification — NOT STARTED / DEFERRED.** No implementation is authorised by this documentation review. Tests cannot be represented as executed or passed until the implementation, actual schema, test environment and applicable DB-016 rules are approved and available. All canonical test rows remain planned or blocked.

9. **Margin guardrails and cost/accounting inputs — OPEN / DB-016 DEPENDENCY.** Actual target/minimum margin values, total-cost composition, cost allocation/accounting treatment and related professional advice remain DB-016 matters. DB-017 does not set numeric margins or create an exception path.

### Overall DB-017 disposition

**The DB-017 documentation reconciliation and remaining-items classification are complete.** All ten owner-approved technical decisions and the owner policy are recorded. No further DB-017 owner-policy decision is awaiting approval in this reconciliation. Items 1–6, 8 and 9 remain explicitly open or blocked as classified above; they are not represented as implemented or technically verified. Item 7's stale-draft precedence and replacement coverage are reconciled, while test execution remains blocked.

This permits the documentation review to proceed to DB-018 without falsely closing DB-017's implementation, DB-016 or professional dependencies. Carry these dependencies forward in project-wide readiness tracking. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. No security/RLS review, implementation, migration, trigger, application code, test execution/pass or professional-gate closure is claimed or authorised. PR #132 remains open and unmerged; mergeability is not substantive readiness and no merge is authorised.


## DB-018 owner-approved low-stock alert lifecycle policy — 23 December 2026

The Business Owner explicitly approved the following exact low-stock alert lifecycle policy:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This is an owner-approved behaviour policy, not a physical implementation specification. Durable event identity, deduplication/idempotency mechanics, threshold-version representation, reset/re-arm persistence and transaction/concurrency handling remain technical specification work. No database schema, migration, application code, alert delivery integration or tests are authorised or claimed complete or passed by this approval. Existing DB-018 stock-availability, receipt, ledger, discrepancy and replenishment requirements remain in force; unresolved DB-018 decisions and implementation dependencies remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 owner-approved stock control, discrepancy, replenishment and evidence policies — 23 December 2026

The Business Owner explicitly approved the following four policy sections in full:

### A. Stock ledger and balance reconciliation
1. The append-only inventory movement ledger is the authoritative record of physical stock changes.
2. `inventory_balances` is a derived projection, not an independently editable source of truth.
3. Every physical stock change must have one traceable movement and source reference.
4. Ledger movements and balance updates must commit atomically.
5. Reconciliation must compare projected balances against the ledger and active reservations.
6. A discrepancy must be flagged and investigated; the system must never silently overwrite ledger history or invent a balancing movement.

### B. Stocktake and discrepancy handling
1. Every stocktake preserves the system quantity, physical counted quantity, variance, warehouse, variant, count time and responsible person.
2. A variance requires investigation and, where appropriate, a documented recount.
3. No stocktake variance automatically changes sellable stock.
4. A stock adjustment requires explicit Business Owner approval before posting.
5. An approved adjustment creates a separate, auditable, idempotent inventory movement.
6. Original count and discrepancy evidence must remain preserved.
7. Disputed receipts and stock discrepancies remain unresolved until an authorised human records a decision and supporting evidence.

### C. Replenishment and purchase-order authority
1. Replenishment recommendations are advisory only.
2. A recommendation must not create a supplier commitment or send a purchase order.
3. Every purchase order requires explicit Business Owner approval before it is sent.
4. The approved supplier, variants, quantities, costs, currency and expected delivery details must be recorded.
5. The supplier send/acceptance event must be recorded separately from owner approval.
6. No automatic purchase order, supplier acceptance or payment is permitted.

### D. Supplier, import and landed-cost evidence
1. Maintain traceable supplier identity and verification records.
2. Preserve purchase orders, supplier invoices, dispatch evidence, goods receipts and supplier discrepancy/credit claims.
3. Preserve relevant freight, customs, insurance, tax and other landed-cost evidence.
4. Do not treat receipt of goods as proof of payment, ownership transfer or completed customs clearance.
5. Supplier commitments and payments remain subject to the unresolved Nepal legal, import/title/customs and accounting requirements.
6. No implementation may assume an importer-of-record, title-transfer or tax treatment that has not been professionally verified.

### DB-018 remaining technical and external dependencies
The four approved sections establish owner policy; they do not complete physical implementation design. The following remain open for separate technical specification and verification: durable stock movement identity and source references; balance rebuild and ledger reconciliation algorithm; discrepancy detection and repair workflow; stocktake cut-off, concurrent movements and recount handling; adjustment approval evidence, transaction boundaries and idempotency; reservation concurrency, expiry and no-overselling verification; transfer movement linkage and in-transit treatment; low-stock event identity, deduplication, threshold-versioning, persistent re-arm state and transaction/concurrency handling; receipt-state enforcement and atomic accepted-stock posting; replenishment calculation and approval workflow; and supplier/import evidence storage, retention and retrieval.

External dependencies remain open: qualified Nepal legal advice on importer-of-record, title transfer, customs and applicable permits; accountant advice on invoices, tax, landed costs and accounting treatment; and supplier/freight-provider verification. LTI-005 and applicable professional gates remain open. A purchase order, goods receipt or landed-cost record does not itself resolve those dependencies.

### DB-018 test and implementation status
The approved policies provide expected outcomes for future coverage of ledger/projection reconciliation, stocktake variances, approved adjustments, reservation and transfer integrity, receipt idempotency, alert lifecycle, replenishment approval and supplier evidence. Existing test IDs and historical descriptions are retained; this addendum does not claim any test executed or passed. NJ-INV-018-05 and NJ-INV-018-07 may now be specified against the approved alert lifecycle policy, but their durable event/deduplication and concurrency mechanics remain technical prerequisites. NJ-BIZ-005-03 remains in force and is not replaced by DB-018 cases. All canonical test rows remain planned or blocked until implementation is separately authorised and evidence is produced.

This is documentation-level owner approval only. It does not authorise or claim database schema changes, migrations, application code, alert integrations, test execution, independent assurance or professional-gate closure. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 1 — stock ledger, balance projection and stocktake reconciliation — approved 23 December 2026

The Business Owner explicitly approved the following technical behaviour:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision defines required technical behaviour, not final SQL, table layout, database-specific locking syntax or migration design. These require verification against the actual database engine and schema. It does not authorise schema changes, migrations, application code or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 2 — low-stock alert event identity and deduplication — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise schema changes, migrations, application code, alert integration or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 3 — goods receipt lifecycle, quantity reconciliation and idempotent stock posting — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, supplier integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. Nepal legal/accounting dependencies remain open, including importer-of-record, title transfer, customs, tax and landed-cost treatment. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.


## DB-018 technical decision 4 — reservations and warehouse transfers — approved 23 December 2026

The Business Owner approved the following technical requirements:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

This decision specifies technical behaviour only. It does not authorise implementation, migrations, application code, fulfilment integrations or test execution. All canonical test rows remain planned or blocked; none is claimed executed or passed. F-12, F-20, LTI-001, LTI-004, LTI-005 and applicable legal/accounting/independent-assurance gates remain open. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

Approved by the Business Owner on 23 December 2026, all 71 points, as written.

This decision connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. A replenishment recommendation is advisory and cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

#### Approval boundary
This is a technical-behaviour decision only. It does not authorise automatic PO creation or supplier commitments, automatic supplier acceptance, automatic payments, supplier API integration, database migrations, application implementation, test execution or claims of passing tests. Existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, test execution, independent assurance or professional-gate closure is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

### DB-018 Technical Decision 5 — exact approved 71-point wording

Approved by the Business Owner on 23 December 2026. The following is the complete proposal approved, preserved verbatim.

### DB-018 Technical Decision 5 — replenishment calculations, purchase-order approval and supplier communication

This proposal connects the approved stock-balance, receipt, reservation and transfer controls to replenishment. Its central rule is that a replenishment recommendation is advisory; it cannot commit NollyJolly to a supplier purchase without explicit Business Owner approval.

### A. Replenishment calculation inputs

* Every replenishment recommendation must identify the product variant and destination warehouse.

* Calculations must use the approved available-stock definition:

\\text{Available Stock}=\\text{On Hand}-\\text{Reserved}-\\text{Damaged}

* Stock already in transit must not be treated as available physical stock.

* Confirmed outstanding purchase-order quantities and incoming transfers must be recorded separately from available stock.

* The calculation must distinguish confirmed incoming quantities from proposed, unapproved or disputed purchases.

* Replenishment settings must support an explicitly configured minimum stock level, target stock level and safety-stock quantity.

* Supplier lead time must be an explicit input supported by recorded supplier information.

* Missing or unverified lead-time information must be flagged; the system must not invent a value.

* Replenishment calculations must preserve the input values, their sources and the calculation timestamp.

* Each recommendation must identify the calculation rule or configuration version used.

### B. Recommendation calculation and generation

* Recommendations must be generated independently for each applicable variant and warehouse.

* The recommended quantity must account for available stock, target stock, safety stock and confirmed incoming quantities.

* Outstanding purchase-order quantities must not be counted twice.

* Incoming warehouse transfers must not be counted twice.

* Damaged, rejected, disputed and quarantined quantities must not be treated as available stock.

* Recommendations must respect configured minimum order quantities and supplier ordering constraints where verified.

* Pack sizes and ordering multiples must be respected where applicable.

* If required inputs are missing, inconsistent or unverified, the recommendation must be flagged for human review rather than presented as reliable.

* A recommendation must preserve its calculation inputs, resulting quantity, assumptions, exceptions and timestamp.

* Recommendation generation must not create a purchase order or supplier commitment.

### C. Recommendation lifecycle and recalculation

* Every recommendation must have a unique, durable identity.

* Recommendation states must distinguish at least:

* Draft

* Pending owner review

* Approved

* Rejected

* Superseded

* Expired

* Recalculation must create a new recommendation version or record linked to the original; it must not silently overwrite historical recommendations.

* A material change in available stock, incoming quantities, supplier lead time or replenishment settings must trigger recalculation or flag the recommendation as potentially outdated.

* An approved recommendation must not automatically remain valid when its underlying quantities or assumptions materially change.

* An outdated approved recommendation must require renewed Business Owner review before it can be used to create a purchase order.

* Duplicate recommendation generation for the same calculation inputs and applicable calculation period must be detected.

* Repeated requests or retries must not create duplicate recommendations.

* Recommendation history must remain auditable, including superseded and rejected recommendations.

### D. Business Owner approval

* Every purchase-order proposal requires explicit Business Owner approval before purchase-order creation or supplier commitment.

* Approval must identify the exact recommendation version and quantities being approved.

* Approval evidence must record the approving person, decision, timestamp, approved supplier, variants, quantities, costs and currency.

* Approval must also identify the applicable expected delivery details and any exceptions.

* Approval of a replenishment recommendation alone must not be interpreted as supplier acceptance or payment approval.

* Changes to supplier, quantity, cost, currency, destination warehouse or other material purchase terms after approval require renewed approval.

* Staff or automated processes cannot approve their own unauthorised purchase commitments.

* Rejected recommendations must preserve the rejection reason and cannot be converted into purchase orders without a new approval.

### E. Purchase-order creation and supplier communication

* A purchase order may be created only from an explicitly approved recommendation or separately approved purchasing decision.

* Each purchase order must have a unique, durable identity and reference its approval evidence.

* The purchase order must preserve the approved supplier, product variants, quantities, unit costs, currency, destination warehouse and expected delivery details.

* Purchase-order creation must be idempotent; retries must not create duplicate purchase orders.

* Purchase-order creation must not itself imply supplier acceptance.

* Supplier communication must be a separate recorded action.

* Sending a purchase order to a supplier must use the approved purchase-order version and must not silently alter approved terms.

* Supplier submission attempts must have durable identities and retry protection.

* Supplier responses must be recorded separately as accepted, rejected, partially accepted or awaiting response.

* Supplier acceptance must preserve the supplier's response evidence and timestamp.

* Supplier acceptance of different quantities, costs or terms from those approved must require Business Owner review and renewed approval before the revised commitment is accepted.

* A supplier's silence or failure to respond must not be interpreted as acceptance.

* No automated supplier commitment, purchase-order dispatch or payment is authorised by replenishment recommendation generation.

### F. Changes, cancellation and exception handling

* Changes to an approved but unsent purchase order require renewed approval before submission.

* Changes to a purchase order already sent to a supplier must preserve the original version and supplier communication history.

* Cancellation requests must be recorded separately from supplier-confirmed cancellation.

* A supplier's cancellation or amendment response must be retained as evidence.

* A purchase order must not be marked cancelled merely because an internal cancellation request was created.

* Partial supplier acceptance must preserve accepted and outstanding quantities separately.

* Exceptions involving over-delivery, price differences, unavailable products or delivery delays must be escalated for human decision.

* Failed or retried operations must not create duplicate purchase orders, supplier messages or approvals.

* All material actions must retain actor, timestamp, reason, previous state, new state and supporting evidence.

### G. Reconciliation and audit

* Replenishment recommendations must be reconcilable against the stock ledger, balance projections, active reservations, warehouse transfers and outstanding purchase orders.

* Purchase-order quantities must reconcile against subsequent goods receipts under the already approved DB-018 receipt lifecycle.

* Supplier acceptance and goods receipt must remain separate business events.

* Discrepancies must create durable records and require investigation.

* Reconciliation must not silently change purchase orders, stock balances or supplier commitments.

* Historical recommendations, approvals, purchase orders, supplier communications and receipts must remain traceable.

### H. Technical boundaries

* Recommendation calculation, approval, purchase-order creation and supplier communication must be separate operations with explicit state transitions.

* All operations must support durable identities and idempotency under retries and concurrent processing.

* Concurrent approvals and purchase-order creation must not result in duplicate supplier commitments.

* Calculation precision and quantity representation must be compatible with the verified product units and approved currency-handling rules.

* The physical schema, database constraints, indexes, transaction isolation, locking, scheduling, API contracts and supplier integration design remain subject to verification against the actual database engine, existing schema and supplier capabilities.

* Supplier integration must not be assumed available or operational until the supplier's supported communication method and credentials are verified.

### Approval boundary

This decision defines technical behaviour only.

It does not authorise:

* Automatic purchase-order creation or supplier commitments.

* Automatic supplier acceptance.

* Automatic payments.

* Supplier API integration.

* Database migrations or application implementation.

* Test execution or claims of passing tests.

The existing Nepal legal, accounting, supplier-verification and import-related dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

### DB-018 Technical Decision 6 — supplier and import evidence storage, retention, retrieval and traceability

Approved by the Business Owner on 23 December 2026, all 82 points, as written.

This decision defines how NollyJolly preserves and retrieves evidence supporting supplier verification, purchase orders, dispatches, goods receipts, import/customs processes, supplier claims and landed costs. Evidence must be traceable, protected against silent alteration, and independently retrievable throughout its approved retention period. Recording a document does not establish that its contents are genuine, legally sufficient, or professionally verified.

### A. Evidence identity and classification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### B. Evidence provenance and verification

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### C. Document integrity, versions and preservation

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### D. Business relationship and traceability

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### E. Import, customs and landed-cost safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### F. Retention, legal holds and disposal

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### G. Retrieval, access and disclosure

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### H. Audit, reconciliation and operational safeguards

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### I. Technical boundaries

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### Approval boundary

This decision defines technical behaviour only. It does not authorise a particular evidence-storage provider or production storage configuration; any database schema, migration, application implementation or automated retention/deletion job; supplier, customs, tax, freight or government portal integration; a specific legal retention period or disposal schedule; a legal conclusion on importer-of-record, ownership/title transfer, customs clearance, permits or tax treatment; an accounting conclusion on invoice sufficiency, landed-cost allocation, tax recognition or cost treatment; changes to security/RLS policies or claims of independent security assurance; test execution or claims of passing tests.

Existing Nepal legal, accounting, supplier-verification, import/title/customs and independent-assurance dependencies remain open. F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open.

No implementation, migration, integration, retention automation, test execution or assurance is authorised or claimed. PR #132 remains open and unmerged; this approval is not merge authorisation.

## DB-018 remaining-items closure review and superseding status clarification — 23 December 2026

The Business Owner approved this closure classification on 23 December 2026. DB-018 owner-policy reconciliation is complete for the six approved policy/technical decisions TD1–TD6. This is not a declaration that DB-018 physical technical design, implementation, testing, professional advice or independent assurance is complete.

### 1. Owner-policy disposition

The following subjects are resolved at owner-policy level: (a) append-only stock ledger, balance projection and stocktake reconciliation; (b) low-stock alert crossing, event identity, deduplication and re-arm policy; (c) goods receipt lifecycle, quantity classification and accepted-only idempotent stock posting; (d) reservations, consumption, expiry and warehouse transfers; (e) replenishment recommendations, explicit purchase-order approval and supplier communication; and (f) supplier/import evidence identity, provenance, integrity, versioning, business traceability, retention controls, retrieval and audit behaviour.

No additional owner-policy decision is currently identified as necessary to define the approved DB-018 behaviour. These decisions do not approve a physical schema, storage provider, application implementation, integration, test execution or production deployment.

### 2. Remaining technical specifications and classifications

The following items remain open or blocked and must not be represented as implemented or verified:

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

The classifications above are tracking dispositions only. They do not authorise implementation or imply that a proposed design has been technically validated.

### 3. External and independent dependencies

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.

### 4. Test and implementation status

The canonical traceability register's 130 distinct test-row definitions remain planned or blocked; none is recorded as executed or passed. The original NJ-BIZ-005-03 case must remain alongside DB-018-specific cases. DB-018 coverage does not establish complete BIZ-005 or BIZ-004 verification. A receipt, purchase order or landed-cost record does not establish supplier/import compliance.

No implementation, migration, schema change, supplier or government integration, retention automation, security review, test execution, independent assurance or professional-gate closure is claimed or authorised by this closure review.

### 5. Superseding status clarification and historical wording

Earlier status paragraphs that describe DB-018 alert behaviour, stock reconciliation, receipt handling, replenishment or supplier evidence as awaiting owner-policy decisions are historical snapshots. They must be retained as historical wording, but are superseded for current status by this approved review and the six approved DB-018 decisions. Their references to unresolved physical technical specifications, professional dependencies, independent review, implementation and testing remain applicable wherever those matters are listed above.

Accordingly, DB-018 is **owner-policy reconciliation complete**, while technical specifications, source verification, external/professional dependencies, independent assurance, implementation and testing remain open or blocked as classified. Do not describe DB-018 as fully closed, production-ready, implemented or tested.

F-12, F-20, LTI-001, LTI-004 and LTI-005 remain open. PR #132 remains open and unmerged. This approval is not merge authorisation. No existing historical wording or files are removed by this clarification.



## Cross-document consistency and readiness review — 23 December 2026

This additive reconciliation records the verified current position across the ten canonical documents. It preserves prior wording as historical evidence and does not create a new business-policy approval.

Canonical approved DB-010–DB-018 decision text is maintained in [DECISIONS.md](../../DECISIONS.md). This document retains only its local status, source, schema, API, workflow or test detail.
