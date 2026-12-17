# Referral rewards

ReferralReward records one beneficiary and one issuance decision per qualified referral: referral_id, beneficiary customer, reward type/config snapshot, optional LoyaltyTransaction or CouponCode reference, status, issued_at and optional reversal reference. Unique referral+beneficiary+reward slot prevents duplicate issuance to referrer or referred customer.

Issue only after qualification and fraud review under approved policy. Reward can be separate for referrer and referred user, each with distinct beneficiary and idempotency operation. Reversal on cancellation/refund appends a compensating loyalty entry or revokes an unused coupon where allowed; do not delete reward history or claw back money automatically.

OQ-MKT-004, OQ-MKT-003, OQ-SALES-003, OQ-FIN-007 and OQ-AUD-001/002 remain open.
