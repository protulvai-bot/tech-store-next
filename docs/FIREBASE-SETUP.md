# Firebase setup (new DEV project first)

1. Create a Firebase project for development. Enable **Authentication** (Email/Password + Google), **Firestore** and **Storage**.
2. Project settings → Service accounts → generate key → copy `project_id`, `client_email`, `private_key` into `FIREBASE_*` env vars (server only, never commit).
3. Web app config → `NEXT_PUBLIC_FIREBASE_*` env vars (public identifiers).
4. Authentication → Settings → Authorized domains: add your domain(s).
5. Storage bucket CORS (needed for browser uploads of digital files): `gsutil cors set docs/cors.json gs://YOUR_BUCKET` after editing the origins.
6. Rules and indexes: `firebase deploy --only firestore:rules,firestore:indexes,storage --project YOUR_DEV_PROJECT`. **Never run this against the live project until you approve it** (it closes the old public order writes).
7. First owner: register on the site, then `npm run bootstrap:owner -- you@example.com --confirm`. It refuses to run if an owner exists. Further staff: Admin → Settings → Staff (owner only).
8. The old public `setup.html` is intentionally not carried over.
Collections created at runtime: orders, payments, entitlements, manualTrx (duplicate TrxID guard), emailQueue, stats, activityLogs, loginHistory, downloadLogs, rateLimits, staff.
