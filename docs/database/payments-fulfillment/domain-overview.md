# Payments, Fulfillment, and Cash Domain Overview

> **Status: PROPOSED.** This design preserves source requirement classifications and does not approve unresolved policy.

| Domain | Owns | Reuses; does not duplicate |
|---|---|---|
| Sales/Orders | Accepted commercial amount/currency, quote, order/revision/cancellation/return terms | Phase 4.8 Order, OrderItem, OrderAddress, OrderCancellation, OrderReturn, OrderFinancialSummary view |
| Finance/Payments | Payment obligations, attempts, verified transactions, allocations, refunds, disputes, settlements, payment reconciliation | IdempotencyKey and transactional outbox convention from Phase 4.8; no Sales order/payment duplicate ledger |
| Fulfillment | Delivery/pickup zone, fee quote reference, slot/capacity reservation, fulfillment, assignment, attempts and proof | Phase 4.3 Branch/BranchWorkingHour/BranchSpecialHour, Phase 4.8 OrderAddress/OrderItem |
| Cash Management | Custody movements, register sessions, customer collection records, agent handover and count reconciliation | Finance payment transaction for customer payment; handover is custody transfer, not a second payment |
| Inventory | Stock balances/reservations/movements and return disposition | Phase 4.6 StockReservation/StockMovement and Phase 4.8 OrderInventoryAllocation link |
| Production | Recipe execution, batches and manufacturing resource allocation | Phase 4.7 ProductionResourceAllocation, ProductionScheduleSlot and OrderProductionRequirement |
| Identity/Organization | User, RBAC, CustomerProfile, EmployeeProfile, EmployeeBranchAssignment, Branch | No duplicate authentication identity, customer profile, or branch table |
| Notifications/Audit/Analytics | Delivery channels, reviewable security evidence, read models | Event contracts and source records; no operational writes |

## Proposed domain links

```mermaid
flowchart LR
  Sales[Sales Order and commercial facts] --> Finance[Payments and financial transactions]
  Finance --> Provider[Provider adapter contract]
  Finance --> Cash[Cash custody and reconciliation]
  Sales --> Fulfillment[Delivery and pickup execution]
  Fulfillment --> Inventory[Inventory consumption contract]
  Sales --> Inventory
  Sales --> Production[Production requirements]
  Production --> Fulfillment
  Branch[Organization Branch and hours] --> Fulfillment
  Customer[Customer and saved address] --> Sales
  Identity[Identity and RBAC] --> Finance
  Identity --> Fulfillment
  Finance --> Outbox[Phase 4.8 outbox convention]
  Fulfillment --> Outbox
```

Transactions remain local to the owning module. Provider, notification, Inventory, Production, and other side effects use idempotent commands/events plus reconciliation; no PostgreSQL transaction spans a network call. No general ledger or double-entry accounting system is introduced. PaymentTransaction records provider/customer financial events for operational reconciliation only.

Trace: FR-FIN-001 APPROVED, FR-FIN-002..005 PROPOSED, FR-FIN-006 TBD; FR-FUL-001/002 PROPOSED and FR-FUL-003 TBD; OQ-FIN-001..007, OQ-FUL-001..004.
