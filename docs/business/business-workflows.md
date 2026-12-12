# Proposed Business Workflows

These are conceptual **PROPOSED** workflows. They identify actors, preconditions, main/alternative/failure paths, outcomes, rules, and unanswered questions. They are not approved state machines. Labels such as “pending”, “accepted”, “released”, or “completed” are descriptive words in the diagrams, not proposed final enum values. The diagrams show business intent and omit UI layout and low-level database implementation.

## WF-001 — Customer registration and authentication

**Classification:** PROPOSED flow based on DESIGN_DERIVED registration and sign-in requirements. **Actors:** Customer, identity service, email/SMS delivery if later approved.

```mermaid
flowchart TD
  A[Customer enters registration details] --> B[Validate fields and policy acceptance]
  B --> C{Input valid}
  C -->|No| D[Return localized field errors]
  C -->|Yes| E[Create identity and secure password verifier]
  E --> F{Verification required}
  F -->|Yes| G[Send approved verification instruction]
  F -->|No| H[Allow sign in under approved policy]
  G --> I[Customer completes verification]
  I --> H
```

- **Preconditions:** Public registration is enabled; submitted contact fields and terms version can be validated.
- **Main flow:** Collect name/contact/password/confirmation and terms/privacy acceptance; validate; prevent duplicate identity conflicts; store a password verifier, not a raw password; issue the approved verification instruction if required; establish a session only after policy allows it.
- **Alternative flows:** Existing account may be directed to sign-in/recovery; contact verification may be skipped only if owner policy permits; customer may decline terms and stop registration.
- **Failures:** Invalid fields, duplicate contact, delivery outage, abuse/rate limit, expired verification instruction, or persistence conflict.
- **Postconditions:** Either an identity is created with consent evidence and the correct verification state, or no partial account/session remains.
- **Related rules:** BR-AUD-001; NFR-SEC-002; FR-ID-001, FR-ID-006/007.
- **Open decisions:** OQ-ID-001, OQ-ID-002, OQ-ID-005, OQ-ID-006, OQ-ID-007.

## WF-002 — Password recovery

**Classification:** PROPOSED flow based on DESIGN_DERIVED recovery screens. **Actors:** Customer, identity service, email provider.

```mermaid
flowchart TD
  A[Customer submits recovery email] --> B[Apply abuse controls]
  B --> C{Eligible account and policy}
  C -->|Yes| D[Create single-use recovery proof]
  C -->|No| E[Return same public acknowledgement]
  D --> F[Send reset instruction]
  E --> G[Show check inbox guidance]
  F --> G
  G --> H[Customer submits new credential]
  H --> I[Validate proof and credential]
  I --> J[Revoke affected sessions under policy]
```

- **Preconditions:** Customer can reach the recovery flow; recovery channel and token policy have been approved.
- **Main flow:** Accept an email; return a response that does not reveal account existence; issue a bounded, single-use proof for an eligible account; send instructions; validate proof and new password; invalidate/revoke sessions according to policy; record a safe audit event.
- **Alternative flows:** Resend is allowed after a configured cooldown; a customer may return to sign-in; an unknown email receives the same acknowledgement.
- **Failures:** Mail delivery outage, abuse limit, expired/used/revoked proof, invalid new credential, or concurrent reset conflict.
- **Postconditions:** Credential changes at most once; old proof cannot be replayed; public response does not enumerate accounts.
- **Related rules:** NFR-SEC-002, NFR-IDEMP-001; FR-ID-003/007.
- **Open decisions:** OQ-ID-003, OQ-ID-004, OQ-ID-007, OQ-ENG-002.

## WF-003 — Guest browsing and authentication prompts

**Classification:** Guest browse boundary is APPROVED; prompt details are DESIGN_DERIVED and flow behavior is PROPOSED. **Actors:** Guest/customer, customer application, identity service.

