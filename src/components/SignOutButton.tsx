"use client";
import { useState } from "react";
import { signOut } from "firebase/auth";
import { clientAuth, clientConfigured } from "@/lib/firebase/client";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  async function out() {
    setBusy(true);
    try { await fetch("/api/session", { method: "DELETE" }); if (clientConfigured) await signOut(clientAuth()); } finally { window.location.href = "/"; }
  }
  return <button className="btn o sm" onClick={out} disabled={busy}>Sign out</button>;
}
export function DownloadButton({ id }: { id: string }) {
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true); setMsg("");
    try { const r = await fetch(`/api/download/${id}?json=1`), d = await r.json(); if (!r.ok) setMsg(d.error || "Download failed."); else window.location.href = d.url; }
    catch { setMsg("Network error. Please try again."); } finally { setBusy(false); }
  }
  return <div><button className="btn sm" onClick={go} disabled={busy}>Download</button> <span role="status" className="err sm">{msg}</span></div>;
}
