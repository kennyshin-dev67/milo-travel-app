# Development progress

## Current status

Greenfield MVP foundation and the first core user journey are implemented in the local application. This environment has no PostgreSQL server, so database-backed flows could not be exercised end to end here. Run `SETUP.md` to start the app locally with PostgreSQL.

## Implemented

- Account registration/sign-in, adults-only validation, server-side protected pages, profile/preferences editing, travel availability, and responsive navigation.
- Identity integration boundary plus explicitly labeled development-only `TEST_VERIFIED` journey; this is never represented as a real identity check and is disabled in production.
- Shared trip/activity experience model, create/publish, discovery filters, explainable compatibility scoring, applications, organizer approval, participant confirmation, capacity enforcement, and group conversation setup.
- Traveler discovery, privacy preferences, mutual connection requests, direct conversations after acceptance, blocking, authorized direct/group messages, and notifications.
- Savings estimate and manual shared expenses with equal, amount, and percentage splits, currency-aware minor units, receipt threshold controls, disputes, and balances. Secure receipt uploads and money movement remain unavailable.
- Warm, consistent responsive controls and empty/error states. Local test journey documented in README.
- Phone-first, installable PWA shell with a swipeable photo/video welcome reel, five-tab app navigation, destination discovery, curated Explore page, and a database-backed My Trips page.
- Private hosted preview updated to the photo/video reel, destination/nearby discovery flow, persistent bottom tabs, install instructions, and an offline fallback. Demo profiles and interactions remain explicitly labeled as samples.

## Verification

- `npm test`: 16 tests pass across 4 files (adult eligibility, access gates, compatibility scoring, expense arithmetic).
- `npx tsc --noEmit`: pass.
- `npx prisma validate`: pass.
- `npm run lint`: pass.
- `npm run build`: pass (Next.js production build; `experimental.cpus: 1` avoids Windows route-folder creation races).
- Static demo JavaScript syntax and both PWA manifests: pass.
- Database migrations and two-account journey: not run; PostgreSQL is not available in this execution environment.

## Remaining work

- Exercise migrations and full two-account journey against PostgreSQL; add database-backed authorization and capacity-race integration tests.
- Expo/App Store and Play Store client remains a later migration. The current installable PWA preserves the existing cookie-authenticated Next backend; a mobile API/auth boundary is needed before a native client can safely reuse it.
- Build review eligibility/anonymity, incident moderation workflows, storage and receipt upload, and full savings/budget views.
- Implement provider-backed email, identity, video, AI, and payment adapters only after provider/policy setup.
- Complete accessibility, privacy, security, monitoring, backups, deployment, and legal/safety review before launch.

See [DECISIONS_NEEDED.md](DECISIONS_NEEDED.md) for founder and provider decisions.
