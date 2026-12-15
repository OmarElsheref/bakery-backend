# Checkout Sessions

`CheckoutSession` (`checkout_sessions`) is an orchestration attempt for exactly one authenticated customer, cart version, branch and accepted PriceQuote. It is not the cart, an order, or a Finance payment attempt. Candidate columns: `id uuid PK`; customer/cart/quote FKs; `cart_version bigint`; fulfillment choice and optional typed future fulfillment reference; optional CustomerAddress reference for input validation; status; expiry/submitted instants; optional unique `order_id`; request fingerprint; row version; created/updated instants.

One session may contain multiple `CheckoutAttempt`s, but one session converts to at most one order. Enforce unique order source conversion and equality between session/customer/cart/quote/version via composite constraints or transactional validation. Pickup needs a branch and accepted pickup terms, not a delivery address. Delivery requires current serviceability and an immutable order-time address snapshot once Fulfillment policy is defined.

Candidate states: `OPEN -> SUBMITTING -> CONVERTED | FAILED | EXPIRED`. Expiration does not assert that stock reservation expired; these are distinct facts. FKs use RESTRICT. Index by `(customer_profile_id, created_at DESC)`, `(status, expires_at)`, and cart. Trace FR-SALES-001/004/006, BR-SALES-002/003/005; OQ-SALES-002/003, OQ-FUL-001/003/004, OQ-FIN-004.