```mermaid
flowchart TD
  A[Visitor opens public content] --> B[Read published home or product data]
  B --> C[Visitor selects protected action]
  C --> D{Authenticated}
  D -->|No| E[Show authentication prompt]
  D -->|Yes| F[Authorize ownership and action]
  E --> G{Sign in or continue browsing}
  G -->|Sign in| H[Authenticate and recheck requested action]
  G -->|Continue| B
```

- **Preconditions:** Public content is published; the requested feature is classified as public or protected.
- **Main flow:** Guest reads only public catalog/content; when cart, checkout, orders, favorites, or loyalty is requested, prompt for authentication; after sign-in, reauthorize the original action and its resource scope.
- **Alternative flows:** Guest dismisses the prompt and returns to browsing; no original action is resumed unless the frontend explicitly preserves it and the server revalidates it.
- **Failures:** Unpublished content, unavailable branch/product, invalid session, or unauthorized ownership.
- **Postconditions:** No persisted guest role or protected guest data is created; public browse is separate from protected actions.
- **Related rules:** BR-CUS-001; DEC-004/005; FR-ID-004/005, FR-CAT-001.
- **Open decisions:** OQ-ORG-001, OQ-ID-004.

## WF-004 — Product customization and pricing

**Classification:** DESIGN_DERIVED selections and dynamic display; server-side quote flow is PROPOSED. **Actors:** Customer, catalog/pricing service.

```mermaid
flowchart TD
  A[Customer opens product] --> B[Load active options and branch context]
  B --> C[Customer selects values and quantity]
  C --> D[Server validates membership and cardinality]
  D --> E{Selection valid and available}
  E -->|No| F[Return localized correction or availability result]
  E -->|Yes| G[Calculate authoritative price quote]
  G --> H[Return selected option summary and quote]
```

- **Preconditions:** Product is public; active option configuration and price source are available; branch selection policy is known or clearly marked absent.
- **Main flow:** Load option groups; customer chooses valid size/filling/add-ons/inscription/notes/quantity; server checks product ownership, compatibility, requiredness, quantity and availability; server calculates exact price and returns a quote with the selected values.
- **Alternative flows:** Optional group left empty; option removed or price changed during selection; unavailable choice is refreshed before adding to cart.
- **Failures:** Invalid option association, exceeded cardinality, stale product configuration, unavailable stock/capacity, or quote calculation error.
- **Postconditions:** A quote is traceable to a product/options/configuration revision; no client-supplied total becomes authoritative.
- **Related rules:** BR-PRC-001..009; FR-CAT-003..009.
- **Open decisions:** OQ-CAT-001..003, OQ-ORG-002, OQ-SALES-001/002.

## WF-005 — Shopping cart and checkout

**Classification:** Authentication gate is APPROVED; checkout mechanics are PROPOSED. **Actors:** Customer, cart/order service, inventory, pricing, fulfillment, payment.

```mermaid
flowchart TD
  A[Authenticated customer reviews cart] --> B[Revalidate product choices and quantity]
  B --> C[Select branch and fulfillment details]
  C --> D[Recalculate price discounts and fees]
  D --> E[Validate stock capacity and policy]
  E --> F{Can confirm}
  F -->|No| G[Return itemized correction and keep cart reviewable]
  F -->|Yes| H[Create order with immutable commercial snapshot]
  H --> I[Create payment step and reservation under policy]
```

- **Preconditions:** Customer is authenticated; cart is accessible to its owner; branch, fulfillment, pricing, and stock policies are available.
- **Main flow:** Review cart; revalidate every item/options; choose branch/delivery or pickup; recalculate all totals, discounts, taxes/fees when approved; validate capacity and inventory; create an order and historical price/options snapshot; create the applicable reservation/payment step atomically or with a documented recovery path.
- **Alternative flows:** A line changes or becomes unavailable; customer edits cart; coupon fails and customer retries without it; cash and online payment diverge into WF-006/WF-007.
- **Failures:** Price conflict, stock race, invalid option, expired cart, payment initialization error, database conflict, or repeated idempotency key with a different payload.
- **Postconditions:** At most one logical order is created for an idempotent submission; order/payment remain separately traceable.
- **Related rules:** BR-PRC-001..006, BR-INV-005/006, BR-SALES-001..005; NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001.
- **Open decisions:** OQ-ORG-001/002, OQ-INV-002/003, OQ-SALES-001..003, OQ-FUL-001..004, OQ-FIN-001..003, OQ-MKT-001.

