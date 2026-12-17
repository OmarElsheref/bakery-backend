# Campaign channels schema

CampaignChannel is a normalized campaign/channel/scheduling/tracking association, not a message, send job or notification-delivery record. Candidate fields: id UUID PK, campaign_id UUID FK, channel_type controlled TEXT (IN_APP, EMAIL, SMS, PUSH_NOTIFICATION, WEBSITE, SOCIAL_MEDIA, REFERRAL candidates), active window, bounded non-sensitive tracking ID, optional placement/priority, created actor/time. Unique campaign+channel+placement/effective version; query by campaign/channel/time.

External schedule metadata may be stored only when non-sensitive and justified. Actual delivery, opt-out processing and channel preferences belong to future Engagement/Notifications (Phase 4.11). Referral attribution is not a communication channel. Audience exports must be consent-gated, access-controlled and minimized.

Use Identity UserConsent / purpose-specific Engagement consent authority before marketing communication. Unsubscribe must be honored by the sending owner; campaign config cannot override consent. No email/SMS/push/social integration or delivery log is created. OQ-ENG-002, OQ-DATA-001 and OQ-AUD-001/002 remain open.
