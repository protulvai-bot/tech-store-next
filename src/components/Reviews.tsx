"use client";
import { useEffect, useState } from "react";
interface R { id: string; userName: string; rating: number; text: string }
export function ReviewsBlock({ productId }: { productId: string }) {
  const [rs, setRs] = useState<R[]>([]), [rating, setRating] = useState(5), [text, setText] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const load = () => fetch("/api/reviews?productId=" + encodeURIComponent(productId)).then((r) => r.json()).then((d) => setRs(d.reviews || [])).catch(() => {});
  useEffect(() => { load(); }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    const r = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, rating, text }) });
    const d = await r.json().catch(() => ({})); setBusy(false);
    if (r.ok) { setText(""); setMsg("Thank you for your review!"); load(); } else setMsg(r.status === 401 ? "Sign in to review." : d.error || "Could not save review.");
  }
  return (
    <section className="sec"><h2 className="t">Customer reviews</h2>
      {rs.length === 0 ? <p className="mu">No reviews yet.</p> : rs.map((r) => <div className="line" key={r.id}><div><b>{r.userName}</b> <span aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span><p className="mu" style={{ margin: "4px 0 0" }}>{r.text}</p></div></div>)}
      <form onSubmit={submit} className="fm" style={{ marginTop: 16 }}><b>Write a review (verified buyers)</b>
        <label htmlFor="rt">Rating</label><select id="rt" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}</select>
        <label htmlFor="rx">Review</label><textarea id="rx" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} required />
        <button className="btn sm" disabled={busy}>Submit review</button><span role="status" className={msg.startsWith("Thank") ? "okk" : "err"}>{msg}</span></form>
    </section>
  );
}
