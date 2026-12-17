# Customer segments schema

CustomerSegment is Marketing-owned stable identity: UUID, unique code, bilingual name, type STATIC/DYNAMIC, description, active state, rule-version ref, evaluation schedule/last time and audit. It holds no copied profile, contact, order or consent data. It may be targeted by PromotionSegment and referenced by Loyalty eligibility.

Static membership is explicitly assigned and audited. Dynamic membership is a materialized projection from bounded SegmentRule and owner-authoritative data, not a permanent customer trait. Store effective/evaluated timestamps, rule version and stale state so checkout can revalidate important eligibility.

Membership never implies consent or authorizes communication. Avoid protected characteristics, unnecessary birthday/health/inferred data and unrestricted exports. Purpose, access and retention require OQ-MKT-004, OQ-ENG-002, OQ-DATA-001 and OQ-AUD.
