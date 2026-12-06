import { ApiError, api, readJson } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { normalizeCouponCode } from "@/lib/domain/validate.ts";
import { logActivity } from "@/lib/server/audit";
import { couponFields } from "@/lib/server/inputs";
export const runtime = "nodejs";
export const GET = api(async () => {
  await requireRole(["owner", "admin"]);
  const s = await db().collection("coupons").limit(200).get();
  return { coupons: s.docs.map((d) => ({ code: d.id, ...d.data() })) };
});
export const POST = api(async (req) => {
  const actor = await requireRole(["owner", "admin"]);
  const b = await readJson(req, 3000), code = normalizeCouponCode(b.code);
  if (!code) throw new ApiError(400, "Code must be 3–32 characters: letters, numbers, - or _.");
  const ref = db().collection("coupons").doc(code);
  if ((await ref.get()).exists) throw new ApiError(409, "A coupon with this code already exists.");
  await ref.set({ ...couponFields(b), usedCount: 0, createdAt: Date.now() });
  await logActivity(actor, "coupon.create", code, {}, req);
  return { ok: true };
});
