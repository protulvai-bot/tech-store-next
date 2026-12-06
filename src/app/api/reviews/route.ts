import { FieldValue } from "firebase-admin/firestore";
import { ApiError, api, rateLimit, readJson } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { cleanText } from "@/lib/domain/validate.ts";
export const runtime = "nodejs";
export const GET = api(async (req) => {
  const pid = new URL(req.url).searchParams.get("productId") || "";
  const s = await db().collection("reviews").where("productId", "==", pid).where("status", "==", "approved").orderBy("createdAt", "desc").limit(30).get();
  return { reviews: s.docs.map((d) => { const x = d.data(); return { id: d.id, userName: x.userName, rating: x.rating, text: x.text, createdAt: x.createdAt }; }) };
});
/** Only customers with a PAID order containing the product may review it (one review per user per product). */
export const POST = api(async (req) => {
  const u = await requireUser();
  await rateLimit("review", u.uid, 5, 60 * 60_000);
  const b = await readJson<{ productId?: unknown; rating?: unknown; text?: unknown }>(req, 5000);
  const pid = cleanText(b.productId, 200), rating = Number(b.rating), text = cleanText(b.text, 1000);
  if (!pid || !Number.isInteger(rating) || rating < 1 || rating > 5 || text.length < 3) throw new ApiError(400, "Provide a rating (1–5) and a short review.");
  const owned = await db().collection("entitlements").where("userId", "==", u.uid).where("productId", "==", pid).limit(5).get();
  if (!owned.docs.some((e) => e.data().status !== "revoked")) throw new ApiError(403, "Only verified buyers can review this product.", "not_buyer");
  const ref = db().collection("reviews").doc(`${u.uid}_${pid}`);
  await db().runTransaction(async (tx) => {
    const exists = (await tx.get(ref)).exists;
    if (exists) throw new ApiError(409, "You have already reviewed this product.");
    tx.set(ref, { productId: pid, userId: u.uid, userName: (u.name || u.email.split("@")[0]).slice(0, 40), rating, text, verifiedPurchase: true, status: "approved", createdAt: Date.now() });
    tx.set(db().collection("products").doc(pid), { ratingCount: FieldValue.increment(1), ratingSum: FieldValue.increment(rating) }, { merge: true });
  });
  return { ok: true };
});
