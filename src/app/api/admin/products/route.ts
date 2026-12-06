import { ApiError, api, readJson } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { productFields } from "@/lib/server/inputs";
import { uniqueSlug } from "@/lib/domain/slug.ts";
import { logActivity } from "@/lib/server/audit";
export const runtime = "nodejs";
export const GET = api(async () => {
  await requireRole(["owner", "admin", "staff"]);
  const [s, f] = await Promise.all([db().collection("products").orderBy("order").limit(500).get(), db().collection("productFiles").get()]);
  const withFiles = new Map(f.docs.map((d) => [d.id, ((d.data().files as unknown[]) || []).length]));
  return { products: s.docs.map((d) => ({ id: d.id, ...d.data(), fileCount: withFiles.get(d.id) || 0 })) };
});
export const POST = api(async (req) => {
  const actor = await requireRole(["owner", "admin"]);
  const b = await readJson(req, 20_000), fields = productFields(b, false);
  const taken = new Set((await db().collection("products").select().get()).docs.map((d) => d.id));
  const slug = uniqueSlug(String(fields.name), taken);
  const last = await db().collection("products").orderBy("order", "desc").limit(1).get();
  const now = Date.now();
  await db().collection("products").doc(slug).set({
    oldPrice: 0, featured: false, trending: false, gumroadUrl: "", externalUrl: "", coverImage: "", format: "", device: "", language: "", description: "", includes: [], learn: [],
    ...fields, slug, order: (last.docs[0]?.data().order || 0) + 1, createdDate: new Date(now + 6 * 3600_000).toISOString().slice(0, 10), salesCount: 0, ratingCount: 0, ratingSum: 0, createdAt: now, updatedAt: now,
  });
  await logActivity(actor, "product.create", slug, { name: fields.name }, req);
  return { id: slug };
});
