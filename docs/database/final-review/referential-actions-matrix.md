# Referential actions matrix

| Relationship class | Proposed action | Rationale / exception |
|---|---|---|
| Owner to durable child/history | RESTRICT | Archive or append a successor; preserve evidence and snapshots. |
| Draft-only disposable composition | CASCADE only before publication/acceptance and after owner approval | Source designs may allow cleanup of never-issued draft children; lifecycle check must prevent cascade after history exists. |
| Optional actor identity | RESTRICT by default; SET NULL only with reviewed anonymization rule | Preserve non-identifying provenance or audit reference where lawful. |
| Current-version pointer to same owner | RESTRICT plus composite same-parent FK | Prevent pointer crossing page/product/quote/setting identity; update pointer inside owner transaction. |
| Typed File association | RESTRICT | File cannot be physically deleted while any owner reference, retention rule, or legal hold exists. |
| Sales/Finance/Inventory ledgers | RESTRICT; corrections via compensation | Never cascade-delete a posted financial or physical movement fact. |
| Audit resource kind/UUID | No FK by design | Generic target remains an allow-listed code and stable ID because source data may be archived/deleted; restrict fields and access instead. |
| Provider event/operation IDs | No local entity FK unless a typed internal source exists | Provider-generated identifiers are external references; normalize and scope uniqueness by provider account. |
| DomainEventOutbox child attempts/consumer receipts | RESTRICT or controlled retention after replay horizon | Keep parent while dispatch evidence/idempotency horizon requires it; no broad cascade. |
| Privacy export File reference | RESTRICT while request/export access is active | Expire access first, then File owner evaluates deletion and holds. |

## Phase 5 validation

For each FK, record source and target types, cardinality, optionality, unique key, branch/customer scope, delete/update action, history retention, and creation dependency. Resolve circular creation references by nullable staged activation or reviewed deferrable constraints; do not weaken required invariants merely to simplify migrations. No cascade is approved through orders, finance, inventory, audit, file or consent evidence.
