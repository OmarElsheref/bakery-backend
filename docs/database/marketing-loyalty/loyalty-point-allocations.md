# Loyalty point allocations

LoyaltyPointAllocation connects a point lot to REDEEM, EXPIRE or REVERSAL transaction with integer quantity/time and optional prior allocation reference for restoration. Lot and transaction must reference the same LoyaltyAccount. Unique transaction+lot+kind prevents duplicate allocation.

Candidate FEFO: earliest expires_at first, then earned_at and stable lot UUID tie-break. Lock candidate lots in that order; verify total remaining unreserved covers request. Allocation total cannot exceed transaction magnitude; per-lot use cannot exceed available quantity.

Preserve lot allocations for refund reversals including expiry status. Restoration of already expired points needs an explicit rule; do not silently extend expiry. OQ-MKT-002/005 and concurrency requirements remain open.
