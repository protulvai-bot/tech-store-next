import { api } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";
export const GET = api(async (req) => {
  await requireRole(["owner", "admin"]);
  const p = new URL(req.url).searchParams;
  let q: FirebaseFirestore.Query = db().collection("payments");
  if (p.get("gateway")) q = q.where("gateway", "==", p.get("gateway"));
  if (p.get("status")) q = q.where("status", "==", p.get("status"));
  const snap = await q.orderBy("createdAt", "desc").limit(200).get();
  return { payments: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
});
