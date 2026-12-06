import type { Product } from "./types.ts";
export interface Query { q?: string; cat?: string; sort?: string; min?: number; max?: number; lang?: string; onlyDiscount?: boolean }
export function filterProducts(list: Product[], q: Query): Product[] {
  const t = (q.q || "").trim().toLowerCase().slice(0, 80);
  let r = list.filter((p) => p.status === "published");
  if (q.cat) r = r.filter((p) => p.categoryId === q.cat);
  if (q.lang) r = r.filter((p) => p.language.toLowerCase().includes(q.lang!.toLowerCase()));
  if (typeof q.min === "number") r = r.filter((p) => p.price >= q.min!);
  if (typeof q.max === "number") r = r.filter((p) => p.price <= q.max!);
  if (q.onlyDiscount) r = r.filter((p) => p.oldPrice > p.price);
  if (t) r = r.filter((p) => (p.name + " " + p.description + " " + p.categoryId + " " + p.language).toLowerCase().includes(t));
  const s = q.sort || "featured";
  const by: Record<string, (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order,
    newest: (a, b) => b.createdDate.localeCompare(a.createdDate) || a.order - b.order,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    popular: (a, b) => b.salesCount - a.salesCount || a.order - b.order,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return [...r].sort(by[s] || by.featured);
}
export const relatedProducts = (list: Product[], p: Product, n = 4): Product[] =>
  list.filter((x) => x.id !== p.id && x.status === "published" && x.categoryId === p.categoryId).slice(0, n);
