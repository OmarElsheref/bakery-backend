# Loyalty point lots

LoyaltyPointLot tracks one earn transaction and expiry policy: account, earning transaction, original integer quantity, remaining/reserved projection or derivation, earned_at, expires_at and policy version. Different earns may expire separately; no account-wide expiry date.

Original quantity/earning fact is immutable; remaining/held amount is derived from allocations/reservations. Twelve months is an illustrative example only. Define interval, inclusive boundary, timezone and non-expiring points; store UTC expiration instant and relevant policy context.

Expiry creates immutable EXPIRE transaction and allocations, never deletion. Active holds at expiry require policy. OQ-MKT-002/005 and OQ-OPS-001/002 remain open.
