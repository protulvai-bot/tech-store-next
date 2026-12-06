"use client";
import { call, Err, Pill, taka, useLoad, when, critical } from "./ui";
import { useState } from "react";

export default function Dashboard() {
  const { data: d, error, loading, reload } = useLoad<any>("/api/admin/stats");
  const [msg, setMsg] = useState("");
  if (loading && !d) return <p>Loading…</p>;
  if (!d) return <Err m={error} />;
  const max = Math.max(1, ...d.chart.map((c: any) => c.revenue));
  const kpi = (l: string, v: string | number) => <div className="kpi" key={l}><span>{l.toUpperCase()}</span><b>{v}</b></div>;
  return (
    <div>
      <h1 className="t">Dashboard</h1><Err m={msg} />
      {d.totalProducts === 0 && <div className="note">The product catalog is empty. <button className="btn sm" onClick={() => critical("Import the 43 original products, 8 categories into Firestore? Existing products are never overwritten.", () => call("POST", "/api/admin/import-catalog", { confirm: "IMPORT-CATALOG" }), reload, setMsg)}>Import original catalog</button> (owner only)</div>}
      {d.awaitingFile > 0 && <div className="note"><b>{d.awaitingFile} paid order(s) are waiting for a file.</b> Upload the product file in Products and delivery completes automatically.</div>}
      <div className="kpis">{[kpi("Total revenue", taka(d.totalRevenue)), kpi("Today", taka(d.todayRevenue)), kpi("This month", taka(d.monthlyRevenue)), kpi("Total orders", d.totalOrders), kpi("Pending orders", d.pendingOrders), kpi("Successful payments", d.successfulPayments), kpi("Failed payments", d.failedPayments), kpi("Customers", d.totalCustomers), kpi("Products", d.totalProducts)]}</div>
      <h2>Revenue, last 30 days</h2>
      <div className="bars" role="img" aria-label="Daily revenue">{d.chart.length ? d.chart.map((c: any) => <div key={c.date} title={`${c.date}: ${taka(c.revenue)} (${c.orders} orders)`} style={{ height: `${Math.max(2, (c.revenue / max) * 100)}%` }} />) : <span className="mu">No sales yet</span>}</div>
      <div className="two" style={{ marginTop: 16 }}>
        <div><h2>Best selling</h2><div className="tw"><table><thead><tr><th>Product</th><th>Sales</th></tr></thead><tbody>{d.bestSelling.filter((b: any) => b.sales > 0).map((b: any) => <tr key={b.id}><td>{b.name}</td><td>{b.sales}</td></tr>)}{!d.bestSelling.some((b: any) => b.sales > 0) && <tr><td colSpan={2} className="mu">No sales yet</td></tr>}</tbody></table></div></div>
        <div><h2>Recent orders</h2><div className="tw"><table><thead><tr><th>Order</th><th>Total</th><th>Status</th></tr></thead><tbody>{d.recentOrders.map((o: any) => <tr key={o.id}><td>{o.orderNo}<br /><span className="mu sm">{when(o.createdAt)}</span></td><td>{taka(o.total)}</td><td><Pill s={o.paymentStatus} /></td></tr>)}</tbody></table></div></div>
      </div>
      <h2 style={{ marginTop: 16 }}>Recent transactions</h2>
      <div className="tw"><table><thead><tr><th>Gateway</th><th>Ref</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>{d.recentTransactions.map((p: any) => <tr key={p.id}><td>{p.gateway}</td><td>{p.tranId}</td><td>{taka(p.amount)}</td><td><Pill s={p.status} /></td><td>{when(p.createdAt)}</td></tr>)}</tbody></table></div>
    </div>
  );
}
