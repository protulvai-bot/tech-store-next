import type { Metadata } from "next";
import { loadCatalog } from "@/lib/server/catalog";
import { WishlistView } from "@/components/WishlistView";
export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export const revalidate = 60;
export default async function Wishlist() {
  const { products } = await loadCatalog();
  return <div className="w sec"><h1 className="t">Wishlist</h1><WishlistView products={products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price }))} /></div>;
}
