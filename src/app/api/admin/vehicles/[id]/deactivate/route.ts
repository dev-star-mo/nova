import { toggleVehicle } from "@/lib/server/vehicle-toggle";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return toggleVehicle(req, ctx, false);
}
