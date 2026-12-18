# NollyJolly — Core Commerce Data Dictionary

**Phase:** 3 — Database and Backend Design  
**Status:** Proposed technical design — Business Owner review required  
**Scope:** Launch-critical relational fields, types, nullability and defaults  
**Related:** SCHEMA_CATALOG.md, DOMAIN_MODEL.md

> Logical specification only. This is not executable SQL or a migration. Exact provider/legal-dependent fields remain subject to verification.

## 1. Notation and global rules

- **PK** = primary key; **FK** = foreign key; **UQ** = unique; **NN** = NOT NULL.
- Unless stated otherwise, entity identifiers are UUID; timestamps are timestamptz; timestamps are stored as UTC instants.
- Nullable means the value may be absent. Required fields must be NOT NULL.
- Defaults are database defaults only where deterministic. Do not use a default to hide missing business input.
- Monetary fields use numeric(18,4) and a companion currency_code char(3). API JSON serialises money as decimal strings.
- Quantities use integer for piece-count stock unless a launch product genuinely requires fractional units; any fractional unit requires explicit owner approval.
- Status is text with CHECK constraints and application transition validation.
- Immutable event/ledger tables do not receive updated_at or updated_by.
- Do not cascade-delete transactional history.

## 2. Identity and access

### profiles
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK; FK auth.users.id |
| display_name | text | nullable | Customer/staff display name |
| preferred_language | text | nullable | CHECK ne/en/hi; null means no saved preference |
| email_display | text | nullable | Display/contact snapshot only; Auth remains identity source |
| phone_display | text | nullable | Display/contact snapshot only; verification state kept separately |
| avatar_object_key | text | nullable | Private or approved public object reference |
| created_at | timestamptz | NN DEFAULT now() | Creation time |
| updated_at | timestamptz | NN DEFAULT now() | Updated transactionally |

### customer_profiles
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| user_id | uuid | NN | PK/FK profiles.id |
| customer_state | text | NN DEFAULT 'active' | CHECK active/restricted/closed |
| marketing_consent_state | text | NN DEFAULT 'unknown' | CHECK unknown/granted/denied/withdrawn |
| marketing_consent_updated_at | timestamptz | nullable | Consent evidence is also recorded in consent events |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### staff_members
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| user_id | uuid | NN | PK/FK profiles.id |
| employee_reference | text | nullable | UQ when present |
| employment_state | text | NN DEFAULT 'invited' | CHECK invited/active/suspended/ended |
| primary_location_id | uuid | nullable | FK locations/warehouses when that module is active |
| joined_on | date | nullable |  |
| ended_on | date | nullable | Must not precede joined_on |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### roles
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| role_key | text | NN | UQ; stable machine key |
| display_name | text | NN | Human-readable |
| is_system_role | boolean | NN DEFAULT false | Protected roles cannot be deleted through UI |
| is_active | boolean | NN DEFAULT true |  |
| created_at | timestamptz | NN DEFAULT now() |  |

### permissions
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| permission_key | text | NN | UQ; module.resource.action |
| module_key | text | NN |  |
| action_key | text | NN |  |
| description | text | NN |  |
| created_at | timestamptz | NN DEFAULT now() | Permission catalogue controlled by reviewed schema releases |

### role_permissions
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| role_id | uuid | NN | PK part; FK roles.id |
| permission_id | uuid | NN | PK part; FK permissions.id |
| granted_by | uuid | nullable | FK profiles.id |
| granted_at | timestamptz | NN DEFAULT now() |  |

### user_role_assignments
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| user_id | uuid | NN | FK profiles.id |
| role_id | uuid | NN | FK roles.id |
| scope_type | text | NN | CHECK own/assigned/location/team/business |
| scope_id | uuid | nullable | Required for scopes that identify a specific resource |
| valid_from | timestamptz | NN DEFAULT now() |  |
| valid_until | timestamptz | nullable | Must be later than valid_from |
| granted_by | uuid | NN | FK profiles.id |
| reason | text | NN | Audit rationale |

## 3. Catalogue and pricing

