# NollyJolly Product Compliance and SKU Release Register

**Status:** Product-control design; no products have been legally approved for sale by this document.  
**Scope:** Initial clothing/fashion, electronics/mobile accessories and household/daily-use goods.  
**Rule:** A product may be listed only after the required evidence for its exact product type, brand, origin and import route is reviewed.

## 1. Product release gate

Every SKU must have a product compliance record before publication. The record must identify:
- Internal SKU and variant identifiers.
- Product name, category and intended use.
- Brand, manufacturer/producer and supplier.
- Country of production/processing and country of export where different.
- Importer of record, customs declaration and ownership/title evidence where imported.
- Purchase invoice, landed-cost evidence and tax treatment.
- Applicable permits, standards, conformity documents, labels and warnings.
- Product authenticity and intellectual-property evidence.
- Warranty/guarantee, returnability, refund and post-sale conditions.
- Safety instructions, age restrictions and recall/batch information where relevant.
- Reviewer, evidence source, approval date, expiry/recheck date and publication status.

Unknown or unsupported claims must remain unpublished. A supplier statement alone is not proof of statutory approval.

## 2. Category risk matrix

| Category / product type | Minimum checks before listing | Escalation / no-list condition |
|---|---|---|
| Clothing and footwear | Material/fibre composition where represented; size and fit accuracy; country of origin; manufacturer/importer details; care and safety information; authenticity; image rights | Hold where origin, material claims, brand rights or required labelling cannot be substantiated |
| Bags, accessories and fashion goods | Material, dimensions, country of origin, manufacturer/importer, genuine-brand evidence, care/safety claims | No counterfeit, replica or falsely branded goods |
| Mobile accessories (cases, stands, cables) | Compatibility, material, accurate model list, manufacturer/importer, origin, electrical safety where applicable | Hold unsafe, misrepresented or unverified compatibility claims |
| Chargers, adapters and power supplies | Electrical ratings, plug/voltage compatibility, manufacturer, applicable Nepal standards/conformity/import permission, warnings and warranty | Do not list without the exact product's applicable safety and import evidence |
| Batteries and power banks | Chemistry/capacity accuracy, manufacturer, safety evidence, transport/import restrictions, warranty and disposal guidance | Hold where safety, transport or regulatory requirements are unclear |
| Wireless/radio devices | Radio frequency/transmitter characteristics, applicable Nepal Telecommunications Authority/type approval or other required permission, import documentation | Do not list until the relevant regulator confirms whether approval is required and evidence is obtained |
| Computers and mobile devices | Model/serial/IMEI where relevant, origin, manufacturer/importer, authenticity, warranty, software/region compatibility and applicable import rules | Hold stolen, counterfeit, blocked, misrepresented or unsupported devices |
| Household utensils and food-contact products | Material and intended-use claims, food-contact safety evidence where applicable, manufacturer/origin, warnings | Hold products with unsupported food-contact, heat-resistance or chemical-safety claims |
| Cleaning products, chemicals, cosmetics or personal-care goods | Ingredients, labels, manufacturer/importer, expiry/batch, warnings, storage, permits/standards and product-specific regulator requirements | Do not list until exact regulatory category and approvals are confirmed |
| Toys and children's products | Age grading, choking/electrical/chemical hazards, safety warnings, manufacturer/importer and applicable standards | Hold products lacking required safety evidence or with unacceptable hazard |
| Food, supplements, medicines or medical devices | Separate regulator, licensing, labelling, storage, expiry and distribution requirements | Excluded from initial catalogue unless a separate written legal/regulatory approval is obtained |

This table is a screening tool, not a complete legal catalogue or substitute for product-specific regulator advice. Product-specific licensing/conditions are required where applicable under E-Commerce Act section 13.

## 3. Supplier and importer evidence

For every supplier:
- Verify legal identity, address, registration and tax details where applicable.
- Verify bank account ownership through an independent channel.
- Obtain invoice and written terms covering product authenticity, quality, warranty, returns, recall, defects and delivery.
- Identify who is importer of record and who holds title at each stage.
- Retain customs declarations, duty/tax receipts, freight/insurance/clearance evidence and transfer-of-title documents.
- Confirm whether the supplier/importer is acting as agent, reseller, customs broker or freight forwarder.
- Do not represent a third party's product approval, certificate or importer status as NollyJolly's own without legal basis.

The business remains responsible for its statutory duties as an e-commerce business even when goods are sourced, imported, delivered or fulfilled by another party. Obtain legal advice on the contract chain; outsourcing does not automatically remove customer-facing responsibility.

## 4. SKU lifecycle and evidence states

Recommended states:
- draft — incomplete product record; not public.
- evidence_pending — supplier/regulatory documents requested.
- under_review — assigned reviewer checks authenticity, safety, origin and compliance.
- approved — all required evidence verified for this SKU and market.
- restricted — approved only with stated channel, region, age or customer-use restriction.
- quarantined — sales blocked pending investigation, recall or new evidence.
- rejected — evidence inadequate or product prohibited/unsafe.
- expired — a certificate, licence or approval has expired or requires revalidation.

Only an authorised human may move a product to approved, restricted, quarantined or rejected. AI may extract fields, flag missing evidence and compare claims, but cannot approve a SKU or override a hold.

## 5. Product recall and safety incident

1. Stop sales and disable affected SKU/variants immediately when credible safety/counterfeit/recall concern arises.
2. Identify affected supplier, batch/lot/serial, orders, shipments and customers.
3. Quarantine remaining physical stock and preserve evidence.
4. Notify the Business Owner and appropriate adviser/regulator where required.
5. Determine customer communication, return, refund, replacement and regulatory steps with counsel.
6. Record each action, affected customer and resolution; do not delete product or order history.
7. Resume only after documented clearance by the authorised human and, where applicable, regulator.

## 6. Product data required for public disclosure

The product data model and page templates must support the E-Commerce Act section 6 disclosures, including:
- Product name/nature/characteristics, image and relevant composition/weight.
- Final tax-inclusive selling price and additional delivery charges.
- Safety precautions.
- Delivery date/time or period.
- Payment methods.
- Warranty/guarantee duration and conditions.
- Producer/manufacturer or supplier identity as legally required.
- Country of production/processing for imported goods.
- Post-purchase conditions.
- Returnability and terms/time limits.
- Cancellation before dispatch and details.
- Manufacture/expiry dates and other essential conditions.
- Key contract terms in understandable language.
- Review, rating, grievance and feedback mechanism.

## 7. Review record

| Field | Required value |
|---|---|
| SKU / variants | Internal identifiers |
| Evidence pack | Document references |
| Applicable rule/standard | Exact source and section |
| Importer/title status | Evidence and reviewer |
| Safety/authenticity result | Pass / hold / fail |
| Restrictions | Explicit scope |
| Reviewer | Named authorised person |
| Approval date | Date |
| Recheck/expiry date | Date or not applicable with reason |
| Business Owner escalation | Decision and evidence |

No SKU may be publicly listed solely because a supplier has delivered it or because it appears in an invoice.