## WF-006 — Cash payment order

**Classification:** Cash support is APPROVED; collection and reconciliation procedure is PROPOSED. **Actors:** Customer, Order Manager, cashier/branch staff, Accountant.

```mermaid
flowchart TD
  A[Order selects cash method] --> B[Record cash due and collection context]
  B --> C[Order is prepared or handed off under policy]
  C --> D[Authorized staff records collected amount]
  D --> E{Amount and order match}
  E -->|No| F[Open reconciliation exception]
  E -->|Yes| G[Record payment event and audit]
```

- **Preconditions:** Order is valid; cash payment is available for the chosen fulfillment; authorized collection actor is assigned.
- **Main flow:** Record cash as the selected method; show amount due; collect cash at the approved milestone; record collector, amount, branch, and time; reconcile against the order and retain the event.
- **Alternative flows:** Partial collection, change due, or collect-on-delivery behavior if the owner approves them.
- **Failures:** Amount mismatch, duplicate collection record, unassigned branch, order cancellation, or offline reconciliation delay.
- **Postconditions:** Payment evidence is auditable; order transition is performed independently under order policy.
- **Related rules:** BR-SALES-003, BR-FIN-001/005/007, BR-AUD-001; FR-FIN-001/002/004.
- **Open decisions:** OQ-FIN-003, OQ-FIN-004, OQ-FIN-005, OQ-FIN-007, OQ-FUL-001.

## WF-007 — Online payment order

**Classification:** Online support is APPROVED; provider and lifecycle are PROPOSED/TBD. **Actors:** Customer, API, payment provider, finance operations.

```mermaid
flowchart TD
  A[Create payment attempt] --> B[Send customer to provider flow]
  B --> C[Provider processes payment]
  C --> D[Receive provider callback or query result]
  D --> E[Verify signature and provider state server side]
  E --> F{Verified and not previously applied}
  F -->|No| G[Reject or safely ignore duplicate event]
  F -->|Yes| H[Record transaction and apply approved order effect]
```

- **Preconditions:** Provider is selected; transaction/callback verification keys are configured securely; checkout price is authoritative.
- **Main flow:** Create an idempotent provider attempt; redirect/launch provider; verify callback authenticity and transaction status server-to-server; deduplicate; record transaction and apply only the approved payment/order transition.
- **Alternative flows:** Customer abandons, provider times out, provider reports pending, or callback arrives before redirect return.
- **Failures:** Invalid signature, amount/currency mismatch, duplicate event, provider outage, callback replay, or persistence failure after provider success.
- **Postconditions:** Payment state has verified evidence and is independent of order fulfillment; no raw card data is stored.
- **Related rules:** BR-FIN-002..004, BR-SALES-003/005; NFR-IDEMP-001, NFR-TX-001.
- **Open decisions:** OQ-FIN-001..003, OQ-FIN-006/007.

## WF-008 — Supplier purchasing

**Classification:** PROPOSED. **Actors:** Purchasing Manager, approver, supplier, Inventory Manager.

```mermaid
flowchart TD
  A[Purchasing Manager drafts purchase request] --> B[Validate supplier items and branch need]
  B --> C{Approval required and granted}
  C -->|No| D[Revise or reject request]
  C -->|Yes| E[Issue purchase order to supplier]
  E --> F[Track expected quantities and pricing]
  F --> G[Await goods receipt workflow]
```

