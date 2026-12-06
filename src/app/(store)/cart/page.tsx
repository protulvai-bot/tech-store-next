import type { Metadata } from "next";
import { loadCatalog } from "@/lib/server/catalog";
import { isPurchasable } from "@/lib/domain/pricing.ts";
import { CartView } from "@/components/CartView";
export const metadata: Metadata = { title: "Your cart", robots: { index: false } };
export const revalidate = 60;
export default async function Cart() {
  const { products } = await loadCatalog();
  return <div className="w sec"><h1 className="t">Your cart</h1><CartView products={products.filter(isPurchasable).map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price }))} /></div>;
}
