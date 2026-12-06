import type { Metadata } from "next";
import { loadCatalog } from "@/lib/server/catalog";
import { getPublicSettings } from "@/lib/server/settings";
import { isPurchasable } from "@/lib/domain/pricing.ts";
import { CheckoutView } from "@/components/CheckoutView";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Checkout() {
  const [{ products }, st] = await Promise.all([loadCatalog(), getPublicSettings()]);
  return <div className="w sec"><h1 className="t">Checkout</h1>
    <CheckoutView products={products.filter(isPurchasable).map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, gumroadUrl: p.gumroadUrl }))}
      nagadNumber={st.manualNagadNumber} manualEnabled={st.manualNagadEnabled} /></div>;
}