- **Preconditions:** Supplier/item catalog and purchasing scope exist; authorized requester is assigned.
- **Main flow:** Draft order quantities and expected prices; validate supplier, units, destination and budget policy; obtain required approval; issue the purchase order; retain supplier pricing and history; reconcile receipt through WF-009.
- **Alternative flows:** Supplier substitutes/backorders items, order is revised, partially fulfilled, or cancelled before receipt.
- **Failures:** Unauthorized approval, invalid unit, supplier rejection, duplicate submission, price variance, or unapproved budget.
- **Postconditions:** Commitment history exists; inventory increases only through accepted receipt, not simply when an order is drafted.
- **Related rules:** BR-INV-008, BR-AUD-001; FR-PROC-001/002/004.
- **Open decisions:** OQ-ORG-003, OQ-INV-005/006, OQ-PROC-001.

## WF-009 — Goods receipt and inventory update

**Classification:** PROPOSED. **Actors:** Receiving staff, Inventory Manager, Purchasing Manager, supplier.

```mermaid
flowchart TD
  A[Receive delivery at branch location] --> B[Match to purchase order]
  B --> C[Inspect quantity condition lot and expiry]
  C --> D{Accepted quantity}
  D -->|None| E[Record rejection or discrepancy]
  D -->|Some| F[Commit receipt and stock movement]
  F --> G[Update location balance and purchasing history]
```

- **Preconditions:** A valid purchase commitment or approved direct-receipt exception exists; receiving location and unit rules are known.
- **Main flow:** Match delivery; count/inspect; capture accepted, rejected, damaged, lot, expiry, supplier, unit and cost basis; commit goods receipt and corresponding stock movement consistently; update purchase outstanding quantities.
- **Alternative flows:** Partial delivery, over-delivery, substitute item, damaged goods, or no purchase-order reference under an explicit exception policy.
- **Failures:** Unit conversion error, duplicate receipt, location scope violation, lot/expiry validation error, or partial transaction failure.
- **Postconditions:** Only accepted quantity becomes available stock; every discrepancy remains traceable.
- **Related rules:** BR-INV-002/004/008/009/010; NFR-TX-001, NFR-CONC-001.
- **Open decisions:** OQ-INV-004..006, OQ-PROC-002.

## WF-010 — Recipe creation and versioning

**Classification:** PROPOSED. **Actors:** Production Manager, recipe author, optional approver, Inventory Manager.

```mermaid
flowchart TD
  A[Draft recipe for product and yield] --> B[Add ingredient quantities and units]
  B --> C[Validate ingredients conversions and expected output]
  C --> D{Review approved}
  D -->|No| E[Return for correction]
  D -->|Yes| F[Make a version available for future production]
  F --> G[Keep prior version for historical batches]
```

- **Preconditions:** Product, ingredient catalog, unit definitions, and author permissions exist.
- **Main flow:** Draft ingredient list, quantities, units, yield, and product/size context; validate compatible conversions and availability; review/release under approved governance; retain immutable version identity.
- **Alternative flows:** Recipe is superseded, rejected, or corrected before use; ingredient substitution requires an explicitly authorized revision.
- **Failures:** Missing ingredient, incompatible unit, invalid yield, unauthorized release, or edit to a version already used historically.
- **Postconditions:** New production may reference the selected version; prior production remains interpretable.
- **Related rules:** BR-PROD-001/003/004/006, BR-INV-009; FR-PROD-001/005.
- **Open decisions:** OQ-PROD-002, OQ-INV-006, OQ-PROD-003.

## WF-011 — Production and ingredient consumption

**Classification:** PROPOSED. **Actors:** Production Manager, Kitchen Staff, Inventory Manager.

```mermaid
flowchart TD
  A[Plan production batch] --> B[Select released recipe version]
  B --> C[Check and reserve eligible ingredients]
  C --> D[Record actual consumption]
  D --> E[Record output yield and waste]
  E --> F[Commit movements and production cost facts]
  F --> G[Update finished availability]
```

