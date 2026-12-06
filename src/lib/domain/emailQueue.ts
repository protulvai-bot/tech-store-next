import type { EmailJob } from "./types.ts";
/** Backoff schedule in ms: 1m, 5m, 30m, 2h, 12h. After maxAttempts the job is marked failed (admin can requeue). */
export const BACKOFF = [60_000, 300_000, 1_800_000, 7_200_000, 43_200_000];
export const newJob = (a: { id: string; to: string; subject: string; html: string; now: number; maxAttempts?: number }): EmailJob => ({
  id: a.id, to: a.to, subject: a.subject, html: a.html, status: "pending", attempts: 0,
  maxAttempts: a.maxAttempts ?? BACKOFF.length, nextAttemptAt: a.now, lastError: "", createdAt: a.now,
});
export const isDue = (j: Pick<EmailJob, "status" | "nextAttemptAt">, now: number) => j.status === "pending" && j.nextAttemptAt <= now;
export const afterSuccess = (j: EmailJob): EmailJob => ({ ...j, status: "sent", attempts: j.attempts + 1, lastError: "" });
export function afterFailure(j: EmailJob, error: string, now: number): EmailJob {
  const attempts = j.attempts + 1;
  const lastError = String(error).slice(0, 300);
  if (attempts >= j.maxAttempts) return { ...j, attempts, status: "failed", lastError };
  return { ...j, attempts, status: "pending", lastError, nextAttemptAt: now + BACKOFF[Math.min(attempts - 1, BACKOFF.length - 1)] };
}
/** Admin requeue of a failed job: resets attempts, due now. */
export const requeue = (j: EmailJob, now: number): EmailJob => ({ ...j, status: "pending", attempts: 0, nextAttemptAt: now });
