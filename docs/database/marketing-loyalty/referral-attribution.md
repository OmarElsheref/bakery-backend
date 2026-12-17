# Referral attribution

ReferralCode links one ReferralProgram to one referrer CustomerProfile; code is unique, normalized, active and optionally expires. Referral links program/code, referrer and referred customers, attributed_at, qualifying Order, status (PENDING, QUALIFIED, REWARDED, REJECTED, REVERSED candidates), qualification time and rejection reason.

Prevent self-referral by comparing stable CustomerProfile/User identity, and prevent conflicting referrers with unique referred-customer/program attribution (or a documented first-valid rule). Do not use IP/device fingerprint as identity. Use authenticated attribution at signup/first eligible checkout, store immutable source/time and verify eligibility through Sales contract.

Attribution window, treatment of existing customers, multi-account abuse, branch/campaign attribution and final qualifying order status are open. A qualifying event rechecks canceled/refunded order state before reward issuance. OQ-MKT-004, OQ-SALES-003 and OQ-DATA-001 remain open.