- **Preconditions:** Production order/context and recipe version exist; ingredient location, units, and stock are valid.
- **Main flow:** Plan quantity/yield; check stock; allocate eligible batches (recommended FEFO); record actual input; record output and waste; commit consumption and finished output consistently; calculate estimated/actual cost basis.
- **Alternative flows:** Partial batch, approved substitution, short ingredient, yield variance, or rework.
- **Failures:** Stock race, expired/ineligible lot, unit conversion failure, duplicate production post, or transaction failure.
- **Postconditions:** Input/output/waste are auditable; available balances reflect one committed production result.
- **Related rules:** BR-INV-001..006/009/010, BR-PROD-001..006; NFR-CONC-001, NFR-TX-001.
- **Open decisions:** OQ-INV-002/003/005/006, OQ-PROD-001..004.

## WF-012 — Made-to-order production

**Classification:** PROPOSED. **Actors:** Customer, Order Manager, Production Manager, Kitchen Staff, Inventory Manager.

```mermaid
flowchart TD
  A[Order contains made to order item] --> B[Validate promise date and branch capacity]
  B --> C{Capacity and ingredients available}
  C -->|No| D[Offer approved alternative or reject line]
  C -->|Yes| E[Schedule production against order]
  E --> F[Consume ingredients and record output]
  F --> G[Mark item available for fulfillment]
```

- **Preconditions:** Item is configured as made-to-order; branch, lead time, capacity, recipe, reservation, and order promises are defined.
- **Main flow:** Checkout validates production lead time and capacity; attach production work to the order; allocate ingredients at the approved point; perform WF-011; make output available for fulfillment.
- **Alternative flows:** Offer another date/branch/product configuration; partially accept an order only if policy permits.
- **Failures:** Capacity changed, ingredient shortfall, recipe version withdrawn, customer cancellation, or missed production slot.
- **Postconditions:** Promised fulfillment is linked to production output and actual costs; no phantom finished stock is shown.
- **Related rules:** BR-PROD-005, BR-INV-005/006, BR-SALES-002; FR-PROD-004, FR-FUL-002.
- **Open decisions:** OQ-PROD-001/003/004, OQ-INV-002, OQ-FUL-002/003.

## WF-013 — Stock transfer between branches

**Classification:** PROPOSED. **Actors:** Source Inventory Manager, carrier/driver if applicable, destination Inventory Manager.

```mermaid
flowchart TD
  A[Create transfer request] --> B[Validate source stock and destination scope]
  B --> C[Approve and dispatch source quantity]
  C --> D[Track quantity in transit]
  D --> E[Destination counts and receives]
  E --> F[Reconcile difference and destination balance]
```

- **Preconditions:** Source/destination branches and locations exist; actors are authorized for their respective scopes.
- **Main flow:** Request item/quantity; validate stock and approvals; dispatch with a source movement; mark in-transit quantity; destination counts and confirms receipt; reconcile variance and post destination movement.
- **Alternative flows:** Partial receipt, damaged/lost goods, rejected transfer, or cancellation before dispatch.
- **Failures:** Unauthorized cross-branch action, double receipt, source stock race, unit mismatch, or unresolved custody gap.
- **Postconditions:** Stock is never available simultaneously at both branches; source, transit, destination, and discrepancy facts are traceable.
- **Related rules:** BR-INV-001/002/006/007, BR-ORG-003, BR-AUD-001; FR-INV-002/003/006.
- **Open decisions:** OQ-ORG-003, OQ-INV-003/004/006.

## WF-014 — Expired inventory and waste

**Classification:** PROPOSED. **Actors:** Inventory Manager, Kitchen Staff, approver where required.

