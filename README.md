# Milo

## Download the project source

The complete web and Expo project is attached to this repository as `milo-travel-app-source.zip`. Download it from the repository’s file list and extract it to work with the source locally. The setup instructions below apply after extraction.

A warm, responsive MVP for adults planning trips and activities together. The product currently supports local accounts and profiles, test-only verification, traveler discovery and compatibility, connections, experiences, applications, group messaging, and manual shared-expense splits. Provider-dependent services remain unavailable until they are configured; the app does not claim that real identity checks, receipt uploads, payments, or video calls have happened.

The phone-first experience includes the installable PWA and a native Expo / React Native client in apps/mobile, implemented from the supplied Google Stitch screens. The native client currently runs an explicitly labeled local preview; connect it to real PostgreSQL-backed data after the authenticated mobile API is in place. See [MOBILE_APP.md](MOBILE_APP.md).

## Run the native app

    cd apps/mobile
    npm install
    npm start -- --tunnel

Scan the Expo QR code with Expo Go (compatible SDK version required), or press a / i to launch an installed Android or iOS simulator. See [MOBILE_APP.md](MOBILE_APP.md) for the demo sequence and secure map setup. Sample actions are saved on the device and never sent to other people or used to move money.

## Run locally

Requirements: Node.js 20.19+ and PostgreSQL 15+.

1. Create a PostgreSQL database named `travel_not_alone` (or update the connection string).
2. Copy `.env.example` to `.env`, set `DATABASE_URL`, and replace `NEXTAUTH_SECRET` with a long random secret. Keep `IDENTITY_PROVIDER=local-test` only for local development.
3. Install and initialize:

   ```sh
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```

4. Open `http://localhost:3000`.

## Hands-on test journey

Use two separate browsers (or a private window) so you can act as the organizer and traveler. Both accounts must be adults. In Settings, complete each profile and click **Enable local test profile**. This is a development-only gate, visibly labeled as a test profile; it is not identity verification.

1. As the first account, create a Japan trip or activity. Fill in the destination, dates, budget, interests, group size, and publish it.
2. As the second account, open **Find travelers**, update travel dates if needed, then open **Explore** and find the published experience. Open it and apply.
3. As the organizer, open **My experiences**, review the application, and approve it.
4. As the traveler, open the experience and confirm the invitation. The participant count updates only after confirmation.
5. Open the experience conversation from **Messages** and exchange messages. A direct traveler conversation becomes available after both travelers accept a connection request.
6. Open **Shared costs** on the experience, add an expense below the displayed receipt threshold, and try equal, amount, and percent splits. The app uses manual records; it does not move money or accept receipts until storage/payment integrations exist.

For a two-person mutual connection, use **Find travelers**, send a connection request from one account, then accept it from the other account’s **Connections** page. The direct conversation appears after acceptance.

## What is intentionally gated

- Local test verification is available only when `IDENTITY_PROVIDER=local-test` outside production. It creates `TEST_VERIFIED`, never a provider-verified identity.
- Receipt uploads are blocked at or above the configurable threshold because secure file storage is not configured.
- Email delivery, video, AI recommendations, and payment movement are not enabled. No platform fees are charged.
- Refund, safety, privacy, legal, and identity policies need review before public launch.

## Checks

```sh
npm test
npx tsc --noEmit
npx prisma validate
npm run lint
npm run build
```

Database-backed flows require the local PostgreSQL setup above. See `.env.example` for integration boundaries.
