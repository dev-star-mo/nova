import { prisma } from "@/lib/server/db";
import { json, requireAdmin, userJson } from "@/lib/server/http";

export async function GET(req: Request) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const admins = await prisma.user.findMany({ where: { role: "admin" }, orderBy: { createdAt: "desc" } });
  return json({ admins: admins.map(userJson) });
}