### categories
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| parent_id | uuid | nullable | FK categories.id; cannot equal id; cycles prevented |
| category_key | text | NN | UQ |
| slug | text | NN | UQ per language only if slug is stored here; otherwise translation table |
| is_active | boolean | NN DEFAULT true |  |
| sort_order | integer | NN DEFAULT 0 |  |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### category_translations
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| category_id | uuid | NN | PK part/FK categories.id |
| language_code | text | NN | PK part; CHECK ne/en/hi |
| name | text | NN |  |
| description | text | nullable |  |
| seo_title | text | nullable |  |
| seo_description | text | nullable |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### products
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| product_code | text | NN | UQ internal stable reference |
| primary_category_id | uuid | NN | FK categories.id |
| brand_id | uuid | nullable | FK brands.id |
| publication_state | text | NN DEFAULT 'draft' | CHECK draft/review/approved/published/unpublished/archived |
| condition | text | NN DEFAULT 'new' | CHECK new/used/refurbished only if the business approves such catalogue |
| published_at | timestamptz | nullable | Required when state is published |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### product_translations
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| product_id | uuid | NN | PK part/FK products.id |
| language_code | text | NN | PK part; CHECK ne/en/hi |
| name | text | NN |  |
| slug | text | NN | UQ with language_code |
| short_description | text | nullable |  |
| description | text | NN |  |
| seo_title | text | nullable |  |
| seo_description | text | nullable |  |
| content_state | text | NN DEFAULT 'draft' | CHECK draft/review/approved |
| updated_at | timestamptz | NN DEFAULT now() |  |

### product_categories
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| product_id | uuid | NN | PK part/FK products.id |
| category_id | uuid | NN | PK part/FK categories.id |
| is_primary | boolean | NN DEFAULT false | At most one true per product via partial unique index; exactly one required before publish |

### product_variants
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| product_id | uuid | NN | FK products.id |
| sku | text | NN | UQ |
| barcode | text | nullable | UQ when present |
| variant_label | text | NN | Customer-friendly option label |
| variant_attributes | jsonb | NN DEFAULT '{}' | Validated against approved variant attribute definitions |
| is_active | boolean | NN DEFAULT true |  |
| fulfilment_mode | text | NN DEFAULT 'stocked' | CHECK stocked/preorder |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### variant_prices
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| variant_id | uuid | NN | FK product_variants.id |
| currency_code | char(3) | NN DEFAULT 'NPR' | Customer-facing launch currency |
| selling_price | numeric(18,4) | NN | Must be >= 0 |
| compare_at_price | numeric(18,4) | nullable | Must be >= selling_price where used |
| effective_from | timestamptz | NN |  |
| effective_until | timestamptz | nullable | Later than effective_from |
| approval_reference | uuid | nullable | FK approval_requests.id where approval required |
| created_by | uuid | NN | FK profiles.id |
| created_at | timestamptz | NN DEFAULT now() | No overlapping active price periods for same variant/currency |

### price_history
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| variant_id | uuid | NN | FK product_variants.id |
| old_price | numeric(18,4) | nullable | Null only for first price |
| new_price | numeric(18,4) | NN |  |
| currency_code | char(3) | NN |  |
| reason | text | NN |  |
| source_evidence | jsonb | nullable | Validated reference, not arbitrary executable content |
| changed_by | uuid | NN | FK profiles.id |
| approved_by | uuid | nullable | FK profiles.id |
| effective_at | timestamptz | NN | Append-only |

## 4. Customer and checkout

### customer_addresses
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| customer_id | uuid | NN | FK profiles.id |
| label | text | NN |  |
| recipient_name | text | NN |  |
| phone | text | NN | Verification/contact handling applies |
| address_line_1 | text | NN |  |
| address_line_2 | text | nullable |  |
| municipality | text | NN |  |
| district | text | NN |  |
| province | text | nullable |  |
| postal_code | text | nullable |  |
| latitude | numeric(9,6) | nullable | Range -90 to 90 |
| longitude | numeric(9,6) | nullable | Range -180 to 180 |
| delivery_instructions | text | nullable |  |
| is_default | boolean | NN DEFAULT false | One default per customer, transactionally maintained |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### carts
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| customer_id | uuid | nullable | FK profiles.id |
| guest_session_hash | text | nullable | Hash only; never raw guest token |
| status | text | NN DEFAULT 'active' | CHECK active/converted/expired/abandoned |
| currency_code | char(3) | NN DEFAULT 'NPR' |  |
| expires_at | timestamptz | NN |  |
| created_at | timestamptz | NN DEFAULT now() | Exactly one of customer_id or guest_session_hash |

