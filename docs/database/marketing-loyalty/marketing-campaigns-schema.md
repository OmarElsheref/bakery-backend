# Marketing campaigns schema

MarketingCampaign (marketing_campaigns) groups planned communications and promotion associations; it does not calculate price or send messages. Candidate columns: id UUID PK; campaign_code TEXT unique; bilingual name VARCHAR and nullable description; objective/type controlled TEXT; starts_at/ends_at TIMESTAMPTZ; scheduling_timezone TEXT (IANA); manual status; optional budget_amount NUMERIC(p,s) and budget_currency CHAR(3); optional responsible EmployeeProfile UUID; created/updated/published/archived timestamps and actors; row_version INTEGER.

Require end > start and compare UTC instants; validate timezone at configuration boundary. Budget is informational unless an approved, concurrency-safe spend/funding rule is adopted. It is not a discount cap or usage limit; those belong to Promotion/Coupon.

CampaignPromotion and CampaignChannel are separate relations. Campaign may contain many promotions; a promotion may belong to multiple campaigns only with deterministic attribution for a given quote/order. Duplicate associations cannot apply a promotion twice. Retire/archive referenced campaigns; preserve source versions. OQ-MKT-001/004 and OQ-AUD-001/002 remain open.
