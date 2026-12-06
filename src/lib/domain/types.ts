export type PaymentStatus = "pending" | "processing" | "paid" | "failed" | "cancelled" | "refunded";
export type OrderStatus = "created" | "awaiting_payment" | "confirmed" | "delivered" | "cancelled" | "refunded";
export type DeliveryStatus = "not_started" | "ready" | "awaiting_file" | "delivered";
export type Gateway = "sslcommerz" | "aamarpay" | "manual_nagad" | "gumroad";
export type Role = "owner" | "admin" | "staff";

export interface Product {
  id: string; slug: string; name: string; categoryId: string; description: string;
  price: number; oldPrice: number; status: "draft" | "published"; featured: boolean; trending: boolean;
  deliveryMode: "gumroad" | "file" | "external" | "none"; gumroadUrl: string; externalUrl: string;
  coverImage: string; format: string; device: string; language: string; includes: string[]; learn: string[];
  createdDate: string; order: number; salesCount: number; ratingAvg: number; ratingCount: number;
  seo: { title: string; description: string };
}
export interface Coupon {
  code: string; type: "percent" | "fixed"; value: number; minPurchase: number; maxUses: number;
  usedCount: number; perUserLimit: number; expiresAt: number | null; active: boolean;
}
export interface Entitlement {
  userId: string; orderId: string; productId: string; status: "awaiting_file" | "active" | "revoked" | "expired";
  expiresAt: number | null; maxDownloads: number; downloadCount: number; createdAt: number;
}
export interface EmailJob {
  id: string; to: string; subject: string; html: string; status: "pending" | "sending" | "sent" | "failed";
  attempts: number; maxAttempts: number; nextAttemptAt: number; lastError: string; createdAt: number;
}
