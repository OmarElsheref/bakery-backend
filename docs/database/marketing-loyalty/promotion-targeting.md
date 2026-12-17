# Promotion targeting

PromotionProduct, PromotionCategory, PromotionBranch and PromotionSegment are normalized inclusion/exclusion joins to existing Catalog Product/Variant/Category, Organization Branch and Marketing Segment. Candidate fields: UUID PK, version FK, target FK, include/exclude flag, sequence and audit. Unique version+target prevents duplicate association.

Candidate semantics: product inclusion covers its sellable variants unless a variant rule overrides; category membership is queried from Catalog at quote time then result is snapshotted. For an overlap, exclusion wins; a narrower variant exclusion overrides broad product inclusion. Ambiguous category hierarchy fails closed or follows an explicit Catalog contract.

Do not copy product, branch or segment masters. Validate variant belongs to product and targets are active for evaluated version; quote branch must match. OQ-CAT-001..003, OQ-ORG-002, OQ-MKT-001/004 and OQ-SALES-004 remain open.
