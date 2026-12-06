import type { Product } from "@/lib/domain/types.ts";
const GR = [["#7957E8", "#2a1a73"], ["#5b6cf0", "#7957E8"], ["#171725", "#4b3aa8"], ["#9a7bff", "#c05cd8"], ["#2b2b4a", "#7957E8"]];
export function Cover({ p, priority = false }: { p: Pick<Product, "name" | "coverImage" | "order" | "categoryId">; priority?: boolean }) {
  if (p.coverImage) return <div className="cv"><img src={p.coverImage} alt={p.name} loading={priority ? "eager" : "lazy"} decoding="async" /></div>;
  const g = GR[p.order % 5];
  return <div className="cv" style={{ background: `linear-gradient(135deg,${g[0]},${g[1]})` }} role="img" aria-label={p.name}><div className="ph">{p.name.slice(0, 34)}</div></div>;
}
