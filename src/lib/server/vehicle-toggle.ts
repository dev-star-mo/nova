import { prisma } from "@/lib/server/db";
import { fail, json, parseId, requireAdmin } from "@/lib/server/http";
import { vehicleJson } from "@/lib/server/vehicles";

export async function toggleVehicle(req: Request, ctx: { params: Promise<{ id: string }> }, isActive: boolean) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Vehicle not found.", 404);
  if (!(await prisma.vehicle.findUnique({ where: { id } }))) return fail("Vehicle not found.", 404);

  const vehicle = await prisma.vehicle.update({ where: { id }, data: { isActive } });
  return json({
    message: isActive ? "Vehicle activated successfully." : "Vehicle deactivated successfully.",
    vehicle: vehicleJson(vehicle),
  });
}
