import { api, rateLimit, readJson } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { quote } from "@/lib/server/orders";
export const runtime = "nodejs";
export const POST = api(async (req) => {
  const u = await requireUser();
  await rateLimit("coupon", u.uid, 30, 10 * 60_000);
  const b = await readJson<{ ids?: unknown; code?: unknown }>(req);
  const q = await quote(u.uid, b.ids, b.code ?? "");
  return { subtotal: q.subtotal, discount: q.discount, total: q.total, couponCode: q.couponCode };
});
