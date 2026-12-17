# Promotion conditions

PromotionCondition is a typed declarative leaf/group, never executable JavaScript, SQL or user code. AND/OR groups may use parent_condition_id with a bounded depth; leaves use controlled subject/operator/value types. Candidates: subtotal, quantity, product/variant/category, branch, fulfillment mode, weekday/local window, segment, completed-order count/first-order, membership tier, coupon history and campaign eligibility. Normalize common fields; bounded validated JSONB may carry typed parameters, not rule authority.

Validate operator/type compatibility at publication. Bound nodes, depth, list length and evaluation cost. Reject SQL/JS, unbounded regex, remote calls and unrestricted customer-history scans. Resolve local windows with branch/campaign timezone and explicit DST policy; store event instants in UTC.

Conditions query owner contracts for Orders, Loyalty, Segments, Branch/Fulfillment and Catalog. Marketing does not duplicate customer/order/product data. Critical eligibility is rechecked at checkout. OQ-MKT-001/004, OQ-FUL-001/002, OQ-SALES-001/002 and OQ-DATA-001 remain open.
