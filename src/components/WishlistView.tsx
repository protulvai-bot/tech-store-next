"use client";
import Link from "next/link";
import { useCart } from "./CartControls";
import { formatTaka } from "@/lib/domain/money.ts";
export function WishlistView({ products }: { products: { id: string; slug: string; name: string; price: number }[] }) {
  const { wl, toggleWl } = useCart();
  const items = wl.map((id) => products.find((p) => p.id === id)).filter(Boolean) as typeof products;
  if (!items.length) return <p className="empty">Nothing saved yet. <Link href="/products" className="okk">Browse products</Link></p>;
  return <div style={{ maxWidth: 640 }}>{items.map((p) => <div className="line" key={p.id}><Link href={`/products/${p.slug}`}>{p.name}</Link><span>{p.price ? formatTaka(p.price) : "Free"} <button className="btn o sm" onClick={() => toggleWl(p.id)}>Remove</button></span></div>)}</div>;
}
