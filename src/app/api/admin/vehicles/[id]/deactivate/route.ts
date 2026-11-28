import { safe } from "@/lib/server/http";
import { toggleVehicle } from "@/lib/server/vehicle-toggle";

export const PATCH = safe(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  return toggleVehicle(req, ctx, false);
});
