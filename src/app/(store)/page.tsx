import Link from "next/link";
import { loadCatalog } from "@/lib/server/catalog";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { FAQ } from "@/content/pages";
import { discountPercent } from "@/lib/domain/money.ts";
import { getPublicSettings } from "@/lib/server/settings";

export const revalidate = 60;
export default async function Home() {
  const [{ products, categories, bundles }, st] = await Promise.all([loadCatalog(), getPublicSettings()]);
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const sec = (title: string, list: typeof products, href?: string) => list.length > 0 && (
    <section className="sec"><div className="w"><div className="row" style={{ justifyContent: "space-between" }}><h2 className="t">{title}</h2>{href && <Link className="btn o sm" href={href}>See all</Link>}</div>
      <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} catName={catName[p.categoryId]} />)}</div></div></section>
  );
  const byDate = [...products].sort((a, b) => b.createdDate.localeCompare(a.createdDate) || a.order - b.order);
  const offers = products.filter((p) => discountPercent(p.price, p.oldPrice) > 0);
  const best = [...products].filter((p) => p.price > 0).sort((a, b) => b.salesCount - a.salesCount || a.order - b.order).slice(0, 4);
  return (
    <>
      <section className="hero"><div className="w">
        <span className="lab" style={{ color: "var(--li)" }}>BY TECH PROTHOY</span>
        <h1>Ebooks, AI prompt packs & digital tools for creators.</h1>
        <p>Practical Bangla and English guides, templates and designs. Pay securely, download instantly from your account.</p>
        <div className="row"><Link className="btn l" href="/products">Browse products</Link><Link className="btn o" href="/faq">How it works</Link></div>
      </div></section>
      {st.banners.length > 0 && <section className="sec" style={{ paddingBottom: 0 }}><div className="w"><div className="grid">{st.banners.map((b, i) => <a key={i} href={b.href || "/products"} className="note" style={{ display: "block" }}><b>{b.title}</b><br /><span className="mu sm">{b.text}</span></a>)}</div></div></section>}
      <section className="sec"><div className="w"><h2 className="t">Categories</h2><div className="fil">{categories.filter((c) => c.visible).map((c) => <Link key={c.slug} href={`/products?cat=${c.slug}`}>{c.name}</Link>)}</div></div></section>
      {sec("Featured", products.filter((p) => p.featured).slice(0, 4), "/products?sort=featured")}
      {sec("Trending", products.filter((p) => p.trending).slice(0, 4))}
      {sec("Best sellers", best.filter((p) => p.salesCount > 0))}
      {sec("New arrivals", byDate.slice(0, 4), "/products?sort=newest")}
      {sec("Special offers", offers.slice(0, 4))}
      {bundles.length > 0 && <section className="sec"><div className="w"><h2 className="t">Collections</h2><div className="grid">{bundles.map((b) => <Link key={b.slug} href={`/products?ids=${b.productSlugs.join(",")}`} className="card"><div className="cv" style={{ background: `linear-gradient(135deg,${b.gradient})` }}><div className="ph">{b.name}</div></div><div className="cb"><p className="mu sm" style={{ margin: 0 }}>{b.description} · {b.productSlugs.length} items</p></div></Link>)}</div></div></section>}
      <section className="sec"><div className="w" style={{ maxWidth: 760 }}><h2 className="t">FAQ</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p className="mu">{a}</p></details>)}</div></section>
      <section className="sec"><div className="w" style={{ maxWidth: 560 }}><h2 className="t">Newsletter</h2><p className="mu">New guides and offers from Tech Prothoy. No spam.</p><NewsletterForm /></div></section>
    </>
  );
}
