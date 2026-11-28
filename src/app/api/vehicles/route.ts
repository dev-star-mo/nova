import { prisma } from "@/lib/server/db";
import { currentUser, fail, json, readJson, requireAdmin, safe } from "@/lib/server/http";
import { parseVehicleBody, vehicleJson, vehiclePublicJson } from "@/lib/server/vehicles";

export const GET = safe(async (req: Request) => {
  // Public sees active vehicles only; admins also see deactivated ones so they can re-enable them.
  const viewer = await currentUser(req);
  const isAdmin = viewer?.role === "admin" || viewer?.role === "superadmin";
  const vehicles = await prisma.vehicle.findMany({
    where: isAdmin ? {} : { isActive: true },
    orderBy: { createdAt: "desc" },
  });
  const attachments = await prisma.attachment.findMany({
    where: { attachableType: "Vehicle", attachableId: { in: vehicles.map((v) => String(v.id)) } },
    orderBy: { id: "asc" },
  });
  const byVehicle = new Map<string, string[]>();
  for (const a of attachments) {
    const list = byVehicle.get(a.attachableId ?? "") ?? [];
    list.push(a.url);
    byVehicle.set(a.attachableId ?? "", list);
  }
  return json({ vehicles: vehicles.map((v) => vehiclePublicJson(v, byVehicle.get(String(v.id)) ?? [])) });
});

export const POST = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;

  const parsed = parseVehicleBody(await readJson(req));
  if ("error" in parsed) return parsed.error;

  const slug = parsed.data.slug as string;
  if (await prisma.vehicle.findUnique({ where: { slug } })) return fail("The slug has already been taken.", 422);

  const vehicle = await prisma.vehicle.create({ data: parsed.data as never });
  return json({ message: "Vehicle created successfully.", vehicle: vehicleJson(vehicle, true) }, 201);
});
