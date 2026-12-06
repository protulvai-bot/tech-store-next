import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, db } from "@/lib/firebase/admin";
import { ApiError, api, clientIp, rateLimit, readJson } from "@/lib/server/http";
import { SESSION_COOKIE, getSession } from "@/lib/server/auth";
import { logLogin } from "@/lib/server/audit";
import { cleanText } from "@/lib/domain/validate.ts";

export const runtime = "nodejs";

/** Exchange a fresh Firebase ID token for an httpOnly session cookie (12h for staff, 5 days for customers). */
export const POST = api(async (req) => {
  await rateLimit("session", clientIp(req), 30, 10 * 60_000);
  const body = await readJson<{ idToken?: string }>(req);
  if (typeof body.idToken !== "string" || body.idToken.length < 20) throw new ApiError(400, "Missing token.");
  let decoded;
  try { decoded = await adminAuth().verifyIdToken(body.idToken, true); } catch { throw new ApiError(401, "Invalid or expired sign-in. Please try again."); }
  if (Date.now() / 1000 - decoded.auth_time > 300) throw new ApiError(401, "Please sign in again.", "stale");
  const email = decoded.email || "";
  if (!email) throw new ApiError(400, "Your account has no email address.");

  const ref = db().collection("users").doc(decoded.uid), snap = await ref.get(), now = Date.now();
  if (snap.exists && snap.data()?.status === "suspended") throw new ApiError(403, "This account is suspended. Please contact support.", "suspended");
  if (!snap.exists) {
    await ref.set({ name: cleanText(decoded.name || email.split("@")[0], 80), email, phone: "", status: "active", createdAt: now, lastLoginAt: now });
    await db().collection("stats").doc("summary").set({ customers: FieldValue.increment(1) }, { merge: true });
  } else await ref.update({ lastLoginAt: now });

  const isStaff = ["owner", "admin", "staff"].includes(decoded.role as string);
  const maxAge = isStaff ? 12 * 3600 * 1000 : 5 * 24 * 3600 * 1000;
  const cookie = await adminAuth().createSessionCookie(body.idToken, { expiresIn: maxAge });
  const res = NextResponse.json({ ok: true, role: isStaff ? decoded.role : null });
  res.cookies.set(SESSION_COOKIE, cookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: maxAge / 1000 });
  await logLogin({ uid: decoded.uid, email, name: "", role: isStaff ? (decoded.role as any) : null }, req);
  return res;
});

/** Secure logout: revoke refresh tokens so the session cookie dies everywhere, then clear it. */
export const DELETE = api(async () => {
  const s = await getSession();
  if (s) await adminAuth().revokeRefreshTokens(s.uid);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
});