### cart_items
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| cart_id | uuid | NN | FK carts.id |
| variant_id | uuid | NN | FK product_variants.id |
| quantity | integer | NN | CHECK > 0 |
| added_at | timestamptz | NN DEFAULT now() | UQ cart_id/variant_id |

### checkout_sessions
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| cart_id | uuid | NN | FK carts.id |
| customer_id | uuid | nullable | FK profiles.id |
| guest_contact_snapshot | jsonb | nullable | Validated and minimal |
| delivery_snapshot | jsonb | NN | Server-validated address snapshot |
| status | text | NN DEFAULT 'started' | CHECK started/quoted/placing/placed/expired/failed |
| idempotency_key | text | NN | Unique within actor/operation scope |
| request_hash | text | NN | Detect same key with different request |
| expires_at | timestamptz | NN |  |
| created_at | timestamptz | NN DEFAULT now() |  |

## 5. Inventory

### warehouses
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| warehouse_code | text | NN | UQ |
| name | text | NN |  |
| address_snapshot | jsonb | NN | Structured validated address |
| location_state | text | NN DEFAULT 'active' | CHECK active/inactive/closed |
| is_active | boolean | NN DEFAULT true |  |
| created_at | timestamptz | NN DEFAULT now() |  |

### inventory_balances
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| variant_id | uuid | NN | PK part/FK product_variants.id |
| warehouse_id | uuid | NN | PK part/FK warehouses.id |
| on_hand | integer | NN DEFAULT 0 | CHECK >= 0 |
| reserved | integer | NN DEFAULT 0 | CHECK >= 0 and <= on_hand unless explicit reservation accounting design says otherwise |
| damaged | integer | NN DEFAULT 0 | CHECK >= 0 and <= on_hand |
| updated_at | timestamptz | NN DEFAULT now() | Projection; not source of truth |

### inventory_movements
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| variant_id | uuid | NN | FK product_variants.id |
| warehouse_id | uuid | NN | FK warehouses.id |
| movement_type | text | NN | CHECK against approved movement catalogue |
| quantity_delta | integer | NN | Non-zero physical movement |
| reference_type | text | NN |  |
| reference_id | uuid | NN | Source record |
| idempotency_key | text | NN | UQ within movement source scope |
| actor_type | text | NN | customer/staff/system/provider |
| actor_id | uuid | nullable |  |
| reason | text | NN |  |
| occurred_at | timestamptz | NN DEFAULT now() | Immutable event time |

### stock_reservations
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | nullable | FK orders.id |
| checkout_session_id | uuid | nullable | FK checkout_sessions.id |
| status | text | NN DEFAULT 'active' | CHECK active/consumed/released/expired |
| idempotency_key | text | NN | UQ |
| expires_at | timestamptz | NN | Configured based on checkout/payment expiry |
| created_at | timestamptz | NN DEFAULT now() | Exactly one owner reference |
| released_at | timestamptz | nullable |  |

### stock_reservation_items
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| reservation_id | uuid | NN | FK stock_reservations.id |
| variant_id | uuid | NN | FK product_variants.id |
| warehouse_id | uuid | NN | FK warehouses.id |
| quantity | integer | NN | CHECK > 0 |
| created_at | timestamptz | NN DEFAULT now() | UQ reservation/variant/warehouse |

## 6. Orders and payments

### orders
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_number | text | NN | UQ human reference; not an access secret |
| customer_id | uuid | nullable | FK profiles.id; null for guest |
| guest_contact_snapshot | jsonb | nullable | Required for guest orders; minimised |
| delivery_address_snapshot | jsonb | NN | Immutable order-time snapshot |
| currency_code | char(3) | NN DEFAULT 'NPR' |  |
| subtotal | numeric(18,4) | NN | >= 0 |
| discount_total | numeric(18,4) | NN DEFAULT 0 | >= 0 |
| tax_total | numeric(18,4) | NN DEFAULT 0 | >= 0 |
| delivery_total | numeric(18,4) | NN DEFAULT 0 | >= 0 |
| other_charges_total | numeric(18,4) | NN DEFAULT 0 | >= 0 |
| grand_total | numeric(18,4) | NN | Reconciles exactly to components |
| order_status | text | NN | Controlled order state |
| payment_status | text | NN | Independent payment state |
| fulfilment_status | text | NN | Independent fulfilment state |
| placed_at | timestamptz | NN DEFAULT now() |  |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() | Commercial snapshot fields immutable after placement |

