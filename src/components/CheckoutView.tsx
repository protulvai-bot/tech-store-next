"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "./CartControls";
import { formatTaka } from "@/lib/domain/money.ts";

interface P { id: string; slug: string; name: string; price: number; gumroadUrl: string }
interface Quote { subtotal: number; discount: number; total: number; couponCode: string | null }
async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || "Request failed."), { status: r.status }); return d;
}
export function CheckoutView({ products, nagadNumber, manualEnabled }: { products: P[]; nagadNumber: string; manualEnabled: boolean }) {
  const { cart, clear } = useCart();
  const items = useMemo(() => cart.map((id) => products.find((p) => p.id === id)).filter((p): p is P => !!p), [cart, products]);
  const ids = items.map((p) => p.id).join(",");
  const [code, setCode] = useState(""), [q, setQ] = useState<Quote | null>(null), [err, setErr] = useState(""), [auth, setAuth] = useState(true), [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState(""), [trx, setTrx] = useState(""), [done, setDone] = useState<{ orderNo: string; total: number } | null>(null);

  async function price(c: string) {
    if (!items.length) return;
    try { setErr(""); setQ(await post("/api/coupons/validate", { ids: items.map((p) => p.id), code: c })); }
    catch (e: any) { if (e.status === 401) setAuth(false); else setErr(e.message); if (c) setQ(null); }
  }
  useEffect(() => { if (ids) price(""); }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  async function placeManual(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const d = await post("/api/orders", { method: "manual_nagad", ids: items.map((p) => p.id), couponCode: q?.couponCode || "", manual: { senderNumber: phone, trxId: trx } }); clear(); setDone(d); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  if (done) return <div className="panel" style={{ maxWidth: 560 }}><h2>Order {done.orderNo} received</h2><p>We received your Transaction ID for {formatTaka(done.total)}. <b>Your payment is pending verification</b>: an admin checks it against the Nagad merchant account and your files are then unlocked automatically. You will get an email once confirmed.</p><Link className="btn" href="/account">Track my order</Link></div>;
  if (!auth) return <p className="note">Please <Link href="/login?next=/checkout" className="okk">sign in</Link> (and verify your email) to continue.</p>;
  if (!items.length) return <p className="empty">Your cart is empty. <Link href="/products" className="okk">Browse products</Link></p>;
  return (
    <div className="two" style={{ alignItems: "start" }}>
      <div className="panel"><h2>Order summary</h2>
        {items.map((p) => <div className="line" key={p.id}><span>{p.name}</span><span>{formatTaka(p.price)}</span></div>)}
        <div className="row" style={{ margin: "12px 0" }}><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" maxLength={32} /><button className="btn o sm" type="button" onClick={() => price(code)}>Apply</button></div>
        {q && <><div className="line"><span>Subtotal</span><span>{formatTaka(q.subtotal)}</span></div>{q.discount > 0 && <div className="line"><span>Discount ({q.couponCode})</span><span>-{formatTaka(q.discount)}</span></div>}<div className="line tot"><span>Total</span><span>{formatTaka(q.total)}</span></div></>}
        <p role="alert" className="err">{err}</p>
      </div>
      <div className="panel"><h2>Payment</h2>
        <div className="note"><b>Online gateways (card, bKash, Nagad, Rocket via SSLCommerz / aamarPay):</b> not available yet. They need merchant credentials and will appear here when enabled.</div>
        {manualEnabled ? <form onSubmit={placeManual} className="fm" style={{ maxWidth: "none" }}>
          <b>Pay manually with Nagad</b>
          <p className="sm mu">Step 1: send {q ? formatTaka(q.total) : "the total"} to Nagad number <b>{nagadNumber}</b> using Send Money. Step 2: enter your Nagad number and the Transaction ID below. Step 3: we verify it, then unlock your files.</p>
          <label htmlFor="ph">Your Nagad number</label><input id="ph" inputMode="numeric" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
          <label htmlFor="tx">Transaction ID</label><input id="tx" required value={trx} onChange={(e) => setTrx(e.target.value)} placeholder="e.g. 7K3M9ABC" maxLength={20} />
          <button className="btn" disabled={busy || !q} style={{ marginTop: 10 }}>{busy ? "Submitting…" : "Submit payment for verification"}</button>
        </form> : <p className="mu">Manual payment is currently unavailable.</p>}
        {items.some((p) => p.gumroadUrl) && <><hr style={{ border: 0, borderTop: "1px solid var(--bd)", margin: "16px 0" }} /><b>Or buy on Gumroad (international cards)</b>{items.filter((p) => p.gumroadUrl).map((p) => <div key={p.id} className="line"><span className="sm">{p.name}</span><a className="btn o sm" href={p.gumroadUrl} target="_blank" rel="noopener noreferrer">Buy on Gumroad</a></div>)}</>}
      </div>
    </div>
  );
}
