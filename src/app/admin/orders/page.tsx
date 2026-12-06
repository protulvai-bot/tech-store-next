"use client";
import { useState } from "react";
import { call, critical, Err, Pill, taka, useLoad, when } from "../ui";

export default function Orders() {
  const [f, setF] = useState({ q: "", status: "", payment: "", from: "", to: "" }), [applied, setApplied] = useState(f), [open, setOpen] = useState<string | null>(null);
  const qs = new URLSearchParams(Object.entries(applied).filter(([, v]) => v)).toString();
  const { data, error, reload } = useLoad<any>("/api/admin/orders" + (qs ? "?" + qs : ""));
  const detail = useLoad<any>(open ? `/api/admin/orders/${open}` : null);
  const [err, setErr] = useState("");
  const act = (id: string, action: string, confirm: string, msg: string, extra: object = {}) => critical(msg, () => call("POST", `/api/admin/orders/${id}`, { action, confirm, ...extra }), () => { reload(); detail.reload(); }, setErr);
  const sel = (k: "status" | "payment", opts: string[], label: string) => <select aria-label={label} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">{label}</option>{opts.map((o) => <option key={o} value={o}>{o.replace("_", " ")}</option>)}</select>;
  const d = detail.data;
  return (
    <div><h1 className="t">Orders</h1>
      <form className="tools" onSubmit={(e) => { e.preventDefault(); setApplied(f); }}>
        <input placeholder="Order no, email, name" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} aria-label="Search orders" />
        {sel("status", ["created", "awaiting_payment", "confirmed", "delivered", "cancelled", "refunded"], "Order status")}{sel("payment", ["pending", "processing", "paid", "failed", "cancelled", "refunded"], "Payment status")}
        <input type="date" aria-label="From" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /><input type="date" aria-label="To" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /><button className="btn sm">Filter</button>
      </form>
      <Err m={error || err} />
      <div className="tw"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Order</th><th>Delivery</th><th>Date</th><th /></tr></thead>
        <tbody>{(data?.orders || []).map((o: any) => <tr key={o.id}><td>{o.orderNo}</td><td>{o.customerName}<br /><span className="mu sm">{o.email}</span></td><td>{taka(o.total)}</td><td><Pill s={o.paymentStatus} /></td><td><Pill s={o.orderStatus} /></td><td><Pill s={o.deliveryStatus} /></td><td>{when(o.createdAt)}</td><td><button className="btn o sm" onClick={() => setOpen(o.id)}>Details</button></td></tr>)}
          {data && !data.orders.length && <tr><td colSpan={8} className="empty">No orders match.</td></tr>}</tbody></table></div>
      {open && d && <div className="panel" style={{ marginTop: 16 }}>
        <div className="row" style={{ justifyContent: "space-between" }}><h2>{d.order.orderNo}</h2><button className="btn o sm" onClick={() => setOpen(null)}>Close</button></div>
        <p className="sm">{d.order.customerName} · {d.order.email} · {when(d.order.createdAt)}</p>
        <ul className="ck">{d.order.items.map((i: any) => <li key={i.productId}>{i.name} — {taka(i.price)}</li>)}</ul>
        <p>Subtotal {taka(d.order.subtotal)} · Discount {taka(d.order.discount)}{d.order.couponCode ? ` (${d.order.couponCode})` : ""} · <b>Total {taka(d.order.total)}</b></p>
        {d.payment && <p className="sm">Payment: <b>{d.payment.gateway}</b> · ref {d.payment.tranId} · <Pill s={d.payment.status} />{d.payment.manual && <> · sender {d.payment.manual.senderNumber} · TrxID <b>{d.payment.manual.trxId}</b>{d.payment.manual.verifiedBy ? ` · by ${d.payment.manual.verifiedBy}` : ""}</>}{d.payment.failureReason ? ` · ${d.payment.failureReason}` : ""}</p>}
        <p className="sm">Delivery: {d.entitlements.map((e: any) => <span key={e.id}>{e.productName || e.productId}: <Pill s={e.status} /> ({e.downloadCount}/{e.maxDownloads}) </span>)}</p>
        {d.downloads.length > 0 && <p className="sm mu">Downloads: {d.downloads.map((x: any) => when(x.at)).join(" · ")}</p>}
        <div className="row">
          {d.payment?.gateway === "manual_nagad" && d.payment.status === "pending" && <>
            <button className="btn sm" onClick={() => act(open, "verify_payment", "VERIFY-PAYMENT", `Confirm you checked Nagad TrxID ${d.payment.manual.trxId} for ${taka(d.payment.amount)} in the merchant app? This marks the order PAID and unlocks the files.`)}>Verify payment</button>
            <button className="btn bad sm" onClick={() => act(open, "reject_payment", "REJECT-PAYMENT", "Reject this payment and cancel the order?", { reason: window.prompt("Reason (optional)") || "" })}>Reject</button></>}
          {d.order.orderStatus === "awaiting_payment" && <button className="btn o sm" onClick={() => act(open, "cancel", "CANCEL-ORDER", "Cancel this unpaid order?")}>Cancel order</button>}
          {d.payment?.status === "paid" && <button className="btn bad sm" onClick={() => { const r = window.prompt("Refund reason (required). The customer's downloads will be revoked."); if (r) act(open, "refund", "REFUND", `Record a FULL refund of ${taka(d.payment.amount)}? Manual payments must be refunded outside this system.`, { reason: r }); }}>Refund</button>}
          <button className="btn o sm" onClick={() => window.print()}>Print invoice</button>
        </div>
      </div>}
    </div>
  );
}