### order_items
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | NN | FK orders.id |
| product_id | uuid | nullable | Historical reference; snapshot survives catalogue archive |
| variant_id | uuid | nullable | Historical reference; snapshot survives variant archive |
| product_name_snapshot | text | NN |  |
| sku_snapshot | text | NN |  |
| variant_snapshot | jsonb | NN | Selected options |
| quantity | integer | NN | CHECK > 0 |
| unit_price | numeric(18,4) | NN |  |
| discount_amount | numeric(18,4) | NN DEFAULT 0 |  |
| tax_amount | numeric(18,4) | NN DEFAULT 0 |  |
| line_total | numeric(18,4) | NN | Reconciles under documented rounding |
| currency_code | char(3) | NN | Matches order currency |

### order_events
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | NN | FK orders.id |
| event_type | text | NN |  |
| from_state | text | nullable |  |
| to_state | text | nullable |  |
| actor_type | text | NN | customer/staff/system/provider |
| actor_id | uuid | nullable |  |
| reason | text | nullable |  |
| correlation_id | uuid | NN |  |
| occurred_at | timestamptz | NN DEFAULT now() | Append-only |

### payment_attempts
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | NN | FK orders.id |
| provider_key | text | NN | cod/esewa/khalti/bank/other approved key |
| payment_method | text | NN |  |
| provider_reference | text | nullable | UQ within provider where present |
| amount | numeric(18,4) | NN | > 0 |
| currency_code | char(3) | NN | Matches order |
| status | text | NN | Controlled payment-attempt state |
| created_at | timestamptz | NN DEFAULT now() |  |
| expires_at | timestamptz | nullable |  |

### payment_events
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| payment_attempt_id | uuid | NN | FK payment_attempts.id |
| provider_key | text | NN |  |
| provider_event_id | text | NN | UQ provider_key/provider_event_id |
| event_type | text | NN |  |
| verified_state | text | NN |  |
| provider_occurred_at | timestamptz | nullable |  |
| received_at | timestamptz | NN DEFAULT now() | Immutable |
| payload_reference | text | nullable | Reference to restricted retained payload |

### refunds
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | NN | FK orders.id |
| payment_attempt_id | uuid | nullable | FK payment_attempts.id |
| amount | numeric(18,4) | NN | > 0 and within refundable balance |
| currency_code | char(3) | NN | Matches original payment |
| reason_code | text | NN |  |
| status | text | NN | Controlled refund state |
| requested_by | uuid | NN | FK profiles.id or system actor model |
| approved_by | uuid | nullable | FK profiles.id |
| provider_reference | text | nullable |  |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

## 7. Fulfilment and procurement

### shipments
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| order_id | uuid | NN | FK orders.id |
| courier_provider_id | uuid | nullable | FK courier provider registry |
| tracking_reference | text | nullable | UQ per provider where present |
| shipment_status | text | NN | Controlled fulfilment state |
| dispatched_at | timestamptz | nullable |  |
| delivered_at | timestamptz | nullable |  |
| created_at | timestamptz | NN DEFAULT now() |  |

### shipment_items
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| shipment_id | uuid | NN | FK shipments.id |
| order_item_id | uuid | NN | FK order_items.id |
| quantity | integer | NN | > 0; total shipped cannot exceed ordered quantity |

### tracking_events
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| shipment_id | uuid | NN | FK shipments.id |
| provider_event_id | text | nullable | UQ per provider when supplied |
| event_code | text | NN | Provider-neutral mapped code |
| description | text | NN | Sanitised |
| occurred_at | timestamptz | nullable | Provider event time |
| received_at | timestamptz | NN DEFAULT now() | Internal receipt time |
| source | text | NN | provider/manual |
| raw_payload_reference | text | nullable | Restricted evidence reference |

### suppliers
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| supplier_code | text | NN | UQ |
| legal_name | text | NN |  |
| country_code | char(2) | NN | ISO country |
| supplier_state | text | NN DEFAULT 'prospect' | Controlled supplier lifecycle |
| risk_state | text | NN DEFAULT 'unassessed' |  |
| created_at | timestamptz | NN DEFAULT now() |  |

