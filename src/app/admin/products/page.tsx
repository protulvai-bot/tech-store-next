"use client";
import { useState } from "react";
import { call, critical, Err, Pill, taka, useLoad } from "../ui";

const EMPTY = { name: "", categoryId: "ebooks", price: "0", oldPrice: "0", status: "draft", featured: false, trending: false, deliveryMode: "gumroad", gumroadUrl: "", externalUrl: "", coverImage: "", format: "", language: "", device: "", description: "", includes: "", learn: "", seoTitle: "", seoDescription: "" };
type F = typeof EMPTY;
const toForm = (p: any): F => ({ ...EMPTY, ...p, price: String(p.price ?? 0), oldPrice: String(p.oldPrice ?? 0), includes: (p.includes || []).join("\n"), learn: (p.learn || []).join("\n"), seoTitle: p.seo?.title || "", seoDescription: p.seo?.description || "" });
const toBody = (f: F) => ({ ...f, price: Number(f.price), oldPrice: Number(f.oldPrice), includes: f.includes.split("\n").map((s) => s.trim()).filter(Boolean), learn: f.learn.split("\n").map((s) => s.trim()).filter(Boolean) });

export default function Products() {
  const { data, error, reload } = useLoad<any>("/api/admin/products"), [edit, setEdit] = useState<{ id: string | null; f: F } | null>(null), [err, setErr] = useState(""), [msg, setMsg] = useState(""), [q, setQ] = useState("");
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setEdit((x) => x && ({ ...x, f: { ...x.f, [k]: (e.target as HTMLInputElement).type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value } }));
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!edit) return;
    try { if (edit.id) await call("PATCH", `/api/admin/products/${edit.id}`, toBody(edit.f)); else await call("POST", "/api/admin/products", toBody(edit.f)); setEdit(null); setErr(""); reload(); } catch (x: any) { setErr(x.message); }
  }
  async function upload(id: string, file: File) {
    setMsg("Preparing upload…"); setErr("");
    try {
      const pol = await call("POST", `/api/admin/products/${id}/upload`, { action: "policy", filename: file.name, contentType: file.type || "application/octet-stream" });
      const fd = new FormData(); Object.entries(pol.fields).forEach(([k, v]) => fd.append(k, v as string)); fd.append("file", file); // file must be last
      setMsg("Uploading to private storage…");
      const r = await fetch(pol.url, { method: "POST", body: fd });
      if (!r.ok) throw new Error(`Storage rejected the upload (${r.status}). Check the bucket CORS setup in docs/FIREBASE-SETUP.md.`);
      const done = await call("POST", `/api/admin/products/${id}/upload`, { action: "complete", path: pol.path, name: pol.name });
      setMsg(`Uploaded. ${done.activated} waiting customer(s) activated.`); reload();
    } catch (x: any) { setMsg(""); setErr(x.message); }
  }
  const list = (data?.products || []).filter((p: any) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div><div className="row" style={{ justifyContent: "space-between" }}><h1 className="t">Products</h1><button className="btn sm" onClick={() => setEdit({ id: null, f: EMPTY })}>+ Add product</button></div>
      <Err m={error || err} />{msg && <p role="status" className="okk">{msg}</p>}
      {edit ? <form className="panel fm" style={{ maxWidth: 720 }} onSubmit={save}>
        <h2>{edit.id ? "Edit product" : "New product"}</h2>
        <label htmlFor="pn">Name</label><input id="pn" required value={edit.f.name} onChange={set("name")} />
        <div className="row"><div className="fm"><label htmlFor="pc">Category slug</label><input id="pc" value={edit.f.categoryId} onChange={set("categoryId")} /></div><div className="fm"><label htmlFor="pp">Price ৳</label><input id="pp" type="number" min={0} value={edit.f.price} onChange={set("price")} /></div><div className="fm"><label htmlFor="po">Old price ৳</label><input id="po" type="number" min={0} value={edit.f.oldPrice} onChange={set("oldPrice")} /></div></div>
        <div className="row"><div className="fm"><label htmlFor="ps">Status</label><select id="ps" value={edit.f.status} onChange={set("status")}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          <div className="fm"><label htmlFor="pd">Delivery</label><select id="pd" value={edit.f.deliveryMode} onChange={set("deliveryMode")}><option value="gumroad">Gumroad (+ optional file)</option><option value="file">Private file</option><option value="external">External link only</option><option value="none">None</option></select></div>
          <label><input type="checkbox" checked={edit.f.featured} onChange={set("featured")} /> Featured</label><label><input type="checkbox" checked={edit.f.trending} onChange={set("trending")} /> Trending</label></div>
        <label htmlFor="pg">Gumroad URL</label><input id="pg" value={edit.f.gumroadUrl} onChange={set("gumroadUrl")} /><label htmlFor="pe">External URL</label><input id="pe" value={edit.f.externalUrl} onChange={set("externalUrl")} />
        <label htmlFor="pi">Cover image path or URL</label><input id="pi" value={edit.f.coverImage} onChange={set("coverImage")} placeholder="/covers/example.jpg" />
        <div className="row"><div className="fm"><label htmlFor="pf">Format</label><input id="pf" value={edit.f.format} onChange={set("format")} /></div><div className="fm"><label htmlFor="pl">Language</label><input id="pl" value={edit.f.language} onChange={set("language")} /></div><div className="fm"><label htmlFor="pv">Device</label><input id="pv" value={edit.f.device} onChange={set("device")} /></div></div>
        <label htmlFor="pt">Description</label><textarea id="pt" value={edit.f.description} onChange={set("description")} /><label htmlFor="pin">Includes (one per line)</label><textarea id="pin" value={edit.f.includes} onChange={set("includes")} /><label htmlFor="plr">What you learn (one per line)</label><textarea id="plr" value={edit.f.learn} onChange={set("learn")} />
        <label htmlFor="pst">SEO title</label><input id="pst" value={edit.f.seoTitle} onChange={set("seoTitle")} maxLength={120} /><label htmlFor="psd">SEO description</label><input id="psd" value={edit.f.seoDescription} onChange={set("seoDescription")} maxLength={300} />
        <div className="row" style={{ marginTop: 10 }}><button className="btn">Save</button><button type="button" className="btn o" onClick={() => setEdit(null)}>Cancel</button></div>
        {edit.id && <div style={{ marginTop: 12 }}><label className="lbl" htmlFor="pup">Upload digital file (private storage: pdf, zip, png, jpg, html, txt, max 300 MB)</label><input id="pup" type="file" onChange={(e) => e.target.files?.[0] && upload(edit.id!, e.target.files[0])} /></div>}
      </form> : <>
        <input className="tools" placeholder="Filter by name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter products" />
        <div className="tw"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Delivery</th><th>Files</th><th>Sales</th><th /></tr></thead><tbody>{list.map((p: any) => <tr key={p.id}><td>{p.name}</td><td>{p.categoryId}</td><td>{taka(p.price)}</td><td><Pill s={p.status} /></td><td>{p.deliveryMode}</td><td>{p.fileCount}</td><td>{p.salesCount || 0}</td>
          <td className="row"><button className="btn o sm" onClick={() => setEdit({ id: p.id, f: toForm(p) })}>Edit</button><button className="btn bad sm" onClick={() => critical(`Delete "${p.name}"? Products with sales are archived to draft instead.`, () => call("DELETE", `/api/admin/products/${p.id}`, { confirm: "DELETE-PRODUCT" }), reload, setErr)}>Delete</button></td></tr>)}
          {data && !list.length && <tr><td colSpan={8} className="empty">No products. Use “Import original catalog” on the dashboard.</td></tr>}</tbody></table></div></>}
    </div>
  );
}
