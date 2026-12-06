"use client";
import { useState } from "react";
import { call, critical, Err, taka, useLoad, when } from "../ui";
const blank = { code: "", type: "percent", value: "10", minPurchase: "0", maxUses: "0", perUserLimit: "1", expiresAt: "" };
export default function Coupons() {
  const { data, error, reload } = useLoad<any>("/api/admin/coupons"), [f, setF] = useState(blank), [err, setErr] = useState("");
  const create = async (e: React.FormEvent) => { e.preventDefault(); try { await call("POST", "/api/admin/coupons", { ...f, value: Number(f.value), minPurchase: Number(f.minPurchase), maxUses: Number(f.maxUses), perUserLimit: Number(f.perUserLimit) }); setF(blank); setErr(""); reload(); } catch (x: any) { setErr(x.message); } };
  const toggle = async (c: any) => { try { await call("PATCH", `/api/admin/coupons/${c.code}`, { ...c, expiresAt: c.expiresAt ? new Date(c.expiresAt + 6 * 3600_000).toISOString().slice(0, 10) : "", active: !c.active }); reload(); } catch (x: any) { setErr(x.message); } };
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (<div><h1 className="t">Coupons</h1><Err m={error || err} />
    <form className="panel tools" onSubmit={create}><input placeholder="CODE" value={f.code} onChange={set("code")} required aria-label="Code" /><select value={f.type} onChange={set("type")} aria-label="Type"><option value="percent">Percent %</option><option value="fixed">Fixed ৳</option></select>
      <input type="number" min={1} value={f.value} onChange={set("value")} aria-label="Value" style={{ width: 90 }} /><input type="number" min={0} value={f.minPurchase} onChange={set("minPurchase")} aria-label="Minimum purchase" title="Minimum purchase" style={{ width: 110 }} />
      <input type="number" min={0} value={f.maxUses} onChange={set("maxUses")} aria-label="Max uses (0 = unlimited)" title="Max uses (0 = unlimited)" style={{ width: 90 }} /><input type="number" min={0} value={f.perUserLimit} onChange={set("perUserLimit")} aria-label="Per-user limit" title="Per-user limit (0 = unlimited)" style={{ width: 90 }} />
      <input type="date" value={f.expiresAt} onChange={set("expiresAt")} aria-label="Expiry" /><button className="btn sm">Create</button></form>
    <div className="tw"><table><thead><tr><th>Code</th><th>Discount</th><th>Min</th><th>Used</th><th>Per user</th><th>Expires</th><th>Active</th><th /></tr></thead><tbody>{(data?.coupons || []).map((c: any) => <tr key={c.code}><td><b>{c.code}</b></td><td>{c.type === "percent" ? c.value + "%" : taka(c.value)}</td><td>{taka(c.minPurchase)}</td><td>{c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}</td><td>{c.perUserLimit || "∞"}</td><td>{c.expiresAt ? when(c.expiresAt) : "never"}</td>
      <td><button className="btn o sm" onClick={() => toggle(c)}>{c.active ? "On" : "Off"}</button></td><td><button className="btn bad sm" onClick={() => critical(`Delete coupon ${c.code}?`, () => call("DELETE", `/api/admin/coupons/${c.code}`, { confirm: "DELETE-COUPON" }), reload, setErr)}>Delete</button></td></tr>)}</tbody></table></div></div>);
}