### purchase_orders
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| po_number | text | NN | UQ |
| supplier_id | uuid | NN | FK suppliers.id |
| status | text | NN DEFAULT 'draft' | Controlled PO state |
| currency_code | char(3) | NN | NPR/INR/USD initially |
| ordered_at | timestamptz | nullable | Set when actually sent/committed |
| approved_by | uuid | nullable | FK profiles.id |
| expected_at | date | nullable |  |
| subtotal | numeric(18,4) | NN DEFAULT 0 |  |
| created_at | timestamptz | NN DEFAULT now() |  |
| updated_at | timestamptz | NN DEFAULT now() |  |

### purchase_order_items
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| purchase_order_id | uuid | NN | FK purchase_orders.id |
| variant_id | uuid | NN | FK product_variants.id |
| description_snapshot | text | NN |  |
| quantity_ordered | integer | NN | > 0 |
| unit_cost | numeric(18,4) | NN | >= 0 |
| currency_code | char(3) | NN | Matches PO |

## 8. Integration and audit essentials

### webhook_inbox
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| provider_key | text | NN |  |
| provider_event_id | text | NN | UQ provider/event |
| received_at | timestamptz | NN DEFAULT now() |  |
| signature_valid | boolean | NN |  |
| processing_status | text | NN DEFAULT 'received' | received/processing/processed/duplicate/rejected/manual_review |
| payload_object_key | text | nullable | Restricted storage only |
| attempt_count | integer | NN DEFAULT 0 | >= 0 |
| last_error_code | text | nullable | Safe code only |

### outbox_events
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| event_type | text | NN |  |
| aggregate_type | text | NN |  |
| aggregate_id | uuid | NN |  |
| payload | jsonb | NN | Minimise personal data |
| created_at | timestamptz | NN DEFAULT now() |  |
| published_at | timestamptz | nullable |  |
| attempt_count | integer | NN DEFAULT 0 | >= 0 |
| idempotency_key | text | NN | UQ |

### background_jobs
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| job_type | text | NN | Allow-listed job type |
| status | text | NN DEFAULT 'pending' | pending/running/retry/dead_letter/completed/cancelled |
| run_after | timestamptz | NN DEFAULT now() |  |
| locked_at | timestamptz | nullable | Lease/claim |
| attempt_count | integer | NN DEFAULT 0 | >= 0 |
| idempotency_key | text | NN | UQ |
| last_error_code | text | nullable | No secrets/stack traces |

### audit_events
| Column | Type | Nullability/default | Rule |
|---|---|---|---|
| id | uuid | NN | PK |
| actor_type | text | NN | human/worker/provider/ai |
| actor_id | uuid | nullable |  |
| action_key | text | NN |  |
| resource_type | text | NN |  |
| resource_id | uuid | nullable |  |
| outcome | text | NN | success/denied/failure |
| reason | text | nullable |  |
| before_snapshot | jsonb | nullable | Redacted/minimised |
| after_snapshot | jsonb | nullable | Redacted/minimised |
| correlation_id | uuid | NN |  |
| occurred_at | timestamptz | NN DEFAULT now() | Append-only; no application update/delete |

## 9. Required indexes and uniqueness

At minimum:
- unique product_variants.sku;
- unique product_translations(language_code, slug);
- unique orders.order_number;
- unique purchase_orders.po_number;
- unique payment_events(provider_key, provider_event_id);
- unique webhook_inbox(provider_key, provider_event_id);
- unique outbox_events.idempotency_key and background_jobs.idempotency_key;
- unique inventory_balances(variant_id, warehouse_id);
- unique cart_items(cart_id, variant_id);
- unique role_permissions(role_id, permission_id);
- partial unique index for one primary category per product;
- indexes for customer order history, active reservations by expiry, warehouse/variant balance, pending outbox/jobs, order status queues, payment reconciliation and shipment tracking.

Additional indexes require a documented query path and query-plan evidence. Do not over-index write-heavy ledger/event tables.

## 10. Decisions that remain open

Exact tax/invoice fields, retention durations, staff role catalogue, provider-specific identifiers, courier data mapping, supplier/importer evidence, currency rounding and fractional quantity needs must be confirmed before migration design. These are not safe to invent.
