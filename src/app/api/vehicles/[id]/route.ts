import { prisma } from "@/lib/server/db";
import { fail, json, parseId, readJson, requireAdmin, type RouteCtx, safe } from "@/lib/server/http";
import { parseVehicleBody, vehicleJson } from "@/lib/server/vehicles";

export const GET = safe(async (_req: Request, ctx: RouteCtx) => {
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Vehicle not found.", 404);
  const vehicle = await prisma.vehicle.findUnique({ where: { id } });
  if (!vehicle) return fail("Vehicle not found.", 404);
  const gallery = await prisma.attachment.findMany({
    where: { attachableType: "Vehicle", attachableId: String(id) },
    orderBy: { id: "asc" },
  });
  return json({ vehicle: vehicleJson(vehicle, false, gallery) });
});

export const PUT = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Vehicle not found.", 404);
  if (!(await prisma.vehicle.findUnique({ where: { id } }))) return fail("Vehicle not found.", 404);

  const parsed = parseVehicleBody(await readJson(req));
  if ("error" in parsed) return parsed.error;

  const slug = parsed.data.slug as string;
  const clash = await prisma.vehicle.findUnique({ where: { slug } });
  if (clash && clash.id !== id) return fail("The slug has already been taken.", 422);

  const vehicle = await prisma.vehicle.update({ where: { id }, data: parsed.data as never });
  return json({ message: "Vehicle updated successfully.", vehicle: vehicleJson(vehicle) });
});

export const DELETE = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Vehicle not found.", 404);
  if (!(await prisma.vehicle.findUnique({ where: { id } }))) return fail("Vehicle not found.", 404);

  await prisma.vehicle.delete({ where: { id } });
  return json({ message: "Vehicle deleted successfully." });
});
