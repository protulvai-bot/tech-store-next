import { timingSafeEqual } from "node:crypto";
import { api, ApiError } from "@/lib/server/http";
import { processEmailQueue } from "@/lib/server/email";
export const runtime = "nodejs";
// Vercel Cron calls this with "Authorization: Bearer $CRON_SECRET". Without CRON_SECRET the endpoint is disabled.
export const GET = api(async (req) => {
  const secret = process.env.CRON_SECRET || "";
  const got = req.headers.get("authorization") || "";
  const want = `Bearer ${secret}`;
  if (!secret || got.length !== want.length || !timingSafeEqual(Buffer.from(got), Buffer.from(want))) throw new ApiError(401, "Unauthorized.");
  return processEmailQueue(20);
});
