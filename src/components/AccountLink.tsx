"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function AccountLink() {
  const [u, setU] = useState<{ role: string | null } | null | undefined>(undefined);
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then((d) => setU(d.user)).catch(() => setU(null)); }, []);
  if (u === undefined) return <span className="ic" aria-hidden="true">…</span>;
  if (!u) return <Link className="ic" href="/login">Sign in</Link>;
  return <>{u.role && <Link className="ic" href="/admin">Admin</Link>}<Link className="ic" href="/account">Account</Link></>;
}
