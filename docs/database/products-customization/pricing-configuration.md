# Authoritative Catalog Pricing Configuration

> **Status: Proposed centralized price source.** Currency scale, rounding, branch overrides, and add-on basis require owner decisions.

## Authority and precedence

For an eligible product in a branch, the proposed price resolution is:

1. Require the Product to be `PUBLISHED` and its referenced configuration version to be effective now.
2. Require active ProductVariant and an effective `ProductPriceHistory` row for requested ISO 4217 currency.
3. Require the Product to be offered by `BranchProduct`, and the chosen variant not disabled by `BranchProductVariant`.
4. Add only the configured adjustments of validated non-variant-defining selected values under their explicit basis.
5. Apply Sales-owned promotions/discounts, tax/rounding, loyalty, delivery, or payment components only in their own approved stages.

There is no product-level base price column. A simple product's sole default variant provides the base. A multi-variant card starting price is a derived minimum among eligible variants for the chosen branch/currency/current configuration; it is not independently persisted. Inventory/Production/Fulfillment may still make the item not orderable even when the Catalog offer and price exist. No branch-specific price override is modeled while OQ-ORG-002 remains open; proposed initial policy is centralized prices shared across branches, consistent with BR-ORG-002 only as a proposal.

## Exact amounts and currencies

Persist monetary amounts as PostgreSQL `numeric`, never `real`, `double precision`, or application binary floating point. `numeric(19,4)` for variants and option adjustments is illustrative and **not approved**: owner/Finance must select supported currency set, minor-unit scale, maximum magnitude, tax rounding mode, and display rounding. Currency is a three-letter ISO 4217 code per price row. The backend must reject incompatible currency composition rather than silently mix currencies. EGP in cake examples is not an approved default currency (OQ-FIN-001).

Use one currency for a price and all option deltas in that configuration unless explicit multi-currency configuration is later approved. Do not convert currency in Catalog. Scheduled price periods use UTC `timestamptz` boundaries and half-open `[effective_from, effective_to)` intervals. At any instant, each active variant/configuration/currency has at most one effective price.

## Rule separation and order snapshot

Catalog supplies price inputs and configuration version. Sales computes a quote and persists the accepted unit/line totals, currency, selected option labels/values, applicable tax/discount/fee components, branch, and configuration identity in its later order model. Catalog never rewrites a historical charge. BR-PRC-005 explicitly puts immutable charged terms on order lines. Cart freshness and whether old quotes may be honored are OQ-SALES-002, not decided here. Price history is detailed in [price history](price-history-schema.md), and versioning in [configuration versioning](configuration-versioning.md).

**Trace:** FR-CAT-005/007; BR-ORG-002, BR-PRC-001/004/005/006/009; OQ-ORG-002, OQ-SALES-002, OQ-FIN-001/002.

