# Privacy and consent

Reuse Identity UserConsent for versioned contractual/legal acceptance. Optional marketing consent, channel preference, unsubscribe and engagement history belong to the existing/future Engagement/Notifications owner, not MarketingCampaign or a duplicate consent table. Loyalty enrollment/registration does not imply permission to send marketing.

Marketing reads only the current purpose/channel consent result through a narrow contract before audience selection or dispatch. Withdrawal/unsubscribe takes effect at the communication owner and must suppress later sends; campaign-channel settings cannot override it. Consent status is not inferred from coupon use or segment membership.

Segment rules and exports require a documented purpose, minimal attributes, customer-owned access restrictions, masking and branch scope. Avoid sensitive traits, health/allergen inference, unnecessary birthday or location history, and persistent audience dumps. Define expiration, deletion/anonymization, legal hold and financial/history exceptions with owner/legal review. OQ-ENG-002, OQ-ID-005, OQ-DATA-001 and OQ-AUD-001/002 remain open.
