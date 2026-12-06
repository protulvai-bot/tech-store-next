import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/server/auth";
import { db, firebaseConfigured } from "@/lib/firebase/admin";
import { DownloadButton } from "@/components/SignOutButton";
export const metadata: Metadata = { title: "Download library", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Library() {
  const s = await getSession(); if (!s) redirect("/login?next=/account/library");
  if (!firebaseConfigured()) return <div className="w sec"><p className="note">Backend not configured.</p></div>;
  const snap = await db().collection("entitlements").where("userId", "==", s.uid).orderBy("createdAt", "desc").limit(100).get();
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  const now = Date.now();
  return (
    <div className="w sec"><h1 className="t">Download library</h1>
      <p className="mu sm">Downloads are available for a limited time and number of downloads. <Link href="/account" className="okk">Back to orders</Link></p>
      {list.length === 0 ? <p className="empty">Nothing here yet. Purchased products appear after your payment is confirmed.</p> : list.map((e) => {
        const expired = e.status === "expired" || (e.expiresAt && e.expiresAt <= now), left = Math.max(0, e.maxDownloads - e.downloadCount);
        const state = e.status === "revoked" ? "revoked" : e.status === "awaiting_file" ? "awaiting_file" : expired ? "expired" : left === 0 ? "expired" : "active";
        return (<div className="panel" key={e.id}><div className="row" style={{ justifyContent: "space-between" }}><b>{e.productName || e.productId}</b><span className={`pill ${state}`}>{state.replace("_", " ")}</span></div>
          <p className="sm mu">Order {e.orderNo || e.orderId}{e.expiresAt ? ` · expires ${new Date(e.expiresAt).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}` : ""} · {left} of {e.maxDownloads} downloads left</p>
          {state === "active" ? <DownloadButton id={e.id} /> : state === "awaiting_file" ? <p className="sm">Your file is being prepared. We will email you when it is ready.</p> : <p className="sm err">Not available. Contact support if you need help.</p>}</div>);
      })}
    </div>
  );
}
