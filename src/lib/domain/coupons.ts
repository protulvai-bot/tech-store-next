import type { Coupon } from "./types.ts";

export type CouponResult = { ok: true; discount: number } | { ok: false; error: string };
/** Pure coupon check. `userUses` = times THIS user already redeemed it. Discount is integer taka, never > subtotal. */
export function evaluateCoupon(c: Coupon | null | undefined, subtotal: number, now: number, userUses = 0): CouponResult {
  if (!c) return { ok: false, error: "Invalid coupon code." };
  if (!c.active) return { ok: false, error: "This coupon is not active." };
  if (c.expiresAt !== null && c.expiresAt <= now) return { ok: false, error: "This coupon has expired." };
  if (c.maxUses > 0 && c.usedCount >= c.maxUses) return { ok: false, error: "This coupon has reached its usage limit." };
  if (c.perUserLimit > 0 && userUses >= c.perUserLimit) return { ok: false, error: "You have already used this coupon." };
  if (subtotal < c.minPurchase) return { ok: false, error: `Minimum purchase for this coupon is ৳${c.minPurchase}.` };
  if (!(c.value > 0)) return { ok: false, error: "Invalid coupon." };
  const raw = c.type === "percent" ? Math.floor((subtotal * Math.min(c.value, 100)) / 100) : Math.floor(c.value);
  return { ok: true, discount: Math.max(0, Math.min(raw, subtotal)) };
}
