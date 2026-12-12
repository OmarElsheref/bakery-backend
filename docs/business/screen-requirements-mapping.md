# Customer Screen Requirements Mapping

This inventory treats the nine screen descriptions in the Phase 3.1 brief as the complete customer design set available now (DEC-008). The available descriptions are recorded below. No visual mockup/image assets were present in the repository for independent review, so no unprovided controls, navigation, or visual behavior are claimed. The Admin Dashboard is in product scope, but its screen designs and workflows are not available.

| Screen ID | Screen | Classification | Requirements mapped | Described behavior/content | Gaps to resolve before detailed UI/API acceptance |
| --- | --- | --- | --- | --- | --- |
| SCR-001 | Welcome and Onboarding | DESIGN_DERIVED | FR-ID-005, FR-CONT-001 | Welcome/onboarding entry into the customer experience. | Onboarding steps, skip/return behavior, brand assets, locale selection, and whether onboarding is shown once or repeatedly. |
| SCR-002 | Sign In | DESIGN_DERIVED | FR-ID-002, FR-ID-004 | Sign in using email or phone number and password; Remember Me; links to account creation and recovery are implied by the named screens. | Field validation, account verification prompts, failed-attempt response, session behavior, and exact navigation. |
| SCR-003 | Create Account | DESIGN_DERIVED | FR-ID-001, FR-ID-006 | Full name, email, phone number, password, confirmation, and Terms of Service/Privacy Policy acceptance. | Verification channel, accepted terms version capture, password policy, duplicate account resolution, and consent evidence. |
| SCR-004 | Forgot Password | DESIGN_DERIVED | FR-ID-003, FR-ID-007 | Start account recovery through email and show reset instructions. | Token lifetime, one-time use, response privacy, account enumeration policy, and exact reset screen flow. |
| SCR-005 | Check Your Inbox | DESIGN_DERIVED | FR-ID-003 | Tell the user to check email and allow resending recovery instructions after a cooldown. | Cooldown length, request limits, delivery failures, masked address display, and accessibility behavior. |
| SCR-006 | Guest Authentication Popup | DESIGN_DERIVED | FR-ID-004, FR-ID-005 | Prompt guests to authenticate when they attempt a protected feature; continue browsing public content. | Which protected actions trigger the prompt, dismissal/return behavior, and whether current action is resumed after sign-in. |
| SCR-007 | Home | DESIGN_DERIVED | FR-CAT-001, FR-MKT-001, FR-CUSTOM-001, FR-ENG-002, FR-CONT-001, FR-ORG-004 | Personalized greeting, selected branch, seasonal banners, categories, best sellers, curated gift boxes, custom quote request, offers/coupons, cart count, and notification indicators. | Branch selection/fallback, personalization consent, banner scheduling, data empty/loading/error states, and definition of best seller. |
| SCR-008 | Product Catalog | DESIGN_DERIVED | FR-CAT-001, FR-CAT-002, FR-CUS-003 | Search, category filters, pagination, sorting, images, names/descriptions, starting prices, rating/review counts, badges, availability, customizable/eggless filters, and favorites. | Search semantics, sort keys, filter combinations, availability source/refresh, rating eligibility, and guest favorite prompt behavior. |
| SCR-009 | Product Details and Customization | DESIGN_DERIVED | FR-CAT-003..009, FR-SALES-002 | Multiple images, description, ratings/review count, preparation time, characteristics, dynamic size/serving and filling options, paid add-ons, complimentary inscription, chef/dietary notes, quantity, dynamic price, and add to basket. | Option cardinality, compatibility, branch pricing, availability/lead time, quantity maximum, inscription policy beyond the sample, and price refresh/conflict behavior. |

## Cross-screen rules

- All nine rows are derived from the supplied descriptions; the screen names are not evidence of completed frontend components.
- Screens show interaction requirements, not backend state enums. Proposed workflow states remain proposals.
- Public browse behavior is approved; cart, checkout, orders, favorites, and loyalty require authentication (DEC-004/005).
- The reference cake values are illustrative design data only. The 32-character inscription maximum is attached to that example until the owner confirms a global rule (FR-CAT-009, OQ-CAT-003).
- No tenth customer screen or Admin Dashboard screen should be inferred from this mapping.

## Reference cake values shown in the supplied design description

These values are **DESIGN_DERIVED example data**, not global business rules or values implemented in the backend. They must be configured/confirmed for the actual product before launch.

| Choice | Example price treatment |
| --- | --- |
| Base cake | 780 EGP base price |
| 6-inch size | Included |
| 8-inch size | +240 EGP |
| 10-inch size | +520 EGP |
| Caramel Ganache filling | Included |
| Hazelnut Praline filling | +60 EGP |
| Sparkler Candle | +45 EGP |
| Handwritten Calligraphy Card | +35 EGP |
| Satin Ribbon Gift Packaging | +65 EGP |
| Cake inscription | Maximum 32 characters in this reference design; scope requires owner confirmation |
