# Open Business Questions Register

Every item below is unresolved and currently **OPEN — OWNER DECISION REQUIRED**. Recommendations are engineering/product recommendations only; they are not accepted policy. “Blocks DB design” means the relevant entity, relationship, invariant, or audit data should not be finalized without this answer; it does not mean unrelated schema discovery must stop.

## Identity and privacy

### OQ-ID-001 — Email verification
- **Domain:** Identity and Access. **Question:** Must a customer verify email before sign-in, checkout, or account recovery?
- **Why it matters:** Defines identity trust, account states, delivery/retry controls, and unique-contact handling.
- **Options:** Required before any sign-in; required only for protected actions; optional; use another approved process.
- **Recommendation:** Verify before protected account recovery and order communications; confirm the sign-in restriction with the owner.
- **Impacted phases:** 4, 6, 8, 21, 26. **Blocks DB design:** Yes — verification state/evidence and identity constraints.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-002 — Phone verification
- **Domain:** Identity and Access. **Question:** Is phone verification required, and may one phone number belong to more than one account?
- **Why it matters:** Affects login identity, contact recovery, SMS cost, uniqueness, and fraud handling.
- **Options:** Required at registration; required only before delivery/checkout; optional; email-only account verification.
- **Recommendation:** Confirm whether phone is an identifier or contact-only field before making it unique.
- **Impacted phases:** 4, 6, 8, 21, 26. **Blocks DB design:** Yes — uniqueness and verification records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-003 — Password recovery token expiration
- **Domain:** Identity and Access. **Question:** How long is a recovery link valid, and is it single-use?
- **Why it matters:** Security exposure and recovery usability depend on expiry, replay prevention, and stored token state.
- **Options:** Short configurable lifetime; longer configurable lifetime; another owner-approved policy. Exact duration is not approved.
- **Recommendation:** Use a short, single-use, revocable, hashed-at-rest recovery secret; select its duration through security review.
- **Impacted phases:** 4, 6. **Blocks DB design:** Yes — recovery token/session persistence model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-004 — Remember Me and session duration
- **Domain:** Identity and Access. **Question:** What does Remember Me change, and when must sessions expire or be revoked?
- **Why it matters:** Defines persistent-session behavior, device management, theft response, and token storage.
- **Options:** No persistent session; longer revocable session; device-bound sessions with separate idle/absolute limits.
- **Recommendation:** Use revocable server-tracked sessions with separately reviewed idle and absolute bounds; do not fix numeric values here.
- **Impacted phases:** 4, 6, 7. **Blocks DB design:** Yes — if sessions are persisted; durations remain configuration/security decisions.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-005 — Terms and Privacy Policy versioning
- **Domain:** Identity and Privacy. **Question:** Which policy version must be accepted and what evidence is retained?
- **Why it matters:** A boolean alone cannot prove which policy was accepted or when.
- **Options:** Versioned documents with acceptance timestamp; external consent platform; another legally reviewed process.
- **Recommendation:** Record policy identifier/version, acceptance time, and policy locale; obtain legal review.
- **Impacted phases:** 4, 6, 8. **Blocks DB design:** Yes — consent evidence and version relation.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-006 — Password and account security policy
- **Domain:** Identity and Access. **Question:** What password length/composition, breached-password check, lockout/throttling, and MFA policies apply?
- **Why it matters:** Controls authentication security and user support; the current screen does not establish numeric policy.
- **Options:** Risk-based password policy; passphrase-friendly minimum; optional/customer MFA; other approved policy.
- **Recommendation:** Follow current security guidance, avoid unsupported periodic rotation, and approve exact values separately.
- **Impacted phases:** 6, 7. **Blocks DB design:** No, except if MFA/recovery factors are selected.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-007 — Session revocation and token rotation
- **Domain:** Identity and Access. **Question:** Must refresh credentials rotate on every use, and what events revoke all or selected sessions?
- **Why it matters:** Affects replay detection, logout, password reset, account disablement, and breach recovery.
- **Options:** Server session IDs; rotating refresh tokens with reuse detection; reviewed equivalent.
- **Recommendation:** Prefer revocable sessions or rotating credentials with reuse detection and explicit revocation events.
- **Impacted phases:** 4, 6, 7. **Blocks DB design:** Yes — if session/token family state is persisted.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-008 — Resend cooldown
- **Domain:** Identity and Access. **Question:** What cooldown and rate limits apply to password recovery resend?
- **Why it matters:** Required by the described screen but no duration is provided; it affects abuse controls and UX.
- **Options:** Fixed server-configured cooldown; adaptive risk limits; both.
- **Recommendation:** Apply server-side throttling and a configured cooldown; decide user-facing timing after abuse review.
- **Impacted phases:** 6, 26. **Blocks DB design:** No; may need transient counters or delivery records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ID-009 — Recovery abuse and account enumeration
- **Domain:** Identity and Access. **Question:** What response, rate limit, notification, and support path should be used for suspicious recovery attempts?
- **Why it matters:** Prevents account discovery and recovery takeover.
- **Options:** Uniform public response; additional out-of-band alerts for verified users; escalation to support.
- **Recommendation:** Keep public responses uniform, rate-limit attempts, and alert through a verified channel where safe.
- **Impacted phases:** 6, 26. **Blocks DB design:** No; security events/audit retention may affect observability storage.
- **Status:** OPEN — OWNER DECISION REQUIRED.

