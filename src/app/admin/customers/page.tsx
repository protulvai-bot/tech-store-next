"use client";
import { useState } from "react";
import { call, critical, Err, Pill, taka, useLoad, when } from "../ui";
export default function Customers() {
  const { data, error, reload } = useLoad<any>("/api/admin/customers"), [open, setOpen] = useState<string | null>(null), d = useLoad<any>(open ? `/api/admin/customers?uid=${open}` : null), [err, setErr] = useState("");
  const set = (uid: string, status: string) => critical(status === "suspended" ? "Suspend this customer? They are signed out and cannot log in." : "Reactivate this customer?", () => call("PATCH", `/api/admin/customers/${uid}`, { status, confirm: status === "suspended" ? "SUSPEND" : "REACTIVATE" }), () => { reload(); d.reload(); }, setErr);
  return (<div><h1 className="t">Customers</h1><Err m={error || err} />
    <div className="tw"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Joined</th><th>Last login</th><th /></tr></thead><tbody>{(data?.customers || []).map((c: any) => <tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td><Pill s={c.status} /></td><td>{when(c.createdAt)}</td><td>{when(c.lastLoginAt)}</td><td><button className="btn o sm" onClick={() => setOpen(c.id)}>Profile</button></td></tr>)}</tbody></table></div>
    {open && d.data && <div className="panel" style={{ marginTop: 16 }}><div className="row" style={{ justifyContent: "space-between" }}><h2>{d.data.customer.name}</h2><button className="btn o sm" onClick={() => setOpen(null)}>Close</button></div>
      <p className="sm">{d.data.customer.email} · <Pill s={d.data.customer.status} /></p>
      <h3>Orders ({d.data.orders.length})</h3><ul className="ck">{d.data.orders.map((o: any) => <li key={o.id}>{o.orderNo} — {taka(o.total)} — <Pill s={o.paymentStatus} /> — {when(o.createdAt)}</li>)}</ul>
      <h3>Purchased / downloads</h3><ul className="ck">{d.data.entitlements.map((e: any) => <li key={e.id}>{e.productName || e.productId} — <Pill s={e.status} /> — {e.downloadCount}/{e.maxDownloads}</li>)}</ul>
      {d.data.customer.status === "suspended" ? <button className="btn sm" onClick={() => set(open, "active")}>Reactivate</button> : <button className="btn bad sm" onClick={() => set(open, "suspended")}>Suspend account</button>}</div>}</div>);
}
