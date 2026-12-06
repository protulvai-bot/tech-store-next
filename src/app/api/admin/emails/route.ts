import { ApiError, api, readJson } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { emailConfigured, processEmailQueue } from "@/lib/server/email";
import { requeue } from "@/lib/domain/emailQueue.ts";
import { logActivity } from "@/lib/server/audit";
import type { EmailJob } from "@/lib/domain/types.ts";
export const runtime = "nodejs";
export const GET = api(async () => {
  await requireRole(["owner", "admin"]);
  const snap = await db().collection("emailQueue").orderBy("nextAttemptAt", "desc").limit(100).get();
  return { configured: emailConfigured(), jobs: snap.docs.map((d) => { const { html, ...x } = d.data(); return { id: d.id, ...x }; }) };
});
/** action "run": process due jobs now. action "requeue" + id: put a failed job back on the queue. */
export const POST = api(async (req) => {
  const actor = await requireRole(["owner", "admin"]);
  const b = await readJson<{ action?: string; id?: string }>(req, 1000);
  if (b.action === "run") return processEmailQueue(20);
  if (b.action === "requeue" && b.id) {
    const ref = db().collection("emailQueue").doc(b.id), s = await ref.get();
    if (!s.exists) throw new ApiError(404, "Job not found.");
    const j = requeue(s.data() as EmailJob, Date.now());
    await ref.update({ status: j.status, attempts: j.attempts, nextAttemptAt: j.nextAttemptAt, lastError: "" });
    await logActivity(actor, "email.requeue", b.id, {}, req);
    return { ok: true };
  }
  throw new ApiError(400, "Unknown action.");
});
