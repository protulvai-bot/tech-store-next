# Tech Store — Next.js + TypeScript (Phase 3–4 build)

Separate from the original static site (which is untouched). Nothing here talks to the live Firebase project unless you explicitly enable it.

- `src/app/(store)` storefront · `src/app/admin` admin panel · `src/app/api` backend (Node route handlers + Firebase Admin SDK)
- `src/lib/domain` pure business logic (pricing, coupons, status machines, entitlements, email retry) — unit tested
- `firestore.rules`, `storage.rules`, `firestore.indexes.json` — **do not deploy to production without approval**
- `data/catalog.json` — the 43 products / 8 categories / 4 bundles extracted from the original `index.html`

Docs: `docs/SETUP.md` (run locally) · `docs/FIREBASE-SETUP.md` · `docs/PAYMENTS-REQUIREMENTS.md` · `docs/DEPLOYMENT.md` · `docs/PROGRESS-REPORT.md`
