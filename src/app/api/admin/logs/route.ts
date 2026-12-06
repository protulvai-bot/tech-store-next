import { api } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";
export const GET = api(async (req) => {
  await requireRole(["owner", "admin"]);
  const kind = new URL(req.url).searchParams.get("kind") === "logins" ? "loginHistory" : "activityLogs";
  const snap = await db().collection(kind).orderBy("at", "desc").limit(150).get();
  return { kind, rows: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
});
