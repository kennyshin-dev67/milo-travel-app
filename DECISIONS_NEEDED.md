# Decisions and external requirements

## Founder or specialist review before public launch

- Approve terms, privacy notice, consent language, data retention, account deletion, incident handling, and safety enforcement policy.
- Define refund, cancellation, liability, insurance, background-check, and any platform-fee policies. No platform fee or production money movement is implemented.
- Confirm initial supported countries, currencies, and receipt threshold policy (currently a configurable 25 currency-unit default).
- Choose production providers for email, identity verification, secure receipt storage, video, payment/connect, and any AI recommendations.
- Set operational rules for moderation access, response times, account appeals, and financial disputes.

## External setup

- Local journey testing requires PostgreSQL and `IDENTITY_PROVIDER=local-test` in development. No provider credentials are needed for this local-only test mode.
- Production identity requires a provider adapter, webhook signature verification, and provider-confirmed status handling.
- Receipt uploads remain blocked at/above the group threshold until private storage, access control, retention, and malware checks are implemented.
- Payments, email delivery, video, and AI are unavailable until their server-side adapters and provider configuration are implemented and reviewed.
