# Recipe Version Lifecycle

| From -> To | Preconditions/permission | Content/effective-date behavior | Audit |
| --- | --- | --- | --- |
| DRAFT -> PENDING_APPROVAL | `production.recipe.submit`; complete valid draft | Lock content while pending; reviewer may return to draft | Event, actor, reason, digest |
| PENDING_APPROVAL -> DRAFT | `production.recipe.review`; correction reason | Editable draft | Review event |
| PENDING_APPROVAL -> REJECTED | `production.recipe.review`; reason required | Terminal; retry with new version | Reviewer/reason |
| PENDING_APPROVAL -> APPROVED | `production.recipe.approve`; checks pass | Freeze content for release; author/approver separation is proposed | Approval event/digest |
| APPROVED -> RELEASED | `production.recipe.release`; release and scope checks | Future effective instant allowed; no ordinary backdating | Release event/time/digest |
| RELEASED -> SUPERSEDED | Successor release or explicit retirement | Content immutable; append successor event and close effective period once | Supersession event |
| DRAFT/REJECTED -> ARCHIVED | `production.recipe.archive`; no active editing need | Archive metadata only | Actor/time/reason |

Approval and release are separate. A released version can remain historically referenced after supersession; no transition deletes or edits its ingredients/outputs/steps. RecipeVersionLifecycleEvent stores sequence, old/new state, actor, reason, time, successor FK and immutable content digest; unique version/sequence/idempotency. Current status may be a projection.

Lock Recipe/version and validate stale row_version, allowed transition, branch scope, effective interval and RBAC before append. No user can release merely by editing a status field. Emergency rollback, segregation of duties and effectiveness behavior remain owner decisions under OQ-PROD-002. Trace WF-010, NFR-DATA-002, NFR-TX-001.
