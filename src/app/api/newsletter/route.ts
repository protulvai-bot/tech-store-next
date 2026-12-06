import { createHash } from "node:crypto";
import { ApiError, api, clientIp, rateLimit, readJson } from "@/lib/server/http";
import { db } from "@/lib/firebase/admin";
import { isEmail } from "@/lib/domain/validate.ts";
export const runtime = "nodejs";
export const POST = api(async (req) => {
  await rateLimit("newsletter", clientIp(req), 5, 60 * 60_000);
  const b = await readJson<{ email?: unknown }>(req, 2000);
  if (!isEmail(b.email)) throw new ApiError(400, "Enter a valid email address.");
  const email = b.email.toLowerCase();
  await db().collection("newsletter").doc(createHash("sha256").update(email).digest("hex").slice(0, 40)).set({ email, status: "subscribed", subscribedAt: Date.now(), source: "website" }, { merge: true });
  return { ok: true };
});
