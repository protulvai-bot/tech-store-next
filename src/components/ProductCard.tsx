import Link from "next/link";
import type { Product } from "@/lib/domain/types.ts";
import { discountPercent, formatTaka } from "@/lib/domain/money.ts";
import { Cover } from "./Cover";
import { AddToCart } from "./CartControls";

export function ProductCard({ p, catName }: { p: Product; catName?: string }) {
  const d = discountPercent(p.price, p.oldPrice);
  return (
    <article className="card">
      <Link href={`/products/${p.slug}`} aria-label={p.name}><div style={{ position: "relative" }}><Cover p={p} />{d > 0 && <span className="dc">-{d}%</span>}</div></Link>
      <div className="cb">
        <span className="lab">{(catName || p.categoryId).toUpperCase()}</span>
        <h3><Link href={`/products/${p.slug}`}>{p.name}</Link></h3>
        <p className="mu sm" style={{ margin: 0 }}>{p.description.slice(0, 90)}{p.description.length > 90 ? "…" : ""}</p>
        <div className="pr" style={{ marginTop: "auto" }}>{p.price === 0 ? "Free" : formatTaka(p.price)}{d > 0 && <s>{formatTaka(p.oldPrice)}</s>}</div>
        <AddToCart product={{ id: p.id, slug: p.slug, price: p.price, categoryId: p.categoryId, deliveryMode: p.deliveryMode, externalUrl: p.externalUrl, gumroadUrl: p.gumroadUrl }} compact />
      </div>
    </article>
  );
}