## Organization and authorization

### OQ-ORG-001 — Branch selection rules
- **Domain:** Organization and Fulfillment. **Question:** How is a branch selected: customer choice, location suggestion, address matching, or explicit checkout selection? What happens if it cannot serve the order?
- **Why it matters:** Branch context drives availability, stock, price, lead time, and fulfillment.
- **Options:** Explicit persistent choice; per-session choice; derive from delivery address with confirmation; ask at checkout.
- **Recommendation:** Make customer choice explicit and revalidate it at checkout; define fallback without silently switching branch.
- **Impacted phases:** 4, 8, 9, 10, 19, 21, 23. **Blocks DB design:** Yes — branch/customer/order context and availability rules.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ORG-002 — Branch-specific product pricing
- **Domain:** Organization and Catalog. **Question:** Can a shared product have different prices by branch?
- **Why it matters:** Determines pricing ownership and order snapshot structure.
- **Options:** One business-wide price; branch override with explicit fallback; branch-specific catalogs.
- **Recommendation:** Begin with one business-wide price unless operations require overrides; if approved, make precedence explicit.
- **Impacted phases:** 4, 10, 11, 19, 21. **Blocks DB design:** Yes — price ownership and effective date model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ORG-003 — Employee branch assignments and approvals
- **Domain:** Organization and Authorization. **Question:** Can employees serve multiple branches, and which operations need a second approver?
- **Why it matters:** Sets branch scope, role assignment, transfer, purchasing, adjustments, and staffing policy.
- **Options:** Single assigned branch; multiple explicit assignments; business-wide roles with separate grants.
- **Recommendation:** Support explicit branch assignments and separate high-risk approval permissions.
- **Impacted phases:** 4, 7, 9, 12, 13, 15, 27. **Blocks DB design:** Yes — employee/branch/role assignment relationships.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ORG-004 — Role and permission administration
- **Domain:** Authorization and Admin Dashboard. **Question:** Which roles are fixed, which can be customized, who may grant/revoke permissions, and can a user hold multiple roles?
- **Why it matters:** Determines RBAC assignment data, separation-of-duties, and escalation controls.
- **Options:** Fixed system roles; dynamic roles with protected system permissions; combined model.
- **Recommendation:** Dynamic RBAC with system-protected permissions, no self-escalation, and audited grants.
- **Impacted phases:** 4, 7, 9, 27. **Blocks DB design:** Yes — role assignment and audit model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ADM-001 — Admin Dashboard workflows
- **Domain:** Content Management and Administration. **Question:** What detailed dashboard screens, approval queues, reports, and staff journeys are required?
- **Why it matters:** “Full Admin Dashboard” is approved as a product feature, but no detailed designs or workflows were supplied.
- **Options:** Provide designs/workshops by role; define MVP workflow catalogue; use phased rollout.
- **Recommendation:** Run role-based discovery and approve workflow maps before admin API acceptance criteria.
- **Impacted phases:** 7–18, 27–28. **Blocks DB design:** Yes for the affected admin-owned resources; not for unrelated infrastructure.
- **Status:** OPEN — OWNER DECISION REQUIRED.

## Procurement

