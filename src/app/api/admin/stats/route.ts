import { api } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { dashboardStats } from "@/lib/server/stats";
export const runtime = "nodejs";
export const GET = api(async () => { await requireRole(["owner", "admin", "staff"]); return dashboardStats(); });