```mermaid
flowchart TD
  A[Identify expired or spoiled batch] --> B[Quarantine from available stock]
  B --> C[Record reason quantity and evidence]
  C --> D{Approval required}
  D -->|Yes| E[Review and approve disposal]
  D -->|No| F[Dispose under policy]
  E --> F
  F --> G[Post waste movement and audit]
```

- **Preconditions:** Lot/expiry or spoilage issue is identified; staff can access the relevant stock location.
- **Main flow:** Prevent the affected quantity being allocated; record lot, quantity, reason, time, actor, and evidence if required; obtain approval where applicable; dispose; post waste movement and cost/reporting facts.
- **Alternative flows:** Near-expiry markdown/usage may be allowed by a separately approved quality policy; good portion of a batch may remain usable if traceably separated.
- **Failures:** Wrong lot, duplicate disposal, missing reason, unauthorized write-off, or quantity reconciliation mismatch.
- **Postconditions:** Unusable goods cannot be sold/consumed; stock and financial/operational records explain the loss.
- **Related rules:** BR-INV-004/010/012, BR-AUD-001; FR-INV-003/004.
- **Open decisions:** OQ-INV-004/005, OQ-AUD-001.

## WF-015 — Order preparation and fulfillment readiness

**Classification:** PROPOSED. **Actors:** Order Manager, Production Manager/Kitchen Staff, Inventory Manager.

```mermaid
flowchart TD
  A[Review confirmed order] --> B[Validate payment and fulfillment policy]
  B --> C[Allocate ready stock or production work]
  C --> D[Prepare configured items]
  D --> E[Quality and order-line check]
  E --> F{All items ready}
  F -->|No| G[Record delay or exception and notify owner]
  F -->|Yes| H[Stage for delivery or pickup]
```

- **Preconditions:** Confirmed order exists; branch and fulfillment context are known; payment/order requirements for preparation are approved.
- **Main flow:** Review lines/customizations; allocate ready stock or production; prepare and check each item against the historical order snapshot; stage complete order for delivery/pickup.
- **Alternative flows:** Split preparation, approved substitution, delay, partial ready state, or customer contact.
- **Failures:** Missing stock, customization mismatch, quality failure, capacity issue, or payment-policy violation.
- **Postconditions:** Prepared items are linked to order lines; fulfillment cannot begin with unverified order contents.
- **Related rules:** BR-SALES-002..004, BR-PROD-005, BR-INV-005; FR-SALES-004/005, FR-FUL-001/002.
- **Open decisions:** OQ-FUL-001..004, OQ-PROD-001/003, OQ-SALES-003.

## WF-016 — Delivery and pickup

**Classification:** PROPOSED. **Actors:** Customer, Order Manager, Delivery Agent, branch staff.

```mermaid
flowchart TD
  A[Customer selects delivery or pickup] --> B[Validate branch address slot and capacity]
  B --> C{Fulfillment available}
  C -->|No| D[Offer valid alternatives]
  C -->|Yes| E[Prepare and stage order]
  E --> F{Delivery or pickup}
  F -->|Delivery| G[Assign delivery job and record handoff]
  F -->|Pickup| H[Verify customer and record collection]
  G --> I[Record fulfillment result]
  H --> I
```

- **Preconditions:** Order is prepared; selected mode, address/branch, time slot, and delivery/pickup rules are valid.
- **Main flow:** Validate zone and promised slot; confirm fee if approved; assign only necessary details to the delivery agent or pickup desk; record handoff/collection and customer outcome.
- **Alternative flows:** Customer reschedules, delivery attempt fails, pickup is late, or customer uses an approved delegate.
- **Failures:** Address outside zone, capacity full, lost assignment, identity/handoff mismatch, or delivery exception.
- **Postconditions:** Fulfillment event is recorded without conflating it with payment settlement; access to customer details is limited.
- **Related rules:** BR-ORG-003, BR-SALES-003, BR-AUD-001; FR-FUL-001..003.
- **Open decisions:** OQ-FUL-001..004, OQ-ORG-001/003, OQ-FIN-003.