### OQ-PROC-001 — Purchase approval and supplier lifecycle
- **Domain:** Procurement and Authorization. **Question:** Who can create, approve, amend, and close purchase orders, and how are supplier onboarding and pricing approved?
- **Why it matters:** Sets purchasing authority, branch/business scope, supplier data, and separation of duties.
- **Options:** Threshold-based approval; role-based approval; branch plus finance approval; owner-approved combination.
- **Recommendation:** Separate requester from approver above an approved commitment threshold and retain supplier price history.
- **Impacted phases:** 4, 7, 12, 27, 28. **Blocks DB design:** Yes — supplier, purchase-order approval, and price-history relationships.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-PROC-002 — Partial, substituted, and discrepant goods receipts
- **Domain:** Procurement and Inventory. **Question:** How are short, excess, substituted, damaged, or rejected supplier quantities reconciled?
- **Why it matters:** Controls payable quantities, stock balances, supplier claims, and purchasing history.
- **Options:** Strict PO-only receipt; tolerance bands; explicit exception approval for every discrepancy.
- **Recommendation:** Record accepted/rejected quantities against PO lines and require a reason/approval for exceptions.
- **Impacted phases:** 12, 13, 27, 28. **Blocks DB design:** Yes — receipt reconciliation and discrepancy facts.
- **Status:** OPEN — OWNER DECISION REQUIRED.

## Catalog, inventory, and production

