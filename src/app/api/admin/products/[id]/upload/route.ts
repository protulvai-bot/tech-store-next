import { ApiError, api, readJson } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { completeUpload, createUploadPolicy } from "@/lib/server/delivery";
import { logActivity } from "@/lib/server/audit";
import { cleanText } from "@/lib/domain/validate.ts";
export const runtime = "nodejs";
/** Step 1 {action:"policy"}: get a signed, size-limited upload form for the PRIVATE bucket. Step 2 {action:"complete"}: verify + record + activate waiting customers. */
export const POST = api(async (req, ctx) => {
  const actor = await requireRole(["owner", "admin"]);
  const { id } = await ctx.params;
  const b = await readJson<{ action?: string; filename?: unknown; contentType?: unknown; path?: unknown; name?: unknown }>(req, 3000);
  if (b.action === "policy") return createUploadPolicy(id, cleanText(b.filename, 150), cleanText(b.contentType, 100) || "application/octet-stream");
  if (b.action === "complete") {
    const r = await completeUpload(id, cleanText(b.path, 400), cleanText(b.name, 150));
    await logActivity(actor, "product.file_upload", id, { path: b.path, activated: r.activated }, req);
    return r;
  }
  throw new ApiError(400, "Unknown action.");
});
