import { ApiError, api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { productFields } from "@/lib/server/inputs";
import { logActivity } from "@/lib/server/audit";
export const runtime = "nodejs";
export const PATCH = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  const { id } = await ctx.params, ref = db().collection("products").doc(id);
  if (!(await ref.get()).exists) throw new ApiError(404, "Product not found.");
  const fields = productFields(await readJson(req, 20_000), true);
  await ref.update({ ...fields, updatedAt: Date.now() });
  await logActivity(actor, "product.update", id, { fields: Object.keys(fields) }, req);
  return { ok: true };
});
/** Products with sales are never hard-deleted (order history must stay intact): they are archived to draft instead. */
export const DELETE = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  requireConfirm(await readJson(req, 500), "DELETE-PRODUCT");
  const { id } = await ctx.params, ref = db().collection("products").doc(id), s = await ref.get();
  if (!s.exists) throw new ApiError(404, "Product not found.");
  if ((s.data()!.salesCount || 0) > 0) { await ref.update({ status: "draft", updatedAt: Date.now() }); await logActivity(actor, "product.archive", id, {}, req); return { ok: true, archived: true }; }
  await ref.delete(); await db().collection("productFiles").doc(id).delete();
  await logActivity(actor, "product.delete", id, {}, req); return { ok: true, archived: false };
});
