"use client";
import { useState } from "react";
export function NewsletterForm() {
  const [email, setEmail] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [ok, setOk] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }); const d = await r.json(); setOk(r.ok); setMsg(r.ok ? "Subscribed. Thank you!" : d.error || "Could not subscribe."); }
    catch { setOk(false); setMsg("Network error. Please try again."); } finally { setBusy(false); }
  }
  return (<form onSubmit={submit} className="row"><label className="lbl" htmlFor="nl" style={{ position: "absolute", left: -999 }}>Email</label><input id="nl" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} /><button className="btn" disabled={busy}>Subscribe</button><span role="status" className={ok ? "okk" : "err"}>{msg}</span></form>);
}
