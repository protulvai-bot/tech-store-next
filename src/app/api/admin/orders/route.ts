import { api } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";
/** Filters: status, payment, from/to (YYYY-MM-DD, Dhaka), q (order no / email / name, matched in memory on the filtered page). */
export const GET = api(async (req) => {
  await requireRole(["owner", "admin", "staff"]);
  const p = new URL(req.url).searchParams;
  let q: FirebaseFirestore.Query = db().collection("orders");
  const st = p.get("status"), pay = p.get("payment");
  if (st) q = q.where("orderStatus", "==", st);
  if (pay) q = q.where("paymentStatus", "==", pay);
  const t = (s: string | null, end = false) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + "T00:00:00+06:00") + (end ? 86_400_000 - 1 : 0) : null);
  const from = t(p.get("from")), to = t(p.get("to"), true);
  q = q.orderBy("createdAt", "desc");
  if (from) q = q.where("createdAt", ">=", from);
  if (to) q = q.where("createdAt", "<=", to);
  const snap = await q.limit(200).get();
  const term = (p.get("q") || "").toLowerCase().trim().slice(0, 80);
  let orders = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as any[];
  if (term) orders = orders.filter((o) => `${o.orderNo} ${o.email} ${o.customerName}`.toLowerCase().includes(term));
  return { orders };
});
