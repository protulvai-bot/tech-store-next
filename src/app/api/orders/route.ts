import { ApiError, api, rateLimit, readJson } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { createManualNagadOrder } from "@/lib/server/orders";
import { getPublicSettings } from "@/lib/server/settings";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";

export const GET = api(async () => {
  const u = await requireUser();
  const s = await db().collection("orders").where("userId", "==", u.uid).orderBy("createdAt", "desc").limit(50).get();
  return { orders: s.docs.map((d) => ({ id: d.id, ...d.data() })) };
});

/** Creates the order BEFORE payment. Card/wallet gateways (SSLCommerz, aamarPay) are wired in Phase 5 and are NOT active yet. */
export const POST = api(async (req) => {
  const u = await requireUser();
  if (!u.emailVerified) throw new ApiError(403, "Please verify your email address, then sign in again, before ordering.", "email_unverified");
  await rateLimit("order", u.uid, 10, 60 * 60_000);
  const b = await readJson<{ ids?: unknown; couponCode?: unknown; method?: string; manual?: { senderNumber?: unknown; trxId?: unknown } }>(req);
  if (b.method === "manual_nagad") {
    const st = await getPublicSettings();
    if (!st.manualNagadEnabled) throw new ApiError(400, "Manual Nagad payment is currently disabled.");
    return createManualNagadOrder({ uid: u.uid, email: u.email, name: u.name }, b.ids, b.couponCode, { senderNumber: b.manual?.senderNumber, trxId: b.manual?.trxId });
  }
  if (b.method === "sslcommerz" || b.method === "aamarpay")
    throw new ApiError(501, "This payment gateway is not configured yet. Merchant credentials are required.", "gateway_not_configured");
  throw new ApiError(400, "Unknown payment method.");
});
