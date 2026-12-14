# Inventory Count Lifecycle

> **Status: Proposed state machine; freeze and variance rules require owner approval.**

| Transition | Gate/actor | Result |
| --- | --- | --- |
| DRAFT → IN_PROGRESS | Authorized creator; snapshot/checkpoint captured | Record expected quantity and movement high-water |
| IN_PROGRESS → SUBMITTED | Counter submits required lines | Preserve observation, actor and time |
| SUBMITTED → UNDER_REVIEW | Reviewer checks coverage and movements after snapshot | Recount may be requested |
| UNDER_REVIEW → REJECTED | Reasoned reviewer decision | No stock effect |
| UNDER_REVIEW → APPROVED | Authorized approver, separate duty where required | Freeze result; create one adjustment draft |
| APPROVED → POSTED | Idempotent posting succeeds | Balance and ledger change atomically |
| DRAFT/IN_PROGRESS → CANCELLED | Authorized actor, no posted result | No stock effect |

Full, cycle and spot counts retain exact scope. Blind count hides expected quantity from the counter. Recount appends an attempt rather than overwriting the previous value. If stock moves during count, either block movement for the included grains or reconcile every subsequent movement to a common cutoff. A stale snapshot alone cannot determine an adjustment.

Separate counter, reviewer and approver for material variance is proposed; thresholds and emergency cases are open. Unique posting key prevents duplicate adjustment after retry. Cancelling after posting requires compensating adjustment, never deletion. Trace: OQ-INV-004, OQ-AUD-002; BR-INV-003/010.
