import Link from "next/link";
import type { Metadata } from "next";
import { loadCatalog } from "@/lib/server/catalog";
import { filterProducts } from "@/lib/domain/catalogQuery.ts";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "All products", description: "Browse ebooks, AI prompt packs, templates, content packs and designs from Tech Prothoy." };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
const num = (v: string) => (v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined);

export default async function Products({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams, { products, categories } = await loadCatalog();
  const q = { q: one(sp.q), cat: one(sp.cat), sort: one(sp.sort) || "featured", min: num(one(sp.min)), max: num(one(sp.max)), lang: one(sp.lang), onlyDiscount: one(sp.offers) === "1" };
  const ids = one(sp.ids).split(",").filter(Boolean);
  let list = filterProducts(products, q);
  if (ids.length) list = list.filter((p) => ids.includes(p.slug));
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const keep = (o: Record<string, string>) => "/products?" + new URLSearchParams({ ...(q.q ? { q: q.q } : {}), ...(q.sort !== "featured" ? { sort: q.sort } : {}), ...o }).toString();
  return (
    <div className="w sec">
      <h1 className="t">{q.cat ? catName[q.cat] || "Products" : "All products"}</h1>
      <div className="fil" role="group" aria-label="Categories"><Link href={keep({})} className={!q.cat ? "on" : ""}>All</Link>{categories.filter((c) => c.visible).map((c) => <Link key={c.slug} href={keep({ cat: c.slug })} className={q.cat === c.slug ? "on" : ""}>{c.name}</Link>)}</div>
      <form className="tools" action="/products">
        <input name="q" defaultValue={q.q} placeholder="Search" aria-label="Search" maxLength={80} />
        {q.cat && <input type="hidden" name="cat" value={q.cat} />}
        <input name="min" type="number" min={0} placeholder="Min ৳" defaultValue={q.min ?? ""} aria-label="Minimum price" style={{ width: 100 }} />
        <input name="max" type="number" min={0} placeholder="Max ৳" defaultValue={q.max ?? ""} aria-label="Maximum price" style={{ width: 100 }} />
        <select name="lang" defaultValue={q.lang} aria-label="Language"><option value="">Any language</option><option>Bangla</option><option>English</option><option>Banglish</option></select>
        <select name="sort" defaultValue={q.sort} aria-label="Sort"><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="popular">Most popular</option><option value="name">Name</option></select>
        <label className="sm" style={{ alignSelf: "center" }}><input type="checkbox" name="offers" value="1" defaultChecked={q.onlyDiscount} /> Offers only</label>
        <button className="btn sm">Apply</button>
      </form>
      <p className="mu sm" role="status">{list.length} product{list.length === 1 ? "" : "s"}</p>
      {list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} catName={catName[p.categoryId]} />)}</div> : <p className="empty">No products match. <Link href="/products" className="okk">Clear filters</Link></p>}
    </div>
  );
}
