import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/server/auth";
import { AdminNav } from "./ui";
import { SignOutButton } from "@/components/SignOutButton";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
// Server-side role check on every admin page render (middleware is only a first gate).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s || !s.role) redirect("/login?next=/admin");
  return (
    <div className="adm"><aside className="side"><b style={{ color: "#fff", display: "block", padding: "6px 12px" }}>TECH STORE admin</b><p className="sm" style={{ padding: "0 12px" }}>{s.email}<br />role: {s.role}</p><AdminNav role={s.role} /><div style={{ padding: 12 }}><SignOutButton /></div></aside>
      <div className="main">{children}</div></div>
  );
}
