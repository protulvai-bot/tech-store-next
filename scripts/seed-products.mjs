// Seeds data/catalog.json into Firestore. DRY RUN by default; --apply writes. Create-only: never overwrites existing docs.
import fs from "node:fs";
import { initAdmin } from "./_guard.mjs";
const apply = process.argv.includes("--apply");
const cat = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
console.log(`${apply ? "APPLY" : "DRY RUN"}: ${cat.products.length} products, ${cat.categories.length} categories`);
if (!apply) { cat.products.forEach((p) => console.log(" would create", p.slug, p.price, p.gumroadUrl || p.externalUrl || "-")); console.log("Re-run with --apply (dev project/emulator only)."); process.exit(0); }
await initAdmin();
const { getFirestore } = await import("firebase-admin/firestore");
const db = getFirestore(); let created = 0, skipped = 0;
for (const p of cat.products) {
  try { await db.collection("products").doc(p.slug).create({ ...p, salesCount: 0, ratingCount: 0, ratingSum: 0, createdAt: Date.now(), updatedAt: Date.now() }); created++; } catch { skipped++; }
}
for (const c of cat.categories) { try { await db.collection("categories").doc(c.slug).create(c); } catch {} }
await db.collection("settings").doc("public").create({ siteName: "Tech Store", logoUrl: "", manualNagadNumber: "01795480496", manualNagadEnabled: true, contact: { email: "techprothoy@gmail.com", facebook: "https://www.facebook.com/TechProthoy", whatsapp: "https://whatsapp.com/channel/0029VbEbYSH4Spk9FcXSzw25" }, social: { facebook: "https://www.facebook.com/TechProthoy", whatsapp: "https://whatsapp.com/channel/0029VbEbYSH4Spk9FcXSzw25" }, banners: [], enabledPaymentMethods: ["manual_nagad", "gumroad"] }).catch(() => {});
console.log({ created, skipped });