### OQ-CAT-001 — Add-on pricing basis
- **Domain:** Catalog and Pricing. **Question:** Is each add-on priced per product unit, per order, per option selection, or by another rule?
- **Why it matters:** Affects displayed total, quantity multiplication, taxes/discounts, and historical price snapshot.
- **Options:** Per unit; per order; per selection; configurable basis per add-on.
- **Recommendation:** Make basis explicit per add-on, defaulting to per unit only if business confirms.
- **Impacted phases:** 4, 10, 11, 19. **Blocks DB design:** Yes — option price configuration.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CAT-002 — Option group selection constraints
- **Domain:** Catalog and Pricing. **Question:** Which option groups are required, what min/max selections apply, and which values are mutually exclusive or dependent?
- **Why it matters:** Determines valid selection and product-specific schema/configuration.
- **Options:** Per-product configured rules; fixed schemas for sizes/fillings/add-ons; combination.
- **Recommendation:** Store explicit group-level required/min/max/compatibility rules and validate server-side.
- **Impacted phases:** 4, 10, 11, 19. **Blocks DB design:** Yes — option group/value and compatibility relations.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CAT-003 — Inscription limit
- **Domain:** Catalog and Customization. **Question:** Is the 32-character cake inscription limit global, product-specific, or only illustrative for the reference cake?
- **Why it matters:** Validation and production layout depend on the actual limit.
- **Options:** Global 32; configurable per product; different limits by size/type.
- **Recommendation:** Configure per product if operationally variable; do not assume a global 32-character rule.
- **Impacted phases:** 10, 11, 19. **Blocks DB design:** No; affects product configuration validation.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-SALES-001 — Maximum cart/order quantity
- **Domain:** Sales and Catalog. **Question:** What maximum quantity applies per line, order, and customer/time window?
- **Why it matters:** Protects production capacity and abuse boundaries; no numeric limit is approved.
- **Options:** Per-product cap; global cap; capacity-based cap; no fixed cap with abuse controls.
- **Recommendation:** Support product/branch capacity limits and a safe technical request bound; obtain actual business values.
- **Impacted phases:** 10, 11, 19, 21, 15. **Blocks DB design:** No, though stored capacity/limit configuration may be needed.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-SALES-002 — Cart expiry and price freshness
- **Domain:** Sales and Pricing. **Question:** How long is a cart retained and when must its displayed quote be refreshed?
- **Why it matters:** Prices, options, stock, branch availability, promotions, and seasonal capacity can change before checkout.
- **Options:** No price lock; short quote-validity period; selected options only are persisted while price is always recalculated.
- **Recommendation:** Persist customer choices but treat price/availability as provisional and always recalculate at checkout.
- **Impacted phases:** 19, 21. **Blocks DB design:** No for cart fundamentals; yes if quotes are promised/locked.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-SALES-003 — Order lifecycle, edits, and cancellation stages
- **Domain:** Sales and Fulfillment. **Question:** Which order transitions are allowed, who may apply them, and can an order be edited after confirmation?
- **Why it matters:** Controls production, inventory, customer communication, refunds, and audit behavior.
- **Options:** Stage-based transitions; separate customer/staff actions; no edits after confirmation except cancel/reorder.
- **Recommendation:** Define an explicit transition table and retain status history before implementing any enum.
- **Impacted phases:** 21, 22, 23, 24, 27. **Blocks DB design:** Yes — order history, amendment, and cancellation representation.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-001 — Reservation timing
- **Domain:** Inventory and Sales. **Question:** At what point is stock reserved: cart, checkout start, payment authorization, order confirmation, or production scheduling?
- **Why it matters:** Changes overselling risk, customer hold behavior, and when branch availability falls.
- **Options:** No pre-confirmation reservation; short checkout reservation; reserve at order confirmation; hybrid by fulfillment type.
- **Recommendation:** Reserve atomically at a clearly defined confirmation boundary and avoid holding stock for abandoned carts.
- **Impacted phases:** 4, 13, 19, 21, 22, 23, 24. **Blocks DB design:** Yes — reservation ownership and lifecycle.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-002 — Reservation expiry and release
- **Domain:** Inventory and Sales. **Question:** How long do reservations last, and which failures/cancellations release them?
- **Why it matters:** Prevents stranded or prematurely reused inventory.
- **Options:** Configured TTL; event-based release; separate policies for cash/online/custom orders.
- **Recommendation:** Define explicit release causes and timeouts per payment/production path; do not hardcode one universal timeout.
- **Impacted phases:** 4, 13, 19, 21, 22, 24. **Blocks DB design:** Yes — reservation expiry/release evidence.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-003 — Overselling and negative inventory exceptions
- **Domain:** Inventory. **Question:** What concurrency strategy and exception authority apply when two orders compete for the final stock?
- **Why it matters:** Prevents oversell and determines locking/transaction invariants and operational escalation.
- **Options:** Strict no-negative with row-level locking; optimistic concurrency/retry; approved backorder path.
- **Recommendation:** Strict no-negative by default with atomic reservation and a documented retry/availability response.
- **Impacted phases:** 4, 5, 13, 19, 21. **Blocks DB design:** Yes — stock invariant and concurrency model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-004 — Expiry, waste, and stock adjustment approvals
- **Domain:** Inventory and Finance. **Question:** Which materials require lot/expiry tracking and which write-offs require a second approver?
- **Why it matters:** Impacts batch schema, cost loss reporting, staff responsibilities, and audit evidence.
- **Options:** Expiry on all perishables; configurable per item; thresholds by value/quantity for approvals.
- **Recommendation:** Track expiry for defined perishables and require reasoned, audited adjustments; approve thresholds later.
- **Impacted phases:** 4, 13, 16, 27, 28. **Blocks DB design:** Yes — lots, expiry, adjustment reason/approval.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-005 — Inventory costing method
- **Domain:** Inventory and Finance. **Question:** Which valuation method is used for ingredients and finished goods?
- **Why it matters:** Affects cost of goods sold, margin reports, stock valuation, and historical profitability.
- **Options:** Weighted average; FIFO cost layers; another accountant-approved method.
- **Recommendation:** Choose with the accountant before financial reporting; do not infer FEFO physical rotation is the valuation method.
- **Impacted phases:** 4, 13, 14, 28. **Blocks DB design:** Yes — cost history and value ledger.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-INV-006 — Units and conversions
- **Domain:** Inventory and Production. **Question:** Which units, precision, density/recipe conversions, and rounding rules are permitted?
- **Why it matters:** Incorrect conversion changes recipe quantities, production yield, procurement, and costs.
- **Options:** Dimension-only conversions; item-specific conversion factors; controlled conversion catalog with approvals.
- **Recommendation:** Permit explicit, audited conversions only between compatible units; require item-specific factors for non-dimensional conversions.
- **Impacted phases:** 4, 12, 13, 14, 15. **Blocks DB design:** Yes — unit and conversion representation.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-PROD-001 — Ready-made versus made-to-order behavior
- **Domain:** Catalog, Inventory, Production. **Question:** Which products are held as finished stock and which require production after ordering?
- **Why it matters:** Drives availability, reservation, lead time, recipe consumption, and checkout promises.
- **Options:** Product-level mode; size/branch-level mode; hybrid with ready stock and made-to-order fallback.
- **Recommendation:** Configure production mode at product/branch/option granularity if real operations differ; confirm with production.
- **Impacted phases:** 4, 10, 13–16, 19, 21. **Blocks DB design:** Yes — stock/production order relation.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-PROD-002 — Recipe versioning and release
- **Domain:** Production and Analytics. **Question:** How are recipe changes approved, effective-dated, and applied to already accepted orders/batches?
- **Why it matters:** Historical production and cost must remain reproducible.
- **Options:** Immutable released versions; effective-dated versions; immediate replacement only for future work.
- **Recommendation:** Use immutable released versions and pin each production job to one version.
- **Impacted phases:** 4, 14, 15, 16, 28. **Blocks DB design:** Yes — version/effective-date/history model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-PROD-003 — Production scheduling
- **Domain:** Production and Fulfillment. **Question:** How are due dates, shifts, order priority, preparation stages, and rescheduling handled?
- **Why it matters:** Screens expose preparation time, but no scheduling policy or workflow is supplied.
- **Options:** Manual staff scheduling; capacity-slot scheduling; hybrid with manual override.
- **Recommendation:** Start with branch capacity slots plus audited manual override if required by operations.
- **Impacted phases:** 15, 16, 21, 23, 24. **Blocks DB design:** Yes — schedule/assignment data if digitized.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-PROD-004 — Production capacity
- **Domain:** Production and Fulfillment. **Question:** Is capacity measured by item, size, labor time, equipment, branch/day, or another unit?
- **Why it matters:** Checkout promise and custom quote acceptance depend on capacity.
- **Options:** Order-count cap; weighted workload; station/resource capacity; initially manual approval.
- **Recommendation:** Define a measurable capacity model with production leads before promising automated availability.
- **Impacted phases:** 14, 15, 21, 23, 24. **Blocks DB design:** Yes if capacity is reserved in software.
- **Status:** OPEN — OWNER DECISION REQUIRED.

