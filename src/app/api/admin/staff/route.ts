import { ApiError, api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { adminAuth, db } from "@/lib/firebase/admin";
import { isEmail } from "@/lib/domain/validate.ts";
import { logActivity } from "@/lib/server/audit";
export const runtime = "nodejs";
export const GET = api(async () => { await requireRole(["owner"]); const s = await db().collection("staff").get(); return { staff: s.docs.map((d) => ({ uid: d.id, ...d.data() })) }; });
/** Owner-only. Custom claims are set ONLY here or by the bootstrap script, never from the browser. role "none" removes access. */
export const POST = api(async (req) => {
  const actor = await requireRole(["owner"]);
  const b = await readJson<{ email?: unknown; role?: string; confirm?: string }>(req, 1000);
  requireConfirm(b, "CHANGE-ROLE");
  if (!isEmail(b.email) || !["admin", "staff", "none"].includes(String(b.role))) throw new ApiError(400, "Provide an email and a role of admin, staff or none.");
  const user = await adminAuth().getUserByEmail(b.email).catch(() => null);
  if (!user) throw new ApiError(404, "No account with that email. The person must register on the site first.");
  if (user.uid === actor.uid) throw new ApiError(400, "You cannot change your own role.");
  if (user.customClaims?.role === "owner") throw new ApiError(400, "Owner role cannot be changed here.");
  await adminAuth().setCustomUserClaims(user.uid, b.role === "none" ? {} : { role: b.role });
  await adminAuth().revokeRefreshTokens(user.uid); // force re-login so the new claim applies and old sessions die
  if (b.role === "none") await db().collection("staff").doc(user.uid).delete(); else await db().collection("staff").doc(user.uid).set({ email: b.email, role: b.role, updatedAt: Date.now(), by: actor.email });
  await logActivity(actor, "staff.role_change", user.uid, { email: b.email, role: b.role }, req);
  return { ok: true };
});
