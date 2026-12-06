import { NextResponse } from "next/server";
import { ApiError, api, clientIp, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { issueDownload } from "@/lib/server/delivery";
export const runtime = "nodejs";
export const GET = api(async (req, ctx) => {
  // GET changes state (download counter): refuse cross-site navigations so a third-party page cannot burn a customer's downloads.
  if (req.headers.get("sec-fetch-site") === "cross-site") throw new ApiError(403, "Cross-site request blocked.", "csrf");
  const u = await requireUser();
  await rateLimit("download", u.uid, 30, 10 * 60_000);
  const { id } = await ctx.params;
  const idx = Math.max(0, Math.min(20, Number(new URL(req.url).searchParams.get("file") || 0) || 0));
  const url = await issueDownload({ uid: u.uid, entitlementId: id, fileIndex: idx, ip: clientIp(req), ua: req.headers.get("user-agent") || "" });
  if (new URL(req.url).searchParams.get("json") === "1") return { url };
  return NextResponse.redirect(url, 302);
});
