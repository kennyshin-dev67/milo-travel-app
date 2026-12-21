# Milo mobile app

`apps/mobile` is the native Expo / React Native app built from the supplied Google Stitch screen exports. It keeps the warm cream, coral, and forest palette; uses the lowercase **milo** wordmark; and includes a custom two-person connection icon and splash treatment.

## Run the preview on a phone

1. Install Expo Go on the phone.
2. In PowerShell, run:

   ```powershell
   cd apps/mobile
   npm install
   npm start -- --tunnel
   ```

3. Keep the terminal open and scan its QR code with Expo Go. Use **Get started** to enter the preference flow. Swipe up or tap **Skip** to go directly to Discover.

The saved local demo journey is: Discover → open a demo traveler → send a connection request → explicitly preview mutual acceptance → open the unlocked chat → My Trips → apply → preview organizer approval → record an under-$25 equal or custom expense. Explore supports vertical reel swipes, pause, like, comments, save, share, creator profiles, and exact destination pages. Add a place to the itinerary after trip approval. New comments, preferences, saved places, messages, expense entries, group names, and events persist on the device.

Every traveler profile is demo content. Connection acceptance and trip approval controls are explicit simulations. Messages are not delivered; identity is not verified; receipts are not uploaded; and no payment is collected or settled. An expense of $25 or more is blocked until receipt storage is configured. A required video call blocks trip confirmation until a provider can confirm the call.

## Maps and precise place search

The map screen uses `react-native-maps` with Google Maps as the provider. Without credentials it shows a labeled setup state with approximate city-level demo pins. To enable real map tiles and profile markers:

1. In Google Cloud, enable billing and the **Maps SDK for Android** and **Maps SDK for iOS**.
2. Create separate Android and iOS API keys. Restrict each key to its matching app identifier (and signing certificate for Android) and the required Maps SDK. Do not commit the values.
3. Copy `apps/mobile/.env.example` to `apps/mobile/.env`, then set `GOOGLE_MAPS_ANDROID_API_KEY` and `GOOGLE_MAPS_IOS_API_KEY`.
4. Rebuild a development app so the Expo config plugin can embed the native keys. Expo Go cannot embed these app-restricted credentials. The current project identifier is `com.travelnotalone.app` on both platforms.

The map shows only city-level demo coordinates, never precise addresses or real-time user locations. Interest and date filters are available on the full-screen map; tap a demo marker to open its profile.

Precise destination autocomplete is served through the Next.js `/api/places/autocomplete` route, which keeps `GOOGLE_PLACES_API_KEY` on the server. Enable **Places API (New)**, restrict that server key to the Places API and your server egress where available, then add the key to the root `.env`. The route has a small per-process development throttle; production deployment should add a shared distributed rate limiter and usage monitoring. Configure `EXPO_PUBLIC_API_BASE_URL` in the mobile app to a reachable backend address. On a physical phone, `localhost` points to the phone itself; use a development computer's LAN address or a deployed backend URL.

Without a reachable backend and Places key, curated locations and free-text local demo searches still work, but global autocomplete, exact place coordinates, and real map tiles remain unavailable.

## Backend and launch boundary

The existing Next.js/PostgreSQL app and its server-side authorization are preserved. The Expo app does not yet sign into that backend: NextAuth cookies and server actions are not a mobile API. Native account sessions, authenticated data sync, email delivery, identity-provider checks, video calls, receipt uploads, realtime messaging, and payments require configured providers and a mobile token/API contract. The app only displays completed status after provider confirmation.

The Expo project can be tested through Expo Go or a local development build. It is not yet an APK, App Store package, or Google Play listing. The PWA continues to work separately from the native app. Do not change bundle identifiers, publish, or submit store listings until the account, key, privacy, safety, legal, and provider setup is reviewed.

## Media and demo data

The preview has 24 generated demo traveler profiles, eight curated destination cards, and destination-focused sample reels. Demo identities and sample interactions are explicitly labeled. Scenic photography comes from Unsplash and footage from Pexels; verify each asset's current license and attribution needs before a public release.
