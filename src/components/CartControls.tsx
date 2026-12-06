"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";

interface Ctx { cart: string[]; wl: string[]; add: (id: string) => void; remove: (id: string) => void; clear: () => void; toggleWl: (id: string) => void }
const C = createContext<Ctx>({ cart: [], wl: [], add() {}, remove() {}, clear() {}, toggleWl() {} });
const read = (k: string): string[] => { try { const a = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(a) ? a.filter((x) => typeof x === "string").slice(0, 50) : []; } catch { return []; } };
const write = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<string[]>([]), [wl, setWl] = useState<string[]>([]);
  useEffect(() => { setCart(read("ts_cart")); setWl(read("ts_wl")); }, []);
  const add = useCallback((id: string) => setCart((c) => { const n = c.includes(id) ? c : [...c, id]; write("ts_cart", n); return n; }), []);
  const remove = useCallback((id: string) => setCart((c) => { const n = c.filter((x) => x !== id); write("ts_cart", n); return n; }), []);
  const clear = useCallback(() => { setCart([]); write("ts_cart", []); }, []);
  const toggleWl = useCallback((id: string) => setWl((w) => {
    const on = !w.includes(id), n = on ? [...w, id] : w.filter((x) => x !== id); write("ts_wl", n);
    fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: id, on }) }).catch(() => {}); // syncs only when signed in
    return n;
  }), []);
  return <C.Provider value={{ cart, wl, add, remove, clear, toggleWl }}>{children}</C.Provider>;
}
export const useCart = () => useContext(C);
export const CartCount = () => { const { cart } = useCart(); return <Link className="ic" href="/cart" aria-label={`Cart, ${cart.length} items`}>Cart{cart.length > 0 && <span className="bdg">{cart.length}</span>}</Link>; };

interface P { id: string; slug: string; price: number; categoryId: string; deliveryMode: string; externalUrl: string; gumroadUrl: string }
export function AddToCart({ product: p, compact = false }: { product: P; compact?: boolean }) {
  const { cart, add } = useCart();
  const buyable = p.price > 0 && p.categoryId !== "free" && p.categoryId !== "services" && p.deliveryMode !== "external";
  if (!buyable) return p.externalUrl ? <a className="btn o sm" href={p.externalUrl} target="_blank" rel="noopener noreferrer">{p.price === 0 ? "Get it free" : "Order via Facebook"}</a> : <Link className="btn o sm" href={`/products/${p.slug}`}>View</Link>;
  const inCart = cart.includes(p.id);
  return (
    <div className="row" style={{ marginTop: 6 }}>
      {inCart ? <Link className="btn sm" href="/cart">In cart — checkout</Link> : <button type="button" className={"btn sm" + (compact ? "" : "")} onClick={() => add(p.id)}>Add to cart</button>}
      {!compact && p.gumroadUrl && <a className="btn o sm" href={p.gumroadUrl} target="_blank" rel="noopener noreferrer">Buy on Gumroad</a>}
    </div>
  );
}
export function WishlistButton({ id }: { id: string }) {
  const { wl, toggleWl } = useCart(); const on = wl.includes(id);
  return <button type="button" className="btn o sm" aria-pressed={on} onClick={() => toggleWl(id)}>{on ? "Saved ✓" : "♡ Save"}</button>;
}
