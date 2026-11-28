import { safe } from "@/lib/server/http";
import { userAction } from "@/lib/server/user-actions";

export const PATCH = safe(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  return userAction(req, ctx, { data: { isActive: true }, message: "User activated successfully." });
});
