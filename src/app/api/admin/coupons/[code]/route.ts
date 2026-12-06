import { ApiError, api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { normalizeCouponCode } from "@/lib/domain/validate.ts";
import { logActivity } from "@/lib/server/audit";
import { couponFields } from "@/lib/server/inputs";
export const runtime = "nodejs";
export const PATCH = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  const code = normalizeCouponCode((await ctx.params).code); if (!code) throw new ApiError(400, "Bad code.");
  const ref = db().collection("coupons").doc(code); if (!(await ref.get()).exists) throw new ApiError(404, "Coupon not found.");
  await ref.update({ ...couponFields(await readJson(req, 3000)), updatedAt: Date.now() });
  await logActivity(actor, "coupon.update", code, {}, req); return { ok: true };
});
export const DELETE = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  requireConfirm(await readJson(req, 500), "DELETE-COUPON");
  const code = normalizeCouponCode((await ctx.params).code); if (!code) throw new ApiError(400, "Bad code.");
  await db().collection("coupons").doc(code).delete();
  await logActivity(actor, "coupon.delete", code, {}, req); return { ok: true };
});
