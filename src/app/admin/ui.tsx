"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export async function call<T = any>(method: string, url: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Request failed (${r.status})`);
  return d as T;
}
export function useLoad<T = any>(url: string | null) {
  const [data, setData] = useState<T | null>(null), [error, setError] = useState(""), [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!url) return; setLoading(true);
    try { setData(await call<T>("GET", url)); setError(""); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload };
}
export const Pill = ({ s }: { s: string }) => <span className={`pill ${s}`}>{String(s || "").replace(/_/g, " ")}</span>;
export const taka = (n: number) => "৳" + Math.round(n || 0).toLocaleString("en-US");
export const when = (t: number) => (t ? new Date(t).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }) : "—");
export const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="err">{m}</p> : null);

/** Critical-action helper: native confirm dialog, then the server additionally requires the confirm token. */
export async function critical(message: string, run: () => Promise<unknown>, onDone: () => void, setErr: (m: string) => void) {
  if (!window.confirm(message)) return;
  try { await run(); setErr(""); onDone(); } catch (e: any) { setErr(e.message); }
}
const LINKS: [string, string, string[]][] = [
  ["/admin", "Dashboard", ["owner", "admin", "staff"]], ["/admin/orders", "Orders", ["owner", "admin", "staff"]], ["/admin/products", "Products", ["owner", "admin", "staff"]],
  ["/admin/customers", "Customers", ["owner", "admin", "staff"]], ["/admin/coupons", "Coupons", ["owner", "admin"]], ["/admin/payments", "Payments", ["owner", "admin"]],
  ["/admin/settings", "Settings", ["owner", "admin"]], ["/admin/activity", "Activity & email", ["owner", "admin"]], ["/", "← View store", ["owner", "admin", "staff"]],
];
export function AdminNav({ role }: { role: string }) {
  const p = usePathname();
  return <nav aria-label="Admin">{LINKS.filter((l) => l[2].includes(role)).map(([h, t]) => <Link key={h} href={h} className={p === h ? "on" : ""}>{t}</Link>)}</nav>;
}
