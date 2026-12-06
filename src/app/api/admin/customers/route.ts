import { api } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";
export const GET = api(async (req) => {
  await requireRole(["owner", "admin", "staff"]);
  const uid = new URL(req.url).searchParams.get("uid");
  if (uid) {
    const [u, orders, ents] = await Promise.all([
      db().collection("users").doc(uid).get(),
      db().collection("orders").where("userId", "==", uid).orderBy("createdAt", "desc").limit(50).get(),
      db().collection("entitlements").where("userId", "==", uid).orderBy("createdAt", "desc").limit(50).get(),
    ]);
    return { customer: { id: uid, ...u.data() }, orders: orders.docs.map((d) => ({ id: d.id, ...d.data() })), entitlements: ents.docs.map((d) => ({ id: d.id, ...d.data() })) };
  }
  const snap = await db().collection("users").orderBy("createdAt", "desc").limit(200).get();
  return { customers: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
});
