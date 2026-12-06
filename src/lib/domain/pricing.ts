import type { Coupon, Product } from "./types.ts";
import { evaluateCoupon } from "./coupons.ts";
import { isMoney } from "./money.ts";

/** Free products and services are external links, not on-site purchases. */
export const isPurchasable = (p: Pick<Product, "status" | "price" | "categoryId" | "deliveryMode">): boolean =>
  p.status === "published" && isMoney(p.price) && p.price > 0 && p.categoryId !== "free" && p.categoryId !== "services" && p.deliveryMode !== "external";

export interface PricedItem { productId: string; name: string; price: number; qty: 1 }
export type PriceResult =
  | { ok: true; items: PricedItem[]; subtotal: number; discount: number; total: number; couponCode: string | null }
  | { ok: false; error: string };

/** Server-side pricing: ONLY ids + coupon come from the client. Prices always come from the catalog passed in. */
export function priceCart(catalog: Record<string, Product>, ids: unknown, coupon: Coupon | null, now: number, userUses = 0, couponRequested = false): PriceResult {
  if (!Array.isArray(ids) || ids.length === 0) return { ok: false, error: "Cart is empty." };
  if (ids.length > 20) return { ok: false, error: "Too many items in cart." };
  const uniq = [...new Set(ids.filter((x): x is string => typeof x === "string"))];
  const items: PricedItem[] = [];
  for (const id of uniq) {
    const p = Object.prototype.hasOwnProperty.call(catalog, id) ? catalog[id] : undefined;
    if (!p || !isPurchasable(p)) return { ok: false, error: "One or more items are not available for purchase." };
    items.push({ productId: id, name: p.name, price: p.price, qty: 1 });
  }
  const subtotal = items.reduce((s, i) => s + i.price, 0);
  let discount = 0;
  if (couponRequested) {
    const r = evaluateCoupon(coupon, subtotal, now, userUses);
    if (!r.ok) return { ok: false, error: r.error };
    discount = r.discount;
  }
  return { ok: true, items, subtotal, discount, total: subtotal - discount, couponCode: couponRequested && coupon ? coupon.code : null };
}
