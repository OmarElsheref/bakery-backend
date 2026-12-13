# Branch Product and Variant Offering

> **Status: Proposed Catalog offering model.** This does not determine stock, open hours, production capacity, or orderability.

## BranchProduct (`branch_products`)

One row associates a catalog Product with the actual Phase 4.3 `Branch` (`branches.id`). Proposed fields: `id uuid PK`; `branch_id uuid NOT NULL`; `product_id uuid NOT NULL`; `catalog_enabled boolean NOT NULL DEFAULT false`; optional UTC `available_from` / `available_to` (half-open interval); optional `preparation_minutes_override integer`; `created_by_user_id`/`updated_by_user_id` optional FKs to `users`; UTC create/update/archive instants. Unique `(branch_id, product_id)` prevents duplicates. Composite `(branch_id, product_id, id)` may support child ownership checks. Checks require end after start and positive prep override when present. Branch and Product deletion are RESTRICT; disable/archive the association instead of erasing history. Query index `(branch_id, catalog_enabled, product_id)` supports a branch catalog listing; `(product_id, branch_id)` supports reverse admin lookup only if used.

`catalog_enabled` means the catalog admin is willing to list the product for that branch during its configured window. It does not mean a branch is currently open, stock exists, production can fulfill, online ordering accepts the item, nor that delivery/pickup is serviceable. The Phase 4.3 Branch lifecycle, opening hours and special closures are separate checks. Inventory, Production, Fulfillment and Sales own final operational acceptance.

## BranchProductVariant (`branch_product_variants`)

Optional explicit row can disable or annotate a specific variant at one branch. Proposed fields: `id uuid PK`, `branch_product_id uuid NOT NULL`, `branch_id uuid NOT NULL`, `product_id uuid NOT NULL`, `product_variant_id uuid NOT NULL`, `catalog_enabled boolean NOT NULL DEFAULT true`, optional UTC availability window, optional reason, and audit timestamps/actors. Unique `(branch_product_id, product_variant_id)` plus composite FKs prove (a) row belongs to same branch-product relation and (b) variant belongs to same Product. No variant row means inherit product-level branch enablement. An explicit false can restrict, never bypass, a false/expired parent BranchProduct. BranchProduct is mandatory; variant availability cannot create a branch offering by itself. Use RESTRICT on references.

Do not create a redundant branch-option-value join yet. OQ-CAT-002 and actual requirements must establish whether individual fillings/options can vary per branch; an absent mapping means global published configuration is reused. If later approved, add a versioned branch-option availability relation with explicit inheritance/precedence rather than mutating global configuration.

## Pricing boundary and extension

The initial proposal uses centralized ProductVariant prices across branches. OQ-ORG-002 is open and BR-PRC-009 says how to handle overrides if approved; no branch price column/table is added. If owner approves branch pricing, add an effective-dated `BranchProductPriceHistory` referencing branch, product variant and currency, define whether branch price replaces or adjusts central price, define fallback and precedence, coordinate its effective period with configuration publication, and snapshot the resolved result in Sales. Never overload `catalog_enabled` or branch availability metadata to express pricing.

## Orderability composition

For a future catalog read or quote, eligibility should be composed from Product publication/current configuration, Category visibility policy, BranchProduct/window, Branch status/hours, BranchProductVariant/window, selected option validity, and inventory/production/fulfillment services. This composition is cross-domain orchestration and can be time-sensitive. No `is_available` field on Product or BranchProduct is a universal truth. Guest public browsing remains allowed by DEC-004; persisted cart and order actions require authentication per DEC-005.

**Trace:** FR-CAT-001/007; BR-ORG-002; BR-PRC-009; SCR-007/008/009; OQ-ORG-002, OQ-SALES-001/002, OQ-PROD-001.

