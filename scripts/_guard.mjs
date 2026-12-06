// Shared safety lock for CLI scripts: refuses to touch the live Firebase project.
export function guard(env = process.env) {
  const emu = !!env.FIRESTORE_EMULATOR_HOST, live = env.PRODUCTION_FIREBASE_PROJECT_ID;
  if (emu || !live || env.FIREBASE_PROJECT_ID !== live) return;
  if (env.APP_ENV === "production" && env.ALLOW_PRODUCTION_FIREBASE === "true") return;
  console.error("BLOCKED: FIREBASE_PROJECT_ID is the live project. Use a dev project or the emulator."); process.exit(2);
}
export async function initAdmin() {
  guard();
  const { initializeApp, cert, getApps } = await import("firebase-admin/app");
  if (!getApps().length) {
    if (process.env.FIRESTORE_EMULATOR_HOST && !process.env.FIREBASE_PRIVATE_KEY) initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || "demo-tech-store" });
    else initializeApp({ credential: cert({ projectId: process.env.FIREBASE_PROJECT_ID, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n") }) });
  }
}
