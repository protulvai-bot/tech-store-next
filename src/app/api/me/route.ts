import { api } from "@/lib/server/http";
import { getSession } from "@/lib/server/auth";
export const runtime = "nodejs";
export const GET = api(async () => { const s = await getSession(); return { user: s ? { email: s.email, name: s.name, role: s.role } : null }; });
