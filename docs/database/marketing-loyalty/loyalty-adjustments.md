# Loyalty adjustments

LoyaltyAdjustment is a request/approval workflow, not a balance field: account, CREDIT/DEBIT kind, integer requested points, reason code/restricted note, requester/time, approval status/actor/time, posted LoyaltyTransaction reference and idempotency operation. A posted adjustment must reconcile to exactly one ledger transaction; rejection cannot post.

Separate request and approval actors, prevent self-approval, require scoped dynamic permission and branch/customer/resource checks. Store before/after derived balance for audit only, not as authority. Limits/escalation thresholds are configurable proposals and remain undecided.

OQ-MKT-003 and OQ-AUD-001/002 require owner policy; no direct balance editing and no hard deletion of adjustment or transaction evidence.
