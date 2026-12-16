# Fulfillment rescheduling

Rescheduling is a controlled change to a committed promise. Validate the actor, customer acceptance where required, branch capability, serviceability/zone, current delivery fee/requote, stock reservation, Production resource allocation, working hours and new slot capacity. Sales owns any revised commercial quote/order revision; Finance handles any amount delta/refund under its policies.

Reserve the replacement slot first with an idempotent operation. If validation or reservation fails, preserve the current slot and reservation. After the customer/owner accepts the revised promise, atomically switch the fulfillment reference, append history and release the previous reservation. Across Inventory/Production/Fulfillment modules use typed idempotent commands and recovery; do not hold cross-domain locks or release the original before the new promise is secured.

Keep prior slot/timezone/fee snapshots and actor/reason for audit. Branch reassignment is not automatic. Cutoff, fees, customer-consent timing, grace periods and late-stage rescheduling remain OQ-FUL-001..004 and OQ-SALES-003.