## WF-017 — Order cancellation and refund

**Classification:** PROPOSED. **Actors:** Customer, Customer Support/Order Manager, Finance approver, inventory/production staff.

```mermaid
flowchart TD
  A[Receive cancellation request] --> B[Check order stage and policy]
  B --> C{Cancellation allowed}
  C -->|No| D[Explain denial or escalate]
  C -->|Yes| E[Stop or reconcile production and fulfillment]
  E --> F[Release eligible reservations]
  F --> G{Payment collected}
  G -->|No| H[Record cancellation outcome]
  G -->|Yes| I[Request authorized void or refund]
  I --> H
```

- **Preconditions:** Order and payment records are available; cancellation/refund policy and authority exist.
- **Main flow:** Authenticate/verify requester; evaluate order stage, custom work, payment, and policy; stop eligible work; release only unused reservations; request void/refund against original transaction; record decision and communicate outcome.
- **Alternative flows:** Partial cancellation/refund, custom deposit retained, cash refund pending, or order cannot be cancelled but support may escalate.
- **Failures:** Duplicate request, refund amount mismatch, provider refusal, already dispatched goods, production already consumed, or unauthorized approval.
- **Postconditions:** Order and payment have separate explainable outcomes; inventory and refund ledger reconcile; all decisions are audited.
- **Related rules:** BR-SALES-003/005, BR-FIN-005/006, BR-INV-005, BR-AUD-001; NFR-IDEMP-001.
- **Open decisions:** OQ-SALES-003, OQ-FIN-006/007, OQ-CUSTOM-002/003, OQ-INV-002.

## WF-018 — Coupon validation

**Classification:** Promotion display is DESIGN_DERIVED; enforcement flow is PROPOSED. **Actors:** Customer, marketing configuration, pricing service.

```mermaid
flowchart TD
  A[Customer enters coupon] --> B[Load authoritative coupon rules]
  B --> C[Validate dates eligibility products branch and usage]
  C --> D{Eligible and combinable}
  D -->|No| E[Return safe localized reason]
  D -->|Yes| F[Calculate discount on server]
  F --> G[Recheck and consume use atomically at confirmation]
```

- **Preconditions:** Coupon definition is active; customer/cart/branch context and eligible products are known.
- **Main flow:** Validate date, audience, item/branch conditions, minimum spend, usage limits, and stacking; calculate the discount server-side; recheck limited use at order confirmation.
- **Alternative flows:** Coupon valid only on a subset, is removed by customer, or expires between quote and checkout.
- **Failures:** Invalid/expired/overused coupon, concurrent last-use race, incompatible combination, or stale price quote.
- **Postconditions:** Only eligible orders receive a discount and use count is not exceeded under concurrency.
- **Related rules:** BR-MKT-001/002, BR-PRC-001/004; FR-MKT-001/002.
- **Open decisions:** OQ-MKT-001, OQ-MKT-004, OQ-CAT-001, OQ-FIN-002.

## WF-019 — Loyalty points and rewards

**Classification:** Authentication gate is APPROVED; earn/redeem policy is PROPOSED. **Actors:** Customer, order/payment service, loyalty service, authorized support/finance staff.

```mermaid
flowchart TD
  A[Eligible business event occurs] --> B[Evaluate approved loyalty rule]
  B --> C[Append earn or redemption ledger event]
  C --> D[Update derived customer balance]
  D --> E{Adjustment requested}
  E -->|No| F[Show customer allowed balance and rewards]
  E -->|Yes| G[Authorize reason and audit adjustment]
```

