# Deployment readiness — DISABLED until you approve

Nothing in this folder deploys itself. Before any production step, approve explicitly:
1. Deploying Firestore/Storage rules and indexes to the live project (breaks the old site's public order writes).
2. Seeding/writing to live Firestore (`seed:apply`, import button) and switching `FIREBASE_*` to the live project (`APP_ENV=production` and `ALLOW_PRODUCTION_FIREBASE=true` are both required — the code refuses otherwise).
3. Creating the Vercel project for this folder (keep the old project live until cutover), env vars from `.env.example`, `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`.
4. Email cron: `vercel.json` schedules `/api/cron/emails` every 5 min (needs a Vercel plan that allows it; otherwise use an external pinger with the Bearer secret). Immediate send + admin "Process queue now" also exist.
5. Resend: verify your sending domain, set `RESEND_API_KEY` and `EMAIL_FROM`.
Rollback: the original site is untouched; point the domain back.
