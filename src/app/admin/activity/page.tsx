"use client";
import { useState } from "react";
import { call, Err, Pill, useLoad, when } from "../ui";
export default function Activity() {
  const [tab, setTab] = useState<"activity" | "logins" | "emails">("activity"), [err, setErr] = useState(""), [msg, setMsg] = useState("");
  const logs = useLoad<any>(tab === "emails" ? null : `/api/admin/logs?kind=${tab === "logins" ? "logins" : "activity"}`), em = useLoad<any>(tab === "emails" ? "/api/admin/emails" : null);
  const run = async (body: object) => { try { const r = await call("POST", "/api/admin/emails", body); setMsg(r.skipped ? "Email is not configured (RESEND_API_KEY / EMAIL_FROM). Jobs stay queued." : JSON.stringify(r)); setErr(""); em.reload(); } catch (x: any) { setErr(x.message); } };
  return (<div><h1 className="t">Activity & email</h1>
    <div className="row" style={{ marginBottom: 12 }}>{(["activity", "logins", "emails"] as const).map((t) => <button key={t} className={"btn sm" + (tab === t ? "" : " o")} onClick={() => setTab(t)}>{t === "activity" ? "Admin activity" : t === "logins" ? "Login history" : "Email queue"}</button>)}</div>
    <Err m={err || logs.error || em.error} />{msg && <p role="status" className="note">{msg}</p>}
    {tab !== "emails" && <div className="tw"><table><thead><tr><th>When</th><th>Who</th><th>{tab === "logins" ? "IP / device" : "Action"}</th>{tab === "activity" && <th>Target</th>}</tr></thead><tbody>{(logs.data?.rows || []).map((r: any) => <tr key={r.id}><td>{when(r.at)}</td><td>{r.actorEmail || r.email || r.actorId} {r.role && <span className="pill">{r.role}</span>}</td><td>{tab === "logins" ? `${r.ip} ${String(r.ua || "").slice(0, 40)}` : r.action}</td>{tab === "activity" && <td>{r.target}</td>}</tr>)}</tbody></table></div>}
    {tab === "emails" && <><p className="sm">{em.data && (em.data.configured ? <span className="okk">Resend configured</span> : <span className="err">Resend NOT configured: emails wait in the queue and send automatically once RESEND_API_KEY and EMAIL_FROM are set.</span>)} <button className="btn sm" onClick={() => run({ action: "run" })}>Process queue now</button></p>
      <div className="tw"><table><thead><tr><th>To</th><th>Subject</th><th>Status</th><th>Attempts</th><th>Next try</th><th>Last error</th><th /></tr></thead><tbody>{(em.data?.jobs || []).map((j: any) => <tr key={j.id}><td>{j.to}</td><td>{j.subject}</td><td><Pill s={j.status} /></td><td>{j.attempts}/{j.maxAttempts}</td><td>{j.status === "pending" ? when(j.nextAttemptAt) : "—"}</td><td className="sm">{j.lastError}</td><td>{j.status === "failed" && <button className="btn o sm" onClick={() => run({ action: "requeue", id: j.id })}>Requeue</button>}</td></tr>)}</tbody></table></div></>}
  </div>);
}
