"use client";
import { useState } from "react";
import { Err, Pill, taka, useLoad, when } from "../ui";
export default function Payments() {
  const [g, setG] = useState(""), [s, setS] = useState(""), qs = new URLSearchParams(Object.entries({ gateway: g, status: s }).filter(([, v]) => v)).toString();
  const { data, error } = useLoad<any>("/api/admin/payments" + (qs ? "?" + qs : ""));
  return (<div><h1 className="t">Payments</h1><Err m={error} />
    <div className="tools"><select aria-label="Gateway" value={g} onChange={(e) => setG(e.target.value)}><option value="">All gateways</option>{["sslcommerz", "aamarpay", "manual_nagad", "gumroad"].map((x) => <option key={x}>{x}</option>)}</select>
      <select aria-label="Status" value={s} onChange={(e) => setS(e.target.value)}><option value="">All statuses</option>{["pending", "processing", "paid", "failed", "cancelled", "refunded"].map((x) => <option key={x}>{x}</option>)}</select></div>
    <div className="tw"><table><thead><tr><th>Gateway</th><th>Transaction</th><th>Order</th><th>Amount</th><th>Status</th><th>Verification</th><th>Date</th></tr></thead><tbody>{(data?.payments || []).map((p: any) => <tr key={p.id}><td>{p.gateway}</td><td>{p.tranId}{p.manual?.trxId ? <><br /><span className="sm mu">Trx {p.manual.trxId}</span></> : null}</td><td>{p.orderNo}</td><td>{taka(p.amount)}</td><td><Pill s={p.status} /></td><td>{p.verifiedAt ? `${p.verification?.method} · ${when(p.verifiedAt)}` : "—"}</td><td>{when(p.createdAt)}</td></tr>)}
      {data && !data.payments.length && <tr><td colSpan={7} className="empty">No transactions yet.</td></tr>}</tbody></table></div></div>);
}
