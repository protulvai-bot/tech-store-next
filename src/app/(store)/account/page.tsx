import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/server/auth";
import { db, firebaseConfigured } from "@/lib/firebase/admin";
import { SignOutButton } from "@/components/SignOutButton";
import { formatTaka } from "@/lib/domain/money.ts";
export const metadata: Metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

const steps = ["Order placed", "Payment confirmed", "Files ready", "Downloaded"];
const stage = (o: any) => (o.orderStatus === "delivered" ? 4 : o.deliveryStatus === "ready" ? 3 : o.paymentStatus === "paid" ? 2 : 1);
export default async function Account() {
  const s = await getSession(); if (!s) redirect("/login?next=/account");
  if (!firebaseConfigured()) return <div className="w sec"><p className="note">Backend not configured.</p></div>;
  const snap = await db().collection("orders").where("userId", "==", s.uid).orderBy("createdAt", "desc").limit(50).get();
  const orders = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  return (
    <div className="w sec">
      <div className="row" style={{ justifyContent: "space-between" }}><h1 className="t">My account</h1><SignOutButton /></div>
      <p className="mu">{s.name || s.email} · {s.email}</p>
      <div className="row" style={{ marginBottom: 20 }}><Link className="btn sm" href="/account/library">Download library</Link><Link className="btn o sm" href="/account/wishlist">Wishlist</Link></div>
      <h2>My orders & tracking</h2>
      {orders.length === 0 ? <p className="empty">No orders yet. <Link href="/products" className="okk">Browse products</Link></p> : orders.map((o) => (
        <div className="panel" key={o.id}>
          <div className="row" style={{ justifyContent: "space-between" }}><b>{o.orderNo}</b><span><span className={`pill ${o.paymentStatus}`}>payment: {o.paymentStatus}</span> <span className={`pill ${o.orderStatus}`}>{String(o.orderStatus).replace("_", " ")}</span></span></div>
          <div className="tl" aria-label={`Progress: ${steps[stage(o) - 1]}`}>{steps.map((x, i) => <span key={x} className={i < stage(o) ? "on" : ""} title={x} />)}</div>
          <p className="sm mu" style={{ margin: "4px 0" }}>{steps[stage(o) - 1]}{o.deliveryStatus === "awaiting_file" ? " — your file is being prepared, we will email you" : ""}{o.paymentStatus === "pending" ? " — waiting for payment verification" : ""}</p>
          <ul className="ck">{(o.items || []).map((i: any) => <li key={i.productId}>{i.name} — {formatTaka(i.price)}</li>)}</ul>
          <b>Total {formatTaka(o.total)}</b>
        </div>))}
    </div>
  );
}
