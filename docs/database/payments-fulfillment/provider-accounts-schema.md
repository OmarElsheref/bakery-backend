# Payment Provider Accounts

`PaymentProviderAccount` (`payment_provider_accounts`) is a reference to a configured merchant account in a secret manager, not a credential vault. Fields: UUID PK; provider FK; scope (`BUSINESS` or `BRANCH`); nullable Branch FK; non-secret merchant/account reference; environment; one supported settlement/transaction currency per account row; secret-manager reference/version; status; activated/deactivated instants; actor and UTC timestamps. CHECK requires Branch exactly when scope is branch. Unique provider+environment+merchant-reference+scope; secret reference is opaque and grants no access by itself.

Never persist API keys, signing secrets, certificates, raw hosted URLs with embedded tokens or passwords. Secret manager controls rotation; DB holds a reference to the version. Provider account changes create a new effective configuration and do not rewrite historical `PaymentAttempt`/`PaymentTransaction`. Restrict delete; disable and rotate. Validate branch account belongs to order branch before initiation.

No tenant/merchant-per-customer architecture. Access to configuration is restricted to finance integration administrators. Trace NFR-SEC-001/002/005, FR-FIN-005, OQ-FIN-003, OQ-ORG-002/004.
