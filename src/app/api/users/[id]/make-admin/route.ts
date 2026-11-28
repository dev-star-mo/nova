import { userAction } from "@/lib/server/user-actions";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return userAction(req, ctx, {
    superOnly: true,
    data: { role: "admin" },
    message: "User promoted to admin successfully.",
    check: (target) => (target.role !== "user" ? "Only regular users can be made admin." : null),
  });
}
