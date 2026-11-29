import { prisma } from "@/lib/server/db";
import { fail, json, parseId, readJson, requireAdmin, requireUser, userJson, type RouteCtx, safe } from "@/lib/server/http";

export const GET = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireUser(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("User not found.", 404);
  const isAdmin = g.user.role !== "user";
  if (!isAdmin && g.user.id !== id) return fail("Forbidden.", 403);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return fail("User not found.", 404);
  return json({ user: userJson(user) });
});

export const PUT = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireUser(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("User not found.", 404);
  if (g.user.role === "user" && g.user.id !== id) return fail("Forbidden.", 403);

  const b = await readJson(req);
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name) return fail("The name field is required.", 422);
  const phone = typeof b.phone_number === "string" ? b.phone_number.trim() : "";

  const exists = await prisma.user.findUnique({ where: { id } });
  if (!exists) return fail("User not found.", 404);
  if (exists.id !== g.user.id && exists.role !== "user" && g.user.role !== "superadmin") {
    return fail("Forbidden.", 403);
  }
  const user = await prisma.user.update({ where: { id }, data: { name, phoneNumber: phone || null } });
  return json({ message: "User updated successfully.", user: userJson(user) });
});

export const DELETE = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("User not found.", 404);
  if (id === g.user.id) return fail("You cannot delete your own account.", 422);

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return fail("User not found.", 404);
  if (target.role === "superadmin") return fail("A super admin cannot be deleted.", 422);
  if (target.role === "admin" && g.user.role !== "superadmin") return fail("Forbidden.", 403);

  await prisma.user.delete({ where: { id } });
  return json({ message: "User deleted successfully." });
});
