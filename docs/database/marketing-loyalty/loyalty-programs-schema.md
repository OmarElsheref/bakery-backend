# Loyalty programs schema

LoyaltyProgram provides scoped identity: UUID, unique program_code, bilingual name, points display name, status/effective dates, enrollment policy, optional currency, current earning/redemption/expiry policy versions and audit. Club Pâtisserie and Caramel Points are reference terminology, not approved program names. No tenant scope.

Whether one or multiple active programs are needed remains open. Enforce at most one account per CustomerProfile+Program; transitions do not merge balances implicitly. Enrollment requires an authenticated customer and explicit program action, not marketing consent. Do not duplicate UserConsent.

Currency is relevant to conversion rules and must match source order basis. Program status gates new actions, not historical transactions. OQ-MKT-002/005, OQ-FIN-001 and OQ-DATA-001 remain open.
