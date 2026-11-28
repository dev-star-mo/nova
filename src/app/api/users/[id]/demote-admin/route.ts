import { safe } from "@/lib/server/http";
import { userAction } from "@/lib/server/user-actions";

export const POST = safe(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  return userAction(req, ctx, {
    superOnly: true,
    data: { role: "user" },
    message: "Admin demoted to user successfully.",
    check: (target) => (target.role !== "admin" ? "Only admins can be demoted." : null),
  });
});
