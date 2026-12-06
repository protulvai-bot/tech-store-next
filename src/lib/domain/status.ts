import type { OrderStatus, PaymentStatus } from "./types.ts";

const PAY: Record<PaymentStatus, PaymentStatus[]> = {
  pending: ["processing", "paid", "failed", "cancelled"],
  processing: ["paid", "failed", "cancelled"],
  paid: ["refunded"],
  failed: ["pending"],       // retry
  cancelled: ["pending"],    // retry
  refunded: [],
};
const ORD: Record<OrderStatus, OrderStatus[]> = {
  created: ["awaiting_payment", "cancelled"],
  awaiting_payment: ["confirmed", "cancelled"],
  confirmed: ["delivered", "refunded", "cancelled"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};
export const canPay = (from: PaymentStatus, to: PaymentStatus) => PAY[from]?.includes(to) ?? false;
export const canOrder = (from: OrderStatus, to: OrderStatus) => ORD[from]?.includes(to) ?? false;

export interface Verification { status: "success" | "failed" | "cancelled" | "pending"; amount: number; currency: string; tranId: string }
export type MatchResult = { ok: true } | { ok: false; reason: "status" | "amount" | "currency" | "tranId" | "already_paid" };
/** Gateway/admin verification must match the stored payment exactly before anything is marked paid. */
export function matchVerification(p: { status: PaymentStatus; amount: number; currency: string; tranId: string }, v: Verification): MatchResult {
  if (p.status === "paid") return { ok: false, reason: "already_paid" };
  if (v.tranId !== p.tranId) return { ok: false, reason: "tranId" };
  if (v.currency !== p.currency) return { ok: false, reason: "currency" };
  if (v.amount !== p.amount) return { ok: false, reason: "amount" };
  if (v.status !== "success") return { ok: false, reason: "status" };
  return { ok: true };
}
