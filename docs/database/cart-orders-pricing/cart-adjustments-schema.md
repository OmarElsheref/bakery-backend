# Cart Adjustments

`CartAdjustment` (`cart_adjustments`) is retained as a candidate only for authorized provisional manual adjustments in staff-assisted carts. If no such workflow is approved, omit it and keep calculated results in Quote components. It is not a coupon master, payment transaction, tax source, or accepted order total.

Candidate fields: `id uuid PK`; `cart_id uuid NOT NULL`; nullable `cart_item_id uuid`; `category text NOT NULL`; optional source reference; `amount numeric(p,s) NOT NULL`; `currency_code varchar(3) NOT NULL`; optional bounded `basis_snapshot jsonb`; `status text NOT NULL`; reason; `created_by_user_id uuid NOT NULL`; `created_at timestamptz NOT NULL`. Exact scope, sign by category and currency equality need checks; approval thresholds are open. Cross-domain source remains typed where its schema exists, not arbitrary `source_type/source_id` for new modules.

PriceQuoteComponent stores evaluated outcome; OrderAdjustment/OrderPriceComponent preserve accepted facts. A mutation requires permission, reason, actor and audit event, then a new quote. Customer cannot submit an adjustment. FKs use RESTRICT. Trace BR-PRC-001/006, BR-SALES-002, FR-SALES-004; OQ-FIN-001/002, OQ-AUD-002, OQ-MKT-003.
