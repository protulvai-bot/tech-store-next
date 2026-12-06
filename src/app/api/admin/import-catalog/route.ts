import seed from "../../../../../data/catalog.json";
import { api, readJson, requireConfirm } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { logActivity } from "@/lib/server/audit";
export const runtime = "nodejs";
/** Seeds products/categories from the migrated original catalog. NEVER overwrites an existing product (create-only), so admin edits and sales counters are safe. */
export const POST = api(async (req) => {
  const actor = await requireRole(["owner"]);
  const b = await readJson(req, 500); requireConfirm(b, "IMPORT-CATALOG");
  const d = db(); let created = 0, skipped = 0;
  for (const p of seed.products as any[]) {
    const ref = d.collection("products").doc(p.slug);
    try { await ref.create({ ...p, salesCount: 0, ratingCount: 0, ratingSum: 0, createdAt: Date.now(), updatedAt: Date.now() }); created++; } catch { skipped++; }
  }
  for (const c of seed.categories as any[]) { try { await d.collection("categories").doc(c.slug).create(c); } catch { /* exists */ } }
  await logActivity(actor, "catalog.import", "products", { created, skipped }, req);
  return { created, skipped };
});
