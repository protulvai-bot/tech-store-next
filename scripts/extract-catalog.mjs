// Read-only extraction of catalog data from the ORIGINAL index.html into data/catalog.json.
// Usage: node scripts/extract-catalog.mjs <path-to-original-index.html>
import fs from "node:fs";
import vm from "node:vm";
const src = fs.readFileSync(process.argv[2] || "../proj/index.html", "utf8");

function grab(startMarker) {
  const s = src.indexOf(startMarker);
  if (s < 0) throw new Error("marker not found: " + startMarker);
  let i = src.indexOf("[", s), depth = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const ch = src[j];
    if (q) { if (ch === "\\") j++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { q = ch; continue; }
    if (ch === "[") depth++;
    if (ch === "]" && --depth === 0) return src.slice(i, j + 1);
  }
  throw new Error("unbalanced: " + startMarker);
}
const ev = (code) => vm.runInNewContext("(" + code + ")");
const categories = ev(grab("const C=[")).map((c, i) => ({ slug: c.s, name: c.en, nameBn: c.bn, description: c.d, order: i, visible: true }));
const rows = ev(grab("let S=["));
const bundles = ev(grab("const K=[")).map((k) => ({ slug: k.s, name: k.n, description: k.d, productOrders: k.ids, gradient: k.g }));

const slugify = (t) => t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product";
const seen = new Map();
const products = rows.map((r, k) => {
  let slug = slugify(r[0]); const n = (seen.get(slug) || 0) + 1; seen.set(slug, n); if (n > 1) slug += "-" + n;
  const link = r[12] || "";
  const external = r[1] === "free" || r[1] === "services";
  return {
    slug, order: k + 1, name: r[0], categoryId: r[1], description: r[2], price: r[3], oldPrice: r[4],
    createdDate: r[5], featured: !!r[6], format: r[7], device: r[8], includes: r[9], learn: r[10], language: r[11],
    gumroadUrl: link.includes("gumroad.com") ? link : "", externalUrl: link.includes("gumroad.com") ? "" : link,
    coverImage: r[13] ? "/" + r[13] : "",
    deliveryMode: external ? "external" : "gumroad", status: "published", trending: false,
    seo: { title: r[0] + " | Tech Store", description: r[2] },
  };
});
// bundle ids in the original are 1-based positions in S
bundles.forEach((b) => { b.productSlugs = b.productOrders.map((o) => products[o - 1]?.slug).filter(Boolean); delete b.productOrders; });
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/catalog.json", JSON.stringify({ source: "index.html (original)", categories, products, bundles }, null, 1));
console.log(JSON.stringify({ categories: categories.length, products: products.length, bundles: bundles.length, withCover: products.filter((p) => p.coverImage).length, gumroad: products.filter((p) => p.gumroadUrl).length }));
