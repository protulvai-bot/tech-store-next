# Run locally (safe, no production access)

1. `npm install` (Node 20+).
2. `cp .env.example .env.local`. Use a **separate dev Firebase project** or the emulators. Leave `ALLOW_PRODUCTION_FIREBASE=false`.
3. Emulator route (no credentials needed):
   - `npm run emulators` (Auth 9099, Firestore 8080, Storage 9199)
   - In `.env.local` set `NEXT_PUBLIC_USE_EMULATORS=true`, `FIREBASE_PROJECT_ID=demo-tech-store`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, `NEXT_PUBLIC_FIREBASE_API_KEY=demo`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-tech-store`
4. `npm run seed:dry` then `npm run seed:apply` (create-only, refuses the live project).
5. `npm run dev` → http://localhost:3000. Register an account, then `npm run bootstrap:owner -- you@example.com --confirm`, sign out and in again → `/admin`.
6. Checks: `npm test` (unit tests, no install needed beyond Node 22) · `npm run typecheck` · `npm run build` · `npm run test:rules` (needs emulator).
Note: signed download/upload URLs need a real service account; the Storage emulator is not enough for them.
