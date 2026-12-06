"use client";
import Link from "next/link";
import { useCart } from "./CartControls";
import { formatTaka } from "@/lib/domain/money.ts";
interface P { id: string; slug: string; name: string; price: number }
export function CartView({ products }: { products: P[] }) {
  const { cart, remove, clear } = useCart();
  const items = cart.map((id) => products.find((p) => p.id === id)).filter((p): p is P => !!p);
  if (items.length === 0) return <p className="empty">Your cart is empty. <Link href="/products" className="okk">Browse products</Link></p>;
  const sub = items.reduce((s, p) => s + p.price, 0);
  return (
    <div style={{ maxWidth: 640 }}>
      {items.map((p) => <div className="line" key={p.id}><Link href={`/products/${p.slug}`}>{p.name}</Link><span>{formatTaka(p.price)} <button className="btn o sm" onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`}>Remove</button></span></div>)}
      <div className="line tot"><span>Subtotal</span><span>{formatTaka(sub)}</span></div>
      <p className="mu sm">Final price and coupons are calculated securely by our server at checkout.</p>
      <div className="row"><Link className="btn" href="/checkout">Proceed to checkout</Link><button className="btn o" onClick={clear}>Clear cart</button></div>
    </div>
  );
}
