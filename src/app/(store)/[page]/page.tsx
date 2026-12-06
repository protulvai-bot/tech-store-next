import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PAGES, FAQ } from "@/content/pages";

type Params = Promise<{ page: string }>;
const known = (s: string) => s === "faq" || Object.prototype.hasOwnProperty.call(PAGES, s);
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> { const { page } = await params; return known(page) ? { title: page === "faq" ? "FAQ" : PAGES[page].title } : {}; }
export default async function Info({ params }: { params: Params }) {
  const { page } = await params;
  if (!known(page)) notFound();
  if (page === "faq") return <div className="w sec" style={{ maxWidth: 760 }}><h1 className="t">FAQ</h1>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p className="mu">{a}</p></details>)}</div>;
  const c = PAGES[page];
  return <div className="w sec" style={{ maxWidth: 760 }}><h1 className="t">{c.title}</h1><p style={{ whiteSpace: "pre-line" }}>{c.body}</p></div>;
}