- **Preconditions:** Customer is authenticated; loyalty earning/redemption and reversal policy is approved.
- **Main flow:** Detect eligible verified purchase event; calculate points under the versioned rule; append ledger entry; expose own balance/rewards; on redemption, reserve/consume points atomically with the order.
- **Alternative flows:** Cancelled/refunded order reverses eligible earn; insufficient/expired points are rejected; authorized staff can request an adjustment.
- **Failures:** Duplicate earning event, concurrent double redemption, invalid adjustment, or reconciliation mismatch.
- **Postconditions:** Balance is explainable from ledger entries; no unauthorized direct balance editing occurs.
- **Related rules:** BR-MKT-003/004, BR-SALES-005, BR-AUD-001; FR-MKT-003..005.
- **Open decisions:** OQ-MKT-002/003/005.

## WF-020 — Custom cake quotation

**Classification:** Quote request entry point is DESIGN_DERIVED; quote lifecycle is PROPOSED. **Actors:** Customer, Customer Support/Marketing Manager, Production Manager, Finance if deposit applies.

```mermaid
flowchart TD
  A[Customer submits creation brief] --> B[Validate required details and attachments]
  B --> C[Staff reviews feasibility and capacity]
  C --> D[Prepare priced quotation and terms]
  D --> E[Customer accepts rejects or requests revision]
  E --> F{Accepted before expiry}
  F -->|Yes| G[Create approved custom order and production handoff]
  F -->|No| H[Close or revise under policy]
```

- **Preconditions:** Request form, allowed attachments, branch/capacity context, and quote authority are defined.
- **Main flow:** Capture customer needs/reference material/date/servings; staff assess ingredients, feasibility, and capacity; produce quote with inclusions, exclusions, validity, and deposit if approved; customer accepts; create linked custom order.
- **Alternative flows:** Request clarification, revise quote, decline, expire, or route an infeasible request to another branch/date.
- **Failures:** Unsafe/oversized attachment, missing brief data, unavailable ingredients/capacity, price approval failure, or acceptance after expiry.
- **Postconditions:** Accepted quote is immutable and traceable to production and payment/deposit policy; declined/expired quote does not reserve stock indefinitely.
- **Related rules:** BR-CUSTOM-001, BR-PROD-005, BR-AUD-001; FR-CUSTOM-001..004.
- **Open decisions:** OQ-CUSTOM-001..004, OQ-PROD-003/004, OQ-FUL-002.

## WF-021 — Administrative authorization and audit

**Classification:** PROPOSED. **Actors:** Employee, Super Admin/Admin, authorization service, audit service.

```mermaid
flowchart TD
  A[Employee requests administrative action] --> B[Authenticate identity]
  B --> C[Resolve role permissions and branch scope]
  C --> D{Permission ownership and scope pass}
  D -->|No| E[Deny and record safe security event]
  D -->|Yes| F[Validate business invariant and execute action]
  F --> G[Append audit event and response]
```

- **Preconditions:** Identity, role/permission assignments, branch scopes, and audit policy are approved and available.
- **Main flow:** Authenticate; resolve permission grants; validate branch and resource scope; check ownership/invariant; execute action; append actor/action/target/time/reason and relevant safe changes to audit history.
- **Alternative flows:** Request step-up/second approval for a sensitive action; an employee may have a permission but lack resource scope; a role change may invalidate an active session.
- **Failures:** Missing/expired identity, default-deny result, cross-branch access attempt, self-escalation, audit persistence failure, or policy conflict.
- **Postconditions:** Unauthorized operations have no side effect; authorized sensitive changes are attributable and reviewable.
- **Related rules:** BR-ORG-003/004, BR-AUD-001; NFR-SEC-001/003, NFR-LOG-002; FR-AN-002.
- **Open decisions:** OQ-ORG-003/004, OQ-AUD-001/002, OQ-ID-004.

## Cross-workflow constraints

- Do not introduce final order/payment/production status enums until owners approve transitions and exception paths.
- Cross-domain writes need an owning use case and a documented consistency/recovery strategy; do not add microservices, queues, or distributed transactions without a demonstrated requirement.
- Every flow involving money, stock, identity, permissions, or customer data needs ownership/scope checks, safe structured logs, request correlation, and audit behavior appropriate to the action.
