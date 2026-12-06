# Payments — status and required credentials

| Method | Status | Needs |
|---|---|---|
| Manual Nagad (fallback) | **Implemented**: order first, TrxID + sender number, duplicate TrxID blocked, admin verifies, then delivery | Your Nagad merchant number (in Settings) |
| Gumroad | **Implemented** as external links (original links preserved). Not marked "paid" by us. | Nothing |
| SSLCommerz (card, bKash, Nagad, Rocket) | **Not implemented yet (Phase 5)**. `POST /api/orders` returns 501 `gateway_not_configured`. | Sandbox Store ID + Store Password (`SSLCOMMERZ_SANDBOX_*`), later live pair |
| aamarPay | **Not implemented yet (Phase 5)**. Same 501. | Sandbox Store ID + Signature Key (`AAMARPAY_SANDBOX_*`), later live pair |
| Direct bKash / Nagad / Rocket APIs | Not planned unless you hold those merchant accounts | Merchant API credentials |

Already in place for Phase 5: single `fulfillOrder()` that only marks paid after `matchVerification` (amount, currency, tranId, status), idempotent transaction, unique `tranId`, sandbox/live env separation (`PAYMENT_MODE`; live refused outside production), `paymentEvents` collection for callback audit.
Gateway endpoints and hash/verification rules will be taken from each gateway's official documentation at Phase 5, not from memory.
