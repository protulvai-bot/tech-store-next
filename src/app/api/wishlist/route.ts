import { ApiError, api, readJson } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
export const runtime = "nodejs";
export const GET = api(async () => {
  const u = await requireUser();
  const s = await db().collection("users").doc(u.uid).collection("wishlist").limit(200).get();
  return { ids: s.docs.map((d) => d.id) };
});
export const POST = api(async (req) => {
  const u = await requireUser();
  const b = await readJson<{ productId?: unknown; on?: unknown }>(req, 1000);
  if (typeof b.productId !== "string" || !/^[a-z0-9-]{1,200}$/.test(b.productId)) throw new ApiError(400, "Invalid product.");
  const ref = db().collection("users").doc(u.uid).collection("wishlist").doc(b.productId);
  if (b.on) await ref.set({ addedAt: Date.now() }); else await ref.delete();
  return { ok: true };
});
