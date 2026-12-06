import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCatalog } from "@/lib/server/catalog";
import { relatedProducts } from "@/lib/domain/catalogQuery.ts";
import { discountPercent, formatTaka } from "@/lib/domain/money.ts";
import { Cover } from "@/components/Cover";
import { ProductCard } from "@/components/ProductCard";
import { AddToCart, WishlistButton } from "@/components/CartControls";
import { ReviewsBlock } from "@/components/Reviews";

export const revalidate = 60;
type Params = Promise<{ slug: string }>;
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params, p = (await loadCatalog()).products.find((x) => x.slug === slug);
  if (!p) return {};
  const title = p.seo.title || p.name, description = p.seo.description || p.description;
  return { title, description, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title, description, type: "website", images: p.coverImage ? [p.coverImage] : undefined } };
}
export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params, c = await loadCatalog(), p = c.products.find((x) => x.slug === slug);
  if (!p) notFound();
  const d = discountPercent(p.price, p.oldPrice), cat = c.categories.find((x) => x.slug === p.categoryId);
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: p.coverImage ? base + p.coverImage : undefined, brand: { "@type": "Brand", name: "Tech Prothoy" },
    offers: { "@type": "Offer", priceCurrency: "BDT", price: p.price, availability: "https://schema.org/InStock", url: `${base}/products/${p.slug}` },
    ...(p.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount } } : {}) };
  return (
    <div className="w">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="pd">
        <div><Cover p={p} priority /></div>
        <div>
          <span className="lab">{(cat?.name || p.categoryId).toUpperCase()}</span><h1>{p.name}</h1>
          <p className="mu">{p.description}</p>
          <div className="pr">{p.price === 0 ? "Free" : formatTaka(p.price)}{d > 0 && <><s>{formatTaka(p.oldPrice)}</s> <span className="pill paid">-{d}%</span></>}</div>
          <div className="meta"><div>Format<b>{p.format || "—"}</b></div><div>Language<b>{p.language || "—"}</b></div><div>Works on<b>{p.device || "—"}</b></div></div>
          <AddToCart product={{ id: p.id, slug: p.slug, price: p.price, categoryId: p.categoryId, deliveryMode: p.deliveryMode, externalUrl: p.externalUrl, gumroadUrl: p.gumroadUrl }} />
          <div style={{ marginTop: 10 }}><WishlistButton id={p.id} /></div>
          <p className="mu sm">Digital product. After payment your file appears in your account; downloads are available for a limited time.</p>
        </div>
      </div>
      <div className="two"><div className="panel"><h3>What&apos;s included</h3><ul className="ck">{p.includes.map((x) => <li key={x}>{x}</li>)}</ul></div><div className="panel"><h3>What you will learn / get</h3><ul className="ck">{p.learn.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
      <ReviewsBlock productId={p.id} />
      {relatedProducts(c.products, p).length > 0 && <section className="sec"><h2 className="t">Related products</h2><div className="grid">{relatedProducts(c.products, p).map((r) => <ProductCard key={r.id} p={r} catName={cat?.name} />)}</div></section>}
    </div>
  );
}
