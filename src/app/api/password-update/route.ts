import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { fail, json, readJson, requireUser, safe } from "@/lib/server/http";

export const POST = safe(async (req: Request) => {
  const g = await requireUser(req);
  if (g.error) return g.error;

  const b = await readJson(req);
  const oldPassword = typeof b.old_password === "string" ? b.old_password : "";
  const password = typeof b.password === "string" ? b.password : "";

  if (!(await bcrypt.compare(oldPassword, g.user.passwordHash))) return fail("The current password is incorrect.", 422);
  if (password.length < 8) return fail("The password must be at least 8 characters.", 422);
  if (password !== b.confirm_password) return fail("The password confirmation does not match.", 422);

  await prisma.user.update({ where: { id: g.user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  return json({ message: "Password updated successfully." });
});
