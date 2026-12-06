"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, updateProfile } from "firebase/auth";
import { clientAuth, clientConfigured } from "@/lib/firebase/client";

const safeNext = () => { const n = new URLSearchParams(window.location.search).get("next") || "/account"; return n.startsWith("/") && !n.startsWith("//") ? n : "/account"; };
export function LoginForm() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [msg, setMsg] = useState(""), [ok, setOk] = useState(false), [busy, setBusy] = useState(false);
  if (!clientConfigured) return <p className="note">Sign-in is not configured yet: set the NEXT_PUBLIC_FIREBASE_* values in <code>.env.local</code> (see .env.example).</p>;

  async function finish(idToken: string) {
    const r = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Could not start your session.");
    window.location.href = safeNext();
  }
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMsg(""); setOk(false);
    try { await fn(); } catch (e: any) { setMsg(friendly(e)); } finally { setBusy(false); }
  };
  const friendly = (e: any) => { const c = String(e?.code || ""); return c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found") ? "Wrong email or password." : c.includes("email-already") ? "An account with this email already exists." : c.includes("weak-password") ? "Password must be at least 6 characters." : c.includes("popup-closed") ? "Sign-in cancelled." : c.includes("too-many") ? "Too many attempts. Please wait and try again." : e?.message || "Something went wrong."; };

  const submit = (e: React.FormEvent) => { e.preventDefault(); run(async () => {
    const auth = clientAuth();
    if (mode === "reset") { await sendPasswordResetEmail(auth, email); setOk(true); setMsg("If an account exists, a reset link has been sent."); return; }
    if (mode === "up") {
      const c = await createUserWithEmailAndPassword(auth, email, pw);
      if (name.trim()) await updateProfile(c.user, { displayName: name.trim().slice(0, 80) });
      await sendEmailVerification(c.user); setOk(true); setMode("in"); setMsg("Account created. We sent a verification link to your email. Verify it, then sign in here to start ordering."); return;
    }
    const c = await signInWithEmailAndPassword(auth, email, pw);
    await finish(await c.user.getIdToken(true));
  }); };
  const google = () => run(async () => { const c = await signInWithPopup(clientAuth(), new GoogleAuthProvider()); await finish(await c.user.getIdToken(true)); });

  return (
    <div className="fm">
      <div className="row" role="tablist"><button className={"btn sm" + (mode === "in" ? "" : " o")} onClick={() => setMode("in")} type="button">Sign in</button><button className={"btn sm" + (mode === "up" ? "" : " o")} onClick={() => setMode("up")} type="button">Create account</button></div>
      <form onSubmit={submit} className="fm" style={{ maxWidth: "none" }}>
        {mode === "up" && <><label htmlFor="nm">Name</label><input id="nm" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} /></>}
        <label htmlFor="em">Email</label><input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        {mode !== "reset" && <><label htmlFor="pw">Password</label><input id="pw" type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === "up" ? "new-password" : "current-password"} /></>}
        <button className="btn" disabled={busy} style={{ marginTop: 10 }}>{mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}</button>
      </form>
      {mode !== "reset" && <button className="btn o" type="button" onClick={google} disabled={busy}>Continue with Google</button>}
      <button type="button" className="sm mu" style={{ background: "none", border: 0, cursor: "pointer", textAlign: "left", padding: 0 }} onClick={() => setMode(mode === "reset" ? "in" : "reset")}>{mode === "reset" ? "Back to sign in" : "Forgot password?"}</button>
      <p role="status" className={ok ? "okk" : "err"}>{msg}</p>
    </div>
  );
}
