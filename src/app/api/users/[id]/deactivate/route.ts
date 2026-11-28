import { userAction } from "@/lib/server/user-actions";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return userAction(req, ctx, {
    data: { isActive: false },
    message: "User deactivated successfully.",
    check: (target, actor) =>
      target.id === actor.id
        ? "You cannot deactivate your own account."
        : target.role === "superadmin"
          ? "A super admin cannot be deactivated."
          : null,
  });
}
