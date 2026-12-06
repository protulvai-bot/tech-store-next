import { ApiError, api, readJson } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { db } from "@/lib/firebase/admin";
import { DEFAULT_SETTINGS, getPublicSettings } from "@/lib/server/settings";
import { cleanText, isEmail, isSafeHttpUrl, normalizeBdPhone } from "@/lib/domain/validate.ts";
import { logActivity } from "@/lib/server/audit";
import { emailConfigured } from "@/lib/server/email";
export const runtime = "nodejs";
export const GET = api(async () => {
  await requireRole(["owner", "admin"]);
  const env = (k: string) => !!process.env[k];
  const mode = process.env.PAYMENT_MODE === "live" ? "live" : "sandbox";
  return {
    settings: await getPublicSettings(),
    // configuration STATUS only. Secret values never leave the server.
    gateways: {
      mode, email: emailConfigured(), cron: env("CRON_SECRET"),
      sslcommerz: env(mode === "live" ? "SSLCOMMERZ_LIVE_STORE_ID" : "SSLCOMMERZ_SANDBOX_STORE_ID") && env(mode === "live" ? "SSLCOMMERZ_LIVE_STORE_PASSWORD" : "SSLCOMMERZ_SANDBOX_STORE_PASSWORD"),
      aamarpay: env(mode === "live" ? "AAMARPAY_LIVE_STORE_ID" : "AAMARPAY_SANDBOX_STORE_ID") && env(mode === "live" ? "AAMARPAY_LIVE_SIGNATURE_KEY" : "AAMARPAY_SANDBOX_SIGNATURE_KEY"),
    },
  };
});
export const PUT = api(async (req) => {
  const actor = await requireRole(["owner", "admin"]);
  const b = await readJson<any>(req, 20_000);
  const phone = normalizeBdPhone(b.manualNagadNumber); if (!phone) throw new ApiError(400, "Nagad number must be a valid mobile number.");
  const email = String(b.contact?.email || ""); if (!isEmail(email)) throw new ApiError(400, "Contact email is invalid.");
  const u = (v: unknown) => { if (v === "" || v == null) return ""; if (!isSafeHttpUrl(v)) throw new ApiError(400, "Links must start with http(s)://"); return v as string; };
  const banners = (Array.isArray(b.banners) ? b.banners.slice(0, 6) : []).map((x: any) => ({ title: cleanText(x.title, 80), text: cleanText(x.text, 200), href: u(x.href) }));
  const next = {
    siteName: cleanText(b.siteName, 60) || DEFAULT_SETTINGS.siteName, logoUrl: cleanText(b.logoUrl, 500), manualNagadNumber: phone, manualNagadEnabled: b.manualNagadEnabled !== false,
    contact: { email, facebook: u(b.contact?.facebook), whatsapp: u(b.contact?.whatsapp) }, social: { facebook: u(b.social?.facebook), whatsapp: u(b.social?.whatsapp) },
    banners, enabledPaymentMethods: (Array.isArray(b.enabledPaymentMethods) ? b.enabledPaymentMethods : []).filter((m: string) => ["manual_nagad", "gumroad", "sslcommerz", "aamarpay"].includes(m)),
  };
  await db().collection("settings").doc("public").set(next);
  await logActivity(actor, "settings.update", "settings/public", { nagadChanged: true }, req);
  return { ok: true };
});
