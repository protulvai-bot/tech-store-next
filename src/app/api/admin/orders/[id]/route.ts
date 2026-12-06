import { ApiError, api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { fulfillOrder, refundOrder, rejectManualPayment } from "@/lib/server/orders";
import { logActivity } from "@/lib/server/audit";
import { cleanText } from "@/lib/domain/validate.ts";
export const runtime = "nodejs";

export const GET = api(async (_r, ctx) => {
  await requireRole(["owner", "admin", "staff"]);
  const { id } = await ctx.params, d = db();
  const o = await d.collection("orders").doc(id).get();
  if (!o.exists) throw new ApiError(404, "Order not found.");
  const [pay, ents, logs] = await Promise.all([
    d.collection("payments").doc(o.data()!.paymentId).get(),
    d.collection("entitlements").where("orderId", "==", id).get(),
    d.collection("downloadLogs").where("orderId", "==", id).orderBy("at", "desc").limit(20).get(),
  ]);
  return { order: { id, ...o.data() }, payment: pay.exists ? { id: pay.id, ...pay.data() } : null, entitlements: ents.docs.map((e) => ({ id: e.id, ...e.data() })), downloads: logs.docs.map((l) => l.data()) };
});

/** Critical actions need role owner/admin AND an explicit confirm token; every action is written to the activity log. */
export const POST = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  const { id } = await ctx.params;
  const b = await readJson<{ action?: string; confirm?: string; reason?: unknown }>(req, 5000);
  const reason = cleanText(b.reason, 300);
  if (b.action === "verify_payment") {
    requireConfirm(b, "VERIFY-PAYMENT");
    const o = (await db().collection("orders").doc(id).get()).data(), p = o && (await db().collection("payments").doc(o.paymentId).get()).data();
    if (!o || !p) throw new ApiError(404, "Order not found.");
    if (p.gateway !== "manual_nagad") throw new ApiError(400, "Only manual payments are verified by hand; gateway payments are verified automatically.");
    // Admin attests that the TrxID/amount was checked in the Nagad merchant app; values are matched against the stored payment.
    const r = await fulfillOrder(id, { status: "success", amount: p.amount, currency: p.currency, tranId: p.tranId }, actor.email);
    await logActivity(actor, "payment.verify_manual", id, { orderNo: o.orderNo, amount: p.amount, already: r.already }, req);
    return { ok: true, already: r.already };
  }
  if (b.action === "reject_payment") { requireConfirm(b, "REJECT-PAYMENT"); await rejectManualPayment(id, reason || "Rejected by admin", actor.email); await logActivity(actor, "payment.reject_manual", id, { reason }, req); return { ok: true }; }
  if (b.action === "refund") { requireConfirm(b, "REFUND"); if (!reason) throw new ApiError(400, "A refund reason is required."); await refundOrder(id, reason, actor.email); await logActivity(actor, "order.refund", id, { reason }, req); return { ok: true }; }
  if (b.action === "cancel") {
    requireConfirm(b, "CANCEL-ORDER");
    const ref = db().collection("orders").doc(id), o = (await ref.get()).data();
    if (!o || o.orderStatus !== "awaiting_payment") throw new ApiError(409, "Only unpaid orders can be cancelled.");
    await ref.update({ orderStatus: "cancelled", paymentStatus: "cancelled", updatedAt: Date.now() });
    await db().collection("payments").doc(o.paymentId).update({ status: "cancelled", updatedAt: Date.now() });
    await logActivity(actor, "order.cancel", id, { reason }, req); return { ok: true };
  }
  throw new ApiError(400, "Unknown action.");
});
