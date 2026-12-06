# Progress report — Phase 3 (storefront) + Phase 4 (backend/DB), before payment integration

Date: 2026-12-06. Original ZIP: untouched (SHA-256 of the upload and of the working copy match). Production Firestore/rules/site: not touched. All work is in `tech-store-next/`.

## IMPORTANT: what "tested" means here
The authoring sandbox has **no internet**, so `npm install`, `next build`, `tsc` and the Firebase emulator could **not** run. The UI and API code has therefore **never been compiled or run**. Treat it as "written and statically checked", not "working". Expect some type or runtime fixes on first `npm run build`.

## Tests actually run
| Check | Result |
|---|---|
| Unit tests: pricing, coupons, status machines, payment-verification matching, entitlements (30d/5), email retry/backoff, catalog query, validators (`tests/domain.test.ts`) | **14/14 pass** |
| Migration check: 43 products, 8 categories, 4 bundles, unique slugs, 40 Gumroad links, 10 covers present, price/link/cover of a sample product | **pass** (inside the 14) |
| Server guards/validation: CSRF origin check, JSON body limits, confirm tokens, product/coupon input allow-lists, email HTML escaping (`tests/server.test.ts`) | **6/6 pass** |
| Static check of all 88 `.ts/.tsx` files: syntax of `.ts`, all imports resolve, named exports exist, bracket balance of `.tsx` | **0 problems** (this is NOT a type check) |
| Original ZIP integrity | **unchanged** |
| Storefront preview (static HTML from the real catalog) in headless Chromium at 390 / 820 / 1366 px: 43 cards render, search, category filter, cart, product dialog, no console errors, no horizontal scroll | **pass** |

Failed tests: none in the final run (two of my own test lines were wrong during development and were corrected; no product code needed changing for them).

## NOT tested (needs install, emulator or credentials)
- `npm install`, `tsc --noEmit`, `next build`, any page render in Next.js (all `.tsx` pages/components, middleware, metadata, sitemap/robots).
- Every API route against Firestore/Auth/Storage: session cookies, order creation, manual-Nagad flow, `fulfillOrder` transaction, refunds, downloads, signed upload/download URLs, stats queries, admin CRUD, staff roles, cron.
- Firestore/Storage rules: test file written (`tests/rules/`), **not run**.
- Admin UI behaviour, login (email/Google), email verification flow, review/wishlist sync, responsive layout of the Next pages (only the static preview was measured).
- Resend email sending; Vercel cron.
- Payments: SSLCommerz, aamarPay — not built (Phase 5).
Run order for you: `npm install` → `npm run typecheck` → `npm test` → `npm run build` → emulators → `npm run test:rules` → manual walkthrough (docs/SETUP.md). Send me the output of failures.

## Completed (code written; see "Not tested")
Storefront: home (hero, categories, featured, trending, best sellers, new, offers, collections, banners, FAQ, newsletter), product listing with search/filters/sort, product page (SEO metadata, JSON-LD, related, reviews, wishlist, Gumroad button), cart, checkout (server-priced, coupon, manual Nagad, Gumroad links, honest "gateways not enabled"), email/Google login + register + reset, customer account (orders with tracking, download library, wishlist), info pages, sitemap, robots, security headers/CSP.
Backend: custom-claims roles, session cookies (12h staff / 5d customers), server-side `requireRole` on every admin API, CSRF origin check, Firestore-based rate limiting, order-before-payment, duplicate TrxID guard, single idempotent `fulfillOrder`, private file upload (signed, size-limited POST policy) + signed 60-second downloads with expiry/limit/logging, awaiting-file handling (customer paid before file exists: clock starts when file is uploaded, auto-activation + email), email queue with exponential backoff (5 attempts), requeue, cron, admin activity log + login history, confirm tokens on critical actions.
Admin: dashboard (real aggregates), orders (filters, details, verify/reject manual payment, cancel, refund record, print), products (CRUD, SEO, publish/draft, file upload, archive-instead-of-delete when sold), customers (profile, suspend/reactivate), coupons, payments, settings (+gateway config status, staff roles), activity/login/email queue.
Migration: original catalog extracted read-only; seed is dry-run by default, create-only, and blocked on the live project.

## Security issues / known gaps (honest list)
1. **CSP allows `'unsafe-inline'` scripts** (Next default without nonces) — weaker XSS defence; nonce-based CSP is a later hardening.
2. No bot protection/App Check/MFA; staff sessions 12h without second factor.
3. Coupon `maxUses` is checked at order creation but counted at payment: parallel orders can slightly exceed a limit.
4. Manual Nagad verification relies on an admin checking the merchant app (by design); no automated check.
5. Gumroad purchases are not tracked (no Gumroad webhook): they do not appear in revenue stats.
6. Reviews auto-publish for verified buyers; no moderation screen yet.
7. Rate limiter uses Firestore (adds reads/writes; fine at this scale).
8. Rules and all server code unverified until the emulator run.

## Incomplete vs your original requirements
Gateway payments + refunds via gateway (Phase 5) · cover-image upload for products and logo upload (only path/URL fields) · invoice is browser-print of the order panel (no numbered PDF) · analytics = 30-day revenue bars only · customer activity beyond orders/downloads · legacy Firestore orders/events not imported (no export provided) · product art: the 33 products without a cover photo show a gradient title card, not the original SVG illustrations · `/account/wishlist` requires login (middleware) although saving works for guests · policy texts (privacy/terms) were updated for accounts and are DRAFTS for your review.

## Missing credentials / inputs
Firebase dev project (web config + service account + bucket) · SSLCommerz sandbox Store ID/Password · aamarPay sandbox Store ID/Signature Key · Resend API key + verified sender · production domain · `CRON_SECRET` · your existing Firestore rules + export of products/orders/settings (to migrate legacy orders).

## Build and deployment readiness
Not ready to deploy. Next steps: you run install/typecheck/build/emulator tests → I fix → you provide dev Firebase credentials for a real walkthrough → Phase 5 payments with sandbox keys → full test report → only then production approval steps in `docs/DEPLOYMENT.md`.
