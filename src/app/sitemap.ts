import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/server/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const c = await loadCatalog();
  return [
    ...["", "/products", "/about", "/contact", "/faq", "/privacy", "/terms", "/refund"].map((p) => ({ url: base + p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...c.products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.createdDate, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
