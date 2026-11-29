import { safe } from "@/lib/server/http";
import { userAction } from "@/lib/server/user-actions";

export const PATCH = safe(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  return userAction(req, ctx, {
    data: { isActive: false },
    message: "User deactivated successfully.",
    check: (target, actor) =>
      target.id === actor.id
        ? "You cannot deactivate your own account."
        : target.role === "superadmin"
          ? "A super admin cannot be deactivated."
          : target.role === "admin" && actor.role !== "superadmin"
            ? "Only a super admin can deactivate an admin."
            : null,
  });
});