## Finance, fulfillment, marketing, engagement, and privacy

### OQ-FIN-001 — Currency and accounting currency
- **Domain:** Finance. **Question:** Is EGP the sole transaction/accounting currency at launch and how are currency scale/rounding handled?
- **Why it matters:** Currency is part of every price/payment snapshot and reporting basis.
- **Options:** EGP-only initially; multi-currency; one transaction currency with separate accounting currency.
- **Recommendation:** Start EGP-only only after owner/accountant confirmation; store explicit currency code per commercial record.
- **Impacted phases:** 4, 10, 19, 21, 22, 28. **Blocks DB design:** Yes — monetary snapshots and payment records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-002 — Tax and invoice requirements
- **Domain:** Finance and Legal. **Question:** Which taxes, invoice fields, receipt numbering, and retention rules apply?
- **Why it matters:** Affects price display, totals, invoice records, and statutory reporting.
- **Options:** Tax-inclusive pricing; tax added at checkout; regulated invoice integration; combination.
- **Recommendation:** Obtain local accountant/legal requirements before finalizing checkout totals and invoice schema.
- **Impacted phases:** 4, 21, 22, 28. **Blocks DB design:** Yes — tax/charge and invoice snapshots.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-003 — Online payment provider
- **Domain:** Finance and Integrations. **Question:** Which provider(s), methods, settlement currency, webhook verification, and refund APIs are required?
- **Why it matters:** Determines provider references, callback model, idempotency keys, reconciliation, and deployment secrets.
- **Options:** One initial provider; provider abstraction with one adapter; multiple providers from launch.
- **Recommendation:** Select one provider first and keep a narrow provider interface; avoid premature multi-provider abstraction.
- **Impacted phases:** 4, 5, 21, 22, 30. **Blocks DB design:** Yes — payment attempt/reference/event facts.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-004 — Payment authorization and capture timing
- **Domain:** Finance and Orders. **Question:** Is online payment authorized or captured at checkout, preparation, dispatch, or another milestone?
- **Why it matters:** Determines stock holds, cancellations, refunds, and order acceptance behavior.
- **Options:** Capture at checkout; authorize then capture later; provider-specific flow.
- **Recommendation:** Use provider-supported authorization/capture only after operations and cancellation rules are agreed.
- **Impacted phases:** 21, 22, 23, 24. **Blocks DB design:** Yes — authorization/capture/void event model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-005 — Cash collection and reconciliation
- **Domain:** Finance and Branch Operations. **Question:** When is cash collected, by whom, and how are till/driver handoffs reconciled?
- **Why it matters:** Determines cash evidence, delivery flow, mismatch handling, and shift reconciliation.
- **Options:** Collect at pickup; collect on delivery; deposit/partial payment; combinations by order type.
- **Recommendation:** Define branch cash-handling and daily reconciliation controls with finance.
- **Impacted phases:** 21, 22, 23, 27, 28. **Blocks DB design:** Yes — cash collection and reconciliation records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-006 — Order cancellation policy
- **Domain:** Orders, Production, Finance. **Question:** Until what point can a customer cancel and what happens to custom work, stock, and payment?
- **Why it matters:** Couples order, production, reservation release, payment void/refund, and customer communication.
- **Options:** Time-based window; stage-based window; manual case-by-case review for custom orders.
- **Recommendation:** Use stage-based eligibility with stricter custom-order terms, reviewed before publication.
- **Impacted phases:** 21, 22, 24, 27. **Blocks DB design:** Yes — cancellation reason/events and refund linkage.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FIN-007 — Refund policy and approval
- **Domain:** Finance and Orders. **Question:** Which payment states, amounts, fees, and reasons are refundable and who approves them?
- **Why it matters:** Impacts payment ledger, role separation, reconciliation, and customer terms.
- **Options:** Full/partial policy by cancellation stage; provider-specific limits; manager-approved exceptions.
- **Recommendation:** Define full/partial refund rules with accountant and provider; separate request from approval for sensitive amounts.
- **Impacted phases:** 7, 21, 22, 27, 28. **Blocks DB design:** Yes — refund transactions and approval audit.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FUL-001 — Delivery/pickup scheduling
- **Domain:** Fulfillment. **Question:** Which time windows, lead times, cutoffs, branch holidays, and rescheduling rules apply?
- **Why it matters:** Checkout must promise a feasible date/time and production capacity.
- **Options:** Fixed slots; branch-configured slots; manual confirmation for custom/large orders.
- **Recommendation:** Start with branch-configured slots and explicit cutoff rules; keep custom orders manually confirmed.
- **Impacted phases:** 21, 23, 24. **Blocks DB design:** Yes — slot/capacity and order promise records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FUL-002 — Delivery fees and delivery zones
- **Domain:** Fulfillment and Finance. **Question:** How are zones defined, fees calculated, free-delivery thresholds handled, and fees snapshotted?
- **Why it matters:** Changes address validation, checkout price, branch eligibility, and refund calculation.
- **Options:** Zone-based flat fee; distance bands; provider quote; mixed rules.
- **Recommendation:** Use explicit branch-owned zones and snapshot the fee basis when ordering.
- **Impacted phases:** 4, 21, 23. **Blocks DB design:** Yes — zone and fee rule structure.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FUL-003 — Delivery capacity and tracking
- **Domain:** Fulfillment. **Question:** Is delivery performed by staff or an external provider, and what tracking milestones/customer updates are needed?
- **Why it matters:** Determines delivery assignments, location/privacy data, and integration scope.
- **Options:** Staff-only; third-party courier; hybrid by branch/zone.
- **Recommendation:** Confirm operational model before designing live tracking or external API integration.
- **Impacted phases:** 23, 26, 30. **Blocks DB design:** Yes for assignment/tracking records; provider details can be deferred.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-FUL-004 — Branch change after checkout
- **Domain:** Fulfillment, Sales, Inventory. **Question:** May an order change branch or fulfillment mode after confirmation?
- **Why it matters:** A change affects price, stock reservation, production, taxes/fees, and customer promise.
- **Options:** No change; controlled re-quote/re-reserve; staff-only exception.
- **Recommendation:** Treat a change as a new validated quote and atomic reassignment, with explicit customer acceptance.
- **Impacted phases:** 19, 21, 23. **Blocks DB design:** Yes if reassignment/history is supported.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-MKT-001 — Coupon stacking and priority
- **Domain:** Marketing and Pricing. **Question:** Can coupons combine with promotions, loyalty, or delivery offers, and in what order?
- **Why it matters:** Changes server pricing, margin, quote snapshots, and abuse limits.
- **Options:** No stacking; one best offer; named compatible groups; configurable combinations.
- **Recommendation:** Default to no stacking unless a campaign explicitly declares compatibility.
- **Impacted phases:** 19, 20, 21, 28. **Blocks DB design:** Yes — discount applications and compatibility rules.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-MKT-002 — Loyalty earning and redemption
- **Domain:** Marketing and Finance. **Question:** How are points earned, valued, redeemed, expired, reversed, and tied to eligible sales?
- **Why it matters:** Defines liability, customer benefit, refunds, and ledger entries.
- **Options:** Fixed amount per spend; product/campaign earn rules; reward catalogue; combinations.
- **Recommendation:** Approve earning/redemption formulas and expiry together; use a ledger, not mutable balance-only storage.
- **Impacted phases:** 25, 21, 22, 28. **Blocks DB design:** Yes — ledger and balance semantics.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-MKT-003 — Loyalty adjustment authority
- **Domain:** Marketing and Authorization. **Question:** Who may grant/remove points manually, what reason is required, and when is a second approval needed?
- **Why it matters:** Prevents unauthorized stored-value changes.
- **Options:** No manual adjustment; support request plus manager approval; threshold-based dual approval.
- **Recommendation:** Separate request and approval; require reason and immutable audit.
- **Impacted phases:** 7, 25, 27. **Blocks DB design:** Yes — adjustment/audit records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-MKT-004 — Coupon eligibility and usage limits
- **Domain:** Marketing. **Question:** What are per-customer/global limits, eligible branches/products, first-order rules, and reservation timing for a coupon?
- **Why it matters:** Controls campaign cost and concurrent use.
- **Options:** Per-campaign configuration; fixed global policies; both.
- **Recommendation:** Use explicit campaign configuration and atomic usage consumption at confirmation.
- **Impacted phases:** 20, 21, 28. **Blocks DB design:** Yes — eligibility and redemption records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-MKT-005 — Loyalty tiers, rewards, and expiry
- **Domain:** Marketing. **Question:** Are tiers required, how are they evaluated, and do points/rewards expire?
- **Why it matters:** Determines tier history, effective rules, expiry jobs, and communications.
- **Options:** No tiers initially; lifetime spend tiers; rolling-period tiers; points-only program.
- **Recommendation:** Defer tiers until earning/redemption economics and customer value are approved.
- **Impacted phases:** 25, 26, 28. **Blocks DB design:** Yes if launching tiers; otherwise later.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CUSTOM-001 — Custom quotation expiration
- **Domain:** Custom Creations. **Question:** How long is a quote valid and may price/material availability change before acceptance?
- **Why it matters:** Affects quote snapshots, customer promises, and capacity/stock holds.
- **Options:** Fixed configurable validity; date/availability-based expiry; manual extension.
- **Recommendation:** Snapshot terms/price and provide an explicit expiry with controlled extension.
- **Impacted phases:** 24, 21, 22. **Blocks DB design:** Yes — quote version/expiry/acceptance evidence.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CUSTOM-002 — Custom order deposits
- **Domain:** Custom Creations and Finance. **Question:** Are deposits required, how are they calculated, and when are they refundable?
- **Why it matters:** Affects order acceptance, provider/cash workflows, cancellation, and balance due.
- **Options:** No deposit; fixed/percentage deposit; deposit by custom-order risk/value.
- **Recommendation:** Decide with finance/operations before quoting or accepting custom work.
- **Impacted phases:** 21, 22, 24. **Blocks DB design:** Yes — deposit/payment relationship.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CUSTOM-003 — Custom order cancellation and revisions
- **Domain:** Custom Creations and Production. **Question:** Which brief/quote changes are allowed after acceptance and what work/cost is non-refundable?
- **Why it matters:** Prevents disputes and ambiguous production obligations.
- **Options:** No post-acceptance changes; re-quote on every change; limited free revision window.
- **Recommendation:** Version accepted quotes; changes require a new customer acceptance and price/production review.
- **Impacted phases:** 21, 22, 24. **Blocks DB design:** Yes — quote revisions and accepted-version link.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-CUSTOM-004 — Reference attachment retention
- **Domain:** Custom Creations and Privacy. **Question:** Which file types/sizes are allowed and how long are customer reference images retained?
- **Why it matters:** Upload security, storage cost, privacy, and deletion requirements depend on it.
- **Options:** Restricted image formats with order-lifetime retention; shorter deletion window; controlled external storage.
- **Recommendation:** Limit type/size, scan uploads, isolate storage, and set a documented retention period.
- **Impacted phases:** 24, 30. **Blocks DB design:** No for core schema; attachment metadata/provider choice may be deferred.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ENG-001 — Review eligibility
- **Domain:** Engagement. **Question:** May any customer review a product, or only customers with verified purchases? Are moderation and editing required?
- **Why it matters:** Affects review trust, abuse, order association, and moderation workflow.
- **Options:** Verified order only; all authenticated customers; moderated hybrid.
- **Recommendation:** Require a completed qualifying purchase and moderation/abuse controls.
- **Impacted phases:** 18, 27. **Blocks DB design:** Yes — review/order association and moderation history.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-ENG-002 — Notification channels and consent
- **Domain:** Engagement and Privacy. **Question:** Which channels (email, SMS, push, in-app) are used for transactional and marketing notifications, and what consent applies?
- **Why it matters:** Determines preferences, delivery logs, opt-out, provider cost, and legal compliance.
- **Options:** Email transactional only; channel preferences; separate transactional/marketing consent; combinations.
- **Recommendation:** Separate essential transactional messages from optional marketing and retain consent changes.
- **Impacted phases:** 8, 26, 27, 30. **Blocks DB design:** Yes — preferences and delivery/consent history.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-DATA-001 — Data retention and deletion
- **Domain:** Privacy, Analytics, and Audit. **Question:** How long are customer profiles, orders, payments, logs, attachments, and audit events retained, and which can be erased/anonymized?
- **Why it matters:** Legal obligations may conflict with customer deletion requests and financial/audit retention.
- **Options:** Domain-specific retention schedules; legal hold; anonymization after mandatory period.
- **Recommendation:** Obtain legal/accounting schedule and model anonymization/deletion without corrupting financial history.
- **Impacted phases:** 4, 8, 22, 26, 27, 28, 30. **Blocks DB design:** Yes — deletion/anonymization and relationship strategy.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-AUD-001 — Audit event immutability and retention
- **Domain:** Analytics, Security, and Compliance. **Question:** Which actions require append-only audit evidence, how long is it retained, and who may inspect it?
- **Why it matters:** Financial, access-control, stock, and customer-data changes must remain attributable without exposing secrets.
- **Options:** Application-level append-only records; protected external archive; tiered retention by event type.
- **Recommendation:** Keep business audit records separate from request logs, deny update/delete to ordinary actors, and define retention with legal/accounting review.
- **Impacted phases:** 4, 7, 13, 21, 22, 27, 28. **Blocks DB design:** Yes — audit event fields and retention/deletion model.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-AUD-002 — Audit review and sensitive-operation approvals
- **Domain:** Security and Administration. **Question:** Who reviews access grants, refunds, stock write-offs, and financial adjustments, and how often?
- **Why it matters:** Audit evidence is useful only if high-risk actions have an accountable review path.
- **Options:** Daily exception review; threshold-based review; periodic role/access certification.
- **Recommendation:** Define named owner(s), cadence, alert severity, and escalation before granting broad administrative permissions.
- **Impacted phases:** 7, 27, 29. **Blocks DB design:** No for core model; may shape audit indexes/retention and notification records.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-OPS-001 — Performance and availability targets
- **Domain:** Operations. **Question:** What traffic, response-time, uptime, and peak-season targets should be accepted?
- **Why it matters:** Controls infrastructure sizing, testing, caching, and operational promises.
- **Options:** Set targets after pilot load measurement; define business-hour objectives; define service-level objectives by journey.
- **Recommendation:** Measure a representative catalogue/order workload before setting numeric targets.
- **Impacted phases:** 29, 30. **Blocks DB design:** No; influences query and infrastructure choices.
- **Status:** OPEN — OWNER DECISION REQUIRED.

### OQ-OPS-002 — Backup and disaster recovery objectives
- **Domain:** Operations and Data. **Question:** What data loss window and restoration time are acceptable, and how often should restore drills run?
- **Why it matters:** Determines backup frequency, retention, architecture, and recovery cost.
- **Options:** Approve numeric RPO/RTO by business impact; staged targets by data class.
- **Recommendation:** Define RPO/RTO for orders, payments, inventory, and content separately with the owner/accountant.
- **Impacted phases:** 5, 29, 30. **Blocks DB design:** No, but affects persistence/deployment plan.
- **Status:** OPEN — OWNER DECISION REQUIRED.

## Decision sequencing

The most consequential database-design decisions are branch/pricing ownership, reservation and concurrency policy, ready-made versus made-to-order behavior, recipe versioning, unit conversion and costing, payment/currency/tax records, coupon/loyalty ledgers, custom quotes/deposits, RBAC assignments, and retention/deletion. Resolve these before finalizing the affected schemas. The remaining application can be designed in parallel only where it does not assume the unresolved policy.
