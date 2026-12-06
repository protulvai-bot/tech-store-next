export const isEmail = (s: unknown): s is string => typeof s === "string" && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
/** Bangladeshi mobile: 01XXXXXXXXX (also accepts +880 / 880 prefix). Returns normalised 11-digit form or null. */
export function normalizeBdPhone(s: unknown): string | null {
  if (typeof s !== "string") return null;
  const d = s.replace(/[\s-]/g, "").replace(/^\+?880/, "0");
  return /^01[3-9]\d{8}$/.test(d) ? d : null;
}
/** Mobile-wallet transaction IDs are short alphanumeric strings. */
export function normalizeTrxId(s: unknown): string | null {
  if (typeof s !== "string") return null;
  const t = s.trim().toUpperCase();
  return /^[A-Z0-9]{6,20}$/.test(t) ? t : null;
}
export const normalizeCouponCode = (s: unknown): string | null => {
  if (typeof s !== "string") return null;
  const t = s.trim().toUpperCase();
  return /^[A-Z0-9_-]{3,32}$/.test(t) ? t : null;
};
export const cleanText = (s: unknown, max: number): string =>
  typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
export const isSafeHttpUrl = (s: unknown): s is string => {
  if (typeof s !== "string" || s.length > 2000) return false;
  try { const u = new URL(s); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
};
