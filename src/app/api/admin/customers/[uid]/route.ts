import { ApiError, api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { adminAuth, db } from "@/lib/firebase/admin";
import { logActivity } from "@/lib/server/audit";
export const runtime = "nodejs";
/** Suspend / reactivate a customer: disables the Firebase account AND revokes sessions. Staff accounts cannot be suspended here. */
export const PATCH = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  const { uid } = await ctx.params;
  const b = await readJson<{ status?: string; confirm?: string }>(req, 1000);
  if (b.status !== "active" && b.status !== "suspended") throw new ApiError(400, "Invalid status.");
  requireConfirm(b, b.status === "suspended" ? "SUSPEND" : "REACTIVATE");
  const user = await adminAuth().getUser(uid).catch(() => null);
  if (!user) throw new ApiError(404, "Customer not found.");
  if (user.customClaims?.role) throw new ApiError(400, "Staff accounts are managed in Settings → Staff.");
  await adminAuth().updateUser(uid, { disabled: b.status === "suspended" });
  if (b.status === "suspended") await adminAuth().revokeRefreshTokens(uid);
  await db().collection("users").doc(uid).set({ status: b.status }, { merge: true });
  await logActivity(actor, "customer." + b.status, uid, { email: user.email }, req);
  return { ok: true };
});
