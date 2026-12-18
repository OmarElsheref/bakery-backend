# Payments and Fulfillment ERDs

All diagrams describe proposed logical relationships. Cross-domain targets are typed contracts/references pending owner approval, not permission to share repositories. Cash is included in the Finance boundary. Cardinality marked 0..N means optional-many; 1 means required.

## Methods and providers

```mermaid
erDiagram
  PAYMENT_METHOD ||--o{ BRANCH_PAYMENT_METHOD : enabled_by
  BRANCH ||--o{ BRANCH_PAYMENT_METHOD : configures
  PAYMENT_PROVIDER ||--o{ PAYMENT_PROVIDER_ACCOUNT : has
  BRANCH o|--o{ PAYMENT_PROVIDER_ACCOUNT : scopes
  PAYMENT_PROVIDER_ACCOUNT ||--o{ PAYMENT_ATTEMPT : handles
```

## Order, payment, attempts, transactions, allocation

```mermaid
erDiagram
  ORDER ||--o{ PAYMENT : payable_obligation
  PAYMENT ||--o{ PAYMENT_ATTEMPT : operation_attempt
  PAYMENT ||--o{ PAYMENT_TRANSACTION : verified_financial_fact
  PAYMENT_ATTEMPT o|--o{ PAYMENT_TRANSACTION : produces
  PAYMENT ||--o{ PAYMENT_STATUS_HISTORY : state_history
  PAYMENT_TRANSACTION ||--o{ PAYMENT_ALLOCATION : allocated
  ORDER_ITEM o|--o{ PAYMENT_ALLOCATION : optional_line_target
  PAYMENT_PROVIDER_ACCOUNT ||--o{ PAYMENT_WEBHOOK_EVENT : receives
  PAYMENT_ATTEMPT o|--o{ PAYMENT_WEBHOOK_EVENT : matched_to
  PAYMENT_TRANSACTION o|--o{ PAYMENT_WEBHOOK_EVENT : verifies
```

## Refunds, disputes, settlements and reconciliation

```mermaid
erDiagram
  PAYMENT ||--o{ REFUND : may_return
  PAYMENT_TRANSACTION ||--o{ REFUND : original_capture
  REFUND ||--o{ REFUND_ITEM : itemized_as
  REFUND ||--o{ REFUND_ATTEMPT : provider_attempt
  REFUND ||--o{ REFUND_STATUS_HISTORY : history
  PAYMENT_TRANSACTION ||--o{ PAYMENT_DISPUTE : disputed
  PAYMENT_PROVIDER_ACCOUNT ||--o{ PAYMENT_SETTLEMENT : batches
  PAYMENT_SETTLEMENT ||--o{ PAYMENT_SETTLEMENT_ITEM : contains
  PAYMENT_TRANSACTION o|--o{ PAYMENT_SETTLEMENT_ITEM : matched
  PAYMENT_PROVIDER_ACCOUNT ||--o{ PAYMENT_RECONCILIATION : reviewed
  PAYMENT_RECONCILIATION ||--o{ PAYMENT_RECONCILIATION_ITEM : compares
```

## Delivery zones, fee, slots and capacity

```mermaid
erDiagram
  BRANCH ||--o{ BRANCH_DELIVERY_ZONE : serves
  DELIVERY_ZONE ||--o{ BRANCH_DELIVERY_ZONE : mapped
  DELIVERY_ZONE ||--o{ DELIVERY_FEE_RULE : priced_by
  BRANCH ||--o{ FULFILLMENT_SLOT : offers
  FULFILLMENT_SLOT ||--o{ FULFILLMENT_SLOT_CAPACITY : limits
  FULFILLMENT_SLOT ||--o{ FULFILLMENT_SLOT_RESERVATION : held
```

## Orders, agents, fulfillment, attempts and proof

```mermaid
erDiagram
  ORDER ||--o{ FULFILLMENT : operational_handoff
  FULFILLMENT ||--o{ FULFILLMENT_ITEM : allocates
  ORDER_ITEM ||--o{ FULFILLMENT_ITEM : fulfills
  FULFILLMENT ||--o{ DELIVERY_ASSIGNMENT : assignment_history
  DELIVERY_AGENT ||--o{ DELIVERY_ASSIGNMENT : assigned
  FULFILLMENT ||--o{ FULFILLMENT_STATUS_HISTORY : status_history
  FULFILLMENT ||--o{ DELIVERY_ATTEMPT : attempt
  DELIVERY_ATTEMPT ||--o| PROOF_OF_DELIVERY : evidence
  FILE ||--o{ PROOF_OF_DELIVERY : stores
  FULFILLMENT ||--o{ PICKUP_VERIFICATION : challenge
```

## Cash custody and reconciliation

```mermaid
erDiagram
  BRANCH ||--o{ CASH_REGISTER : owns
  CASH_REGISTER ||--o{ CASH_SESSION : opens
  CASH_SESSION ||--o{ CASH_COLLECTION : receives
  PAYMENT ||--o{ CASH_COLLECTION : obligation
  CASH_COLLECTION ||--o{ CASH_MOVEMENT : custody_event
  CASH_HANDOVER ||--o{ CASH_HANDOVER_ITEM : itemizes
  CASH_COLLECTION ||--o{ CASH_HANDOVER_ITEM : handed_over
  CASH_SESSION ||--o{ CASH_RECONCILIATION : counted
  CASH_RECONCILIATION ||--o{ CASH_RECONCILIATION_ITEM : details
  CASH_RECONCILIATION ||--o{ CASH_DISCREPANCY : finds
```

## Cross-domain dependency map

```mermaid
flowchart LR
  Sales[Sales: Order, OrderItem, Quote] -->|typed obligation / accepted snapshot| Finance[Finance: Payment, Refund, Cash]
  Finance -->|verified collection / refund facts| Sales
  Sales -->|fulfillment request| Fulfillment[Fulfillment: slot, assignment, handoff]
  Fulfillment -->|promise / completion fact| Sales
  Fulfillment -->|StockReservation contract| Inventory[Inventory]
  Fulfillment -->|ProductionResourceAllocation contract| Production[Production]
  Fulfillment --> Organization[Organization: Branch, hours, employees]
  Fulfillment --> Identity[Identity: permissions]
  Finance --> Identity
  Finance --> Audit[Audit / Analytics: read and review]
  Fulfillment --> Audit
  Marketing[Marketing] -. pricing input through Sales quote .-> Sales
  Custom[Custom Creations] -. accepted quotation reference .-> Sales
  Notifications[Notifications] -. outbox consumer .-> Finance
```

Identity/Authorization, Customer, Organization/Branch, Catalog, Inventory, Production, Marketing, Custom Creations, Notifications, Audit and Analytics keep their existing ownership. No tenancy is added. These diagrams do not finalize cross-domain physical foreign keys.
