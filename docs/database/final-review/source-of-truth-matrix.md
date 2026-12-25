# Source-of-truth matrix

**Foundation update:** The owner approved UserIdentifier as the authoritative account email/phone source in FS-002–FS-004. The matrix already names User/UserIdentifier/UserCredential as identity authorities; this does not add full name to User, create profile or consent tables, or close the remaining consent/name/retention decisions. Scoped foundation fields and boundaries are in the [final specification](foundation-schema-final-specification.md).

| Fact | Authoritative source | Copies/snapshots allowed | Duplicate authority to avoid |
|---|---|---|---|
| User identity and credentials | Identity User/UserIdentifier/UserCredential | Owner IDs and verified contact snapshots where needed | CustomerProfile credential or a second login table |
| Sessions and refresh tokens | Identity UserSession/RefreshToken | Safe correlation only | Session flags in business modules |
| Permissions | Identity Role/Permission/UserRoleAssignment | Authorization result/audit facts | Job position or branch membership granting RBAC |
| Customer profile | Customer Management CustomerProfile | Sales order customer snapshot at confirmation | Notification or support profile copy |
| Employee/branch membership | Organization EmployeeProfile/EmployeeBranchAssignment | Actor reference in owner histories | Duplicate employee table in Identity or branch grants |
| Consent | Identity UserConsent/LegalDocumentVersion | Purpose decision reference and minimal dispatch evidence | MarketingConsent or NotificationPreference as legal proof |
| Branch operation | Organization Branch and operating-hour records | Business-specific branch selection snapshot | Generic BranchSetting for unrelated policies |
| Product and configuration | Catalog Product/ProductVariant/versioned options | Order item and quotation accepted snapshots | Sales-maintained live product or option master |
| Current catalog price inputs | Catalog ProductPriceHistory/branch offers | Accepted PriceQuote and OrderPriceComponent snapshots | Mutable price in Cart or Order summary as authority |
| Supplier purchasing terms | Procurement SupplierPriceHistory/PO revision | Exact committed PO revision | Inventory copying supplier prices |
| Purchase commitment | Procurement committed PurchaseOrderRevision | Receipt reference | Inventory creating or editing a PO |
| Physical on-hand and reserved stock | Inventory movements/balances/reservations | Reconciled projection | Sales/Production local quantity counters |
| Available stock | Inventory derived from quality-eligible on-hand less reservations | Quote/check-out availability snapshot | Independent stock availability balance |
| Quarantined/expired stock | Inventory lot/quality state | Read-only eligibility result | Product visibility or Production status deciding quality |
| Inventory valuation | Inventory cost evidence pending Finance/accounting approval | Cost snapshots for approved report | Supplier price or product price as inventory cost |
| Recipe composition | Production RecipeVersion/BOM | Released recipe version in batch/order snapshot | Catalog recipe copy or consumption from mutable recipe |
| Actual production consumption/output | Production execution plus Inventory StockMovement | Batch genealogy and cost evidence | Recipe plan as physical movement |
| Cart prices | Sales PriceQuote and components, recalculated server-side | Cart display estimate | Client total or Marketing price write |
| Confirmed commercial total | Sales Order/OrderPriceComponent immutable snapshot | Reports | Recalculation from today's Catalog or Promotion |
| Payment obligation and amount paid | Finance Payment/PaymentTransaction/PaymentAllocation | Sales status/reference projection | Order-paid amount as a second financial ledger |
| Refund amount | Finance Refund/verified transaction | Order customer-facing summary | Custom quote or Support refund balance |
| Fulfillment status | Fulfillment state history/attempt/proof | Sales read projection | Order enum as fulfillment evidence |
| Coupon usage | Marketing PromotionRedemption and reservation lifecycle | Sales discount snapshot | Coupon counter alone or duplicate redemption ledgers |
| Loyalty points | Marketing LoyaltyTransaction/Lot/Allocation | Cached balance projection with reconciliation | Mutable account balance as sole authority |
| Gift-card balance | Conditional Marketing stored-value ledger, only after legal/Finance approval | Finance tender reference | Coupon, loyalty, or custom-deposit balance |
| Custom quotation terms | Custom Creations QuotationVersion | Exact acceptance hash and Sales snapshot | Mutable CustomRequest fields or ordinary cart PriceQuote |
| Customer acceptance | Custom Creations QuotationAcceptance | Idempotent conversion reference | Sales order creation itself as proof of quote acceptance |
| Published review | Approved ProductReviewVersion pointer | Rating aggregate | Unmoderated current review text as public truth |
| Rating aggregate | Rebuildable aggregate of approved review versions | Read cache/report projection | Mutable user-entered product rating count |
| Notification preferences | Notifications NotificationPreference | Send decision timestamp/reference | Identity consent history or arbitrary customer preferences |
| Marketing consent | Identity UserConsent | Current purpose/channel suppression lookup | Campaign/loyalty membership or template selection |
| Published content | ContentPublication plus immutable page version | CDN/cache snapshot | Draft row or legal document consent version |
| File metadata/storage pointer | Shared File/FileVersion | Typed association metadata in domain | ProductMedia/SupplierDocument duplicate object bytes metadata after consolidation |
| Business setting | SystemSetting registered key plus SystemSettingVersion | Effective decision snapshot where required | Domain price/tax/stock policy mirrored into generic settings |
| Audit evidence | AuditEvent | Restricted review/alert references | HTTP log or status history as full business audit |
| Domain event intent | Existing DomainEventOutbox convention | Consumer receipt/deduplication | OutboxEvent duplicate table or job record |
| Job execution state | BackgroundJobRun operational tracking | Worker logs/correlation | Queue payload as business authority |

Balances and reports derived from ledgers must have a rebuild or reconciliation procedure before they are treated as authoritative projections.
