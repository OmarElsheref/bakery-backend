# Transaction boundaries

## Finance local transactions

1. **Create obligation/attempt:** claim the shared idempotency key, verify typed Order amount/currency, create or retrieve Payment and PaymentAttempt, record safe fingerprint and outbox intent. Commit before provider network call.
2. **Record provider event:** persist/dedupe inbox event, verify signature and local match, lock Payment/attempt, append immutable transaction and status history, allocate within captured balance, mark inbox processed and append outbox event atomically. Quarantine bad events without financial mutation.
3. **Refund:** lock original capture and obligation, calculate refundable remainder including active attempts, insert request/approval or attempt under idempotency, then commit. Provider call happens outside transaction. Verified result locks again and appends financial fact/history; ambiguity requires status query/reconciliation.
4. **Settlement import:** stage and fingerprint source batch; unique import prevents duplicates; validate totals/item identities; persist items and mismatch records atomically. Never post another customer collection.
5. **Cash collection/movement:** lock payment obligation and custody/session rows in documented order, dedupe operation, append CashCollection + PaymentTransaction + allocation + CashMovement as applicable, update projection/outbox together. A later handover is separate custody movement and creates no PaymentTransaction.

## Fulfillment local transactions

6. **Reserve slot:** validate slot/branch/mode and capacity, claim idempotency, conditionally update capacity and create hold in one Fulfillment transaction. Stock and Production reservations use their owner commands.
7. **Confirm/reschedule:** reserve replacement first; validate customer acceptance and Sales re-quote if needed; atomically switch local Fulfillment, append history/outbox and release prior local hold. Coordinate other owners with idempotent commands and recovery. If a command fails, preserve known old commitment and reconcile.
8. **Assign/reassign:** lock Fulfillment or compare row version, validate EmployeeBranchAssignment eligibility and permission, append assignment and supersede prior active row atomically. Partial unique index is the final guard.
9. **Handoff/pickup:** lock fulfillment/item/challenge, verify quantity and authorized actor/code, append attempt/proof/status history, consume pickup challenge once and write outbox in the same local transaction.

## Concurrency and failure rules

Choose deterministic lock order across payment/refund rows and session/custody rows. Keep network, file/media and messaging calls outside DB transactions. Use unique constraints, conditional updates, row versions and bounded serialization/deadlock retries for safe local work only. Never retry an ambiguous charge/refund/handoff without querying or reconciling the authoritative owner. Idempotency does not replace amount/capacity invariants. Lock timeout, retry policy, isolation, recovery SLO and cross-module command protocol remain platform/owner decisions; no runtime code is implied.
