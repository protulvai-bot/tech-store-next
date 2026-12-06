import type { Entitlement } from "./types.ts";
export const DAY = 86_400_000;
export interface DeliveryDefaults { expiryDays: number; maxDownloads: number }
export const readDefaults = (env: Record<string, string | undefined>): DeliveryDefaults => {
  const d = Number(env.DOWNLOAD_EXPIRY_DAYS), m = Number(env.DOWNLOAD_MAX_COUNT);
  return { expiryDays: Number.isInteger(d) && d > 0 ? d : 30, maxDownloads: Number.isInteger(m) && m > 0 ? m : 5 };
};
export function newEntitlement(a: { userId: string; orderId: string; productId: string; fileReady: boolean; now: number; defaults: DeliveryDefaults }): Entitlement {
  return {
    userId: a.userId, orderId: a.orderId, productId: a.productId,
    status: a.fileReady ? "active" : "awaiting_file",
    expiresAt: a.fileReady ? a.now + a.defaults.expiryDays * DAY : null, // clock starts when a file exists
    maxDownloads: a.defaults.maxDownloads, downloadCount: 0, createdAt: a.now,
  };
}
export type Check = { ok: true } | { ok: false; reason: "revoked" | "awaiting_file" | "expired" | "limit" };
export function checkEntitlement(e: Pick<Entitlement, "status" | "expiresAt" | "maxDownloads" | "downloadCount">, now: number): Check {
  if (e.status === "revoked") return { ok: false, reason: "revoked" };
  if (e.status === "awaiting_file") return { ok: false, reason: "awaiting_file" };
  if (e.status === "expired" || (e.expiresAt !== null && e.expiresAt <= now)) return { ok: false, reason: "expired" };
  if (e.downloadCount >= e.maxDownloads) return { ok: false, reason: "limit" };
  return { ok: true };
}
