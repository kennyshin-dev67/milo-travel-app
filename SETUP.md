# Local setup

## Requirements

- Node.js 20.19+ (22.12+ or 24+ recommended)
- PostgreSQL 15+

## Start the application

1. Create a PostgreSQL database called `travel_not_alone`.
2. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `NEXTAUTH_URL=http://localhost:3000`, and a long random `NEXTAUTH_SECRET`.
3. For local journey testing only, set `IDENTITY_PROVIDER=local-test`. This enables a clearly labeled test profile, not a real identity check. Production ignores this mode.
4. Run:

   ```sh
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```

5. Open `http://localhost:3000`. Follow **Hands-on test journey** in [README.md](README.md) to exercise two-account discovery, connection, experience approval, messaging, and expense splitting.

## Checks

```sh
npm test
npx tsc --noEmit
npx prisma validate
npm run lint
npm run build
```

Build and Prisma commands require `DATABASE_URL` to be set, but do not require the database server to be reachable. Migration and hands-on flows require a running PostgreSQL instance.

## Environment

See `.env.example`. Email, identity, secure file storage, payment, video, and AI variables are integration boundaries only; keys alone do not make an integration complete or turn on production behavior.
