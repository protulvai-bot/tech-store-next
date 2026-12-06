"use client";
import { useEffect, useState } from "react";
import { call, critical, Err, useLoad } from "../ui";

export default function Settings() {
  const { data, error, reload } = useLoad<any>("/api/admin/settings"), staff = useLoad<any>("/api/admin/staff");
  const [s, setS] = useState<any>(null), [msg, setMsg] = useState(""), [err, setErr] = useState(""), [em, setEm] = useState(""), [role, setRole] = useState("admin");
  useEffect(() => { if (data) setS({ ...data.settings, banners: data.settings.banners || [] }); }, [data]);
  if (!s) return <div><Err m={error} /><p>Loading…</p></div>;
  const g = data.gateways;
  const save = async (e: React.FormEvent) => { e.preventDefault(); try { await call("PUT", "/api/admin/settings", s); setMsg("Saved."); setErr(""); reload(); } catch (x: any) { setMsg(""); setErr(x.message); } };
  const up = (k: string, v: any) => setS({ ...s, [k]: v }), upc = (k: string, v: string) => setS({ ...s, contact: { ...s.contact, [k]: v } }), ups = (k: string, v: string) => setS({ ...s, social: { ...s.social, [k]: v } });
  const toggleM = (m: string) => up("enabledPaymentMethods", s.enabledPaymentMethods.includes(m) ? s.enabledPaymentMethods.filter((x: string) => x !== m) : [...s.enabledPaymentMethods, m]);
  const dot = (ok: boolean) => <b className={ok ? "okk" : "err"}>{ok ? "configured" : "missing credentials"}</b>;
  return (
    <div><h1 className="t">Website settings</h1><Err m={err} />{msg && <p className="okk" role="status">{msg}</p>}
      <div className="panel"><h2>Configuration status ({g.mode} mode)</h2><p className="sm">SSLCommerz: {dot(g.sslcommerz)} · aamarPay: {dot(g.aamarpay)} · Resend email: {dot(g.email)} · Email cron secret: {dot(g.cron)}</p><p className="mu sm">Only the status is shown. Secrets live in server environment variables and are never stored in the database or sent to the browser.</p></div>
      <form className="panel fm" style={{ maxWidth: 720 }} onSubmit={save}>
        <label htmlFor="sn">Website name</label><input id="sn" value={s.siteName} onChange={(e) => up("siteName", e.target.value)} />
        <label htmlFor="lg">Logo URL</label><input id="lg" value={s.logoUrl} onChange={(e) => up("logoUrl", e.target.value)} />
        <label htmlFor="ce">Contact email</label><input id="ce" type="email" value={s.contact.email} onChange={(e) => upc("email", e.target.value)} /><label htmlFor="cf">Facebook link</label><input id="cf" value={s.contact.facebook} onChange={(e) => { upc("facebook", e.target.value); ups("facebook", e.target.value); }} /><label htmlFor="cw">WhatsApp channel link</label><input id="cw" value={s.contact.whatsapp} onChange={(e) => { upc("whatsapp", e.target.value); ups("whatsapp", e.target.value); }} />
        <label htmlFor="nn">Manual Nagad merchant number</label><input id="nn" value={s.manualNagadNumber} onChange={(e) => up("manualNagadNumber", e.target.value)} />
        <label><input type="checkbox" checked={s.manualNagadEnabled} onChange={(e) => up("manualNagadEnabled", e.target.checked)} /> Manual Nagad payment enabled</label>
        <b className="lbl">Payment methods shown</b>{["manual_nagad", "gumroad", "sslcommerz", "aamarpay"].map((m) => <label key={m}><input type="checkbox" checked={s.enabledPaymentMethods.includes(m)} onChange={() => toggleM(m)} /> {m}</label>)}
        <b className="lbl">Homepage banners / promos (max 6)</b>
        {s.banners.map((b: any, i: number) => <div className="row" key={i}><input placeholder="Title" value={b.title} onChange={(e) => up("banners", s.banners.map((x: any, j: number) => j === i ? { ...x, title: e.target.value } : x))} /><input placeholder="Text" value={b.text} onChange={(e) => up("banners", s.banners.map((x: any, j: number) => j === i ? { ...x, text: e.target.value } : x))} /><input placeholder="Link" value={b.href} onChange={(e) => up("banners", s.banners.map((x: any, j: number) => j === i ? { ...x, href: e.target.value } : x))} /><button type="button" className="btn o sm" onClick={() => up("banners", s.banners.filter((_: any, j: number) => j !== i))}>×</button></div>)}
        {s.banners.length < 6 && <button type="button" className="btn o sm" onClick={() => up("banners", [...s.banners, { title: "", text: "", href: "" }])}>+ Add banner</button>}
        <button className="btn" style={{ marginTop: 10 }}>Save settings</button>
      </form>
      <div className="panel"><h2>Staff (owner only)</h2>{staff.error ? <p className="mu sm">{staff.error}</p> : <>
        <ul className="ck">{(staff.data?.staff || []).map((x: any) => <li key={x.uid}>{x.email} — {x.role}</li>)}</ul>
        <div className="row"><input type="email" placeholder="registered user's email" value={em} onChange={(e) => setEm(e.target.value)} aria-label="Staff email" /><select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role"><option value="admin">admin</option><option value="staff">staff (read-only)</option><option value="none">remove access</option></select>
          <button className="btn sm" onClick={() => critical(`Set ${em} to "${role}"? They will be signed out and must sign in again.`, () => call("POST", "/api/admin/staff", { email: em, role, confirm: "CHANGE-ROLE" }), () => { staff.reload(); setEm(""); }, setErr)}>Apply</button></div></>}</div>
    </div>
  );
}
