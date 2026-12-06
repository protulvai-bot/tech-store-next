// One-time creation of the FIRST owner. Replaces the old public setup.html.
// Usage: node scripts/bootstrap-owner.mjs you@example.com --confirm   (account must already exist: register on the site first)
// Refuses to run if an owner already exists. Uses the service account; there is no public endpoint for this.
import { initAdmin } from "./_guard.mjs";
const email = process.argv[2], confirm = process.argv.includes("--confirm");
if (!email || !email.includes("@")) { console.error("Usage: node scripts/bootstrap-owner.mjs <email> --confirm"); process.exit(1); }
await initAdmin();
const { getAuth } = await import("firebase-admin/auth");
const { getFirestore } = await import("firebase-admin/firestore");
const auth = getAuth();
let token, owners = 0;
do { const r = await auth.listUsers(1000, token); owners += r.users.filter((u) => u.customClaims?.role === "owner").length; token = r.pageToken; } while (token);
if (owners > 0) { console.error("An owner already exists. Use the admin panel (Settings → Staff) to manage roles."); process.exit(3); }
const user = await auth.getUserByEmail(email).catch(() => null);
if (!user) { console.error("No account with that email. Register on the website first, then run this again."); process.exit(4); }
if (!confirm) { console.log(`Would make ${email} (${user.uid}) the OWNER. Re-run with --confirm.`); process.exit(0); }
await auth.setCustomUserClaims(user.uid, { role: "owner" });
await auth.revokeRefreshTokens(user.uid);
const db = getFirestore();
await db.collection("staff").doc(user.uid).set({ email, role: "owner", updatedAt: Date.now(), by: "bootstrap-script" });
await db.collection("activityLogs").add({ actorId: "bootstrap-script", actorEmail: "", role: "", action: "staff.bootstrap_owner", target: user.uid, meta: { email }, ip: "", at: Date.now() });
console.log("Owner set. Sign out and sign in again on the website.");
