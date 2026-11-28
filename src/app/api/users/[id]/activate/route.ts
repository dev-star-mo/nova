import { userAction } from "@/lib/server/user-actions";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return userAction(req, ctx, { data: { isActive: true }, message: "User activated successfully." });
}
