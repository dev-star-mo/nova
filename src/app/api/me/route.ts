import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { authUserJson, fail, json, readJson, safe } from "@/lib/server/http";
import { normalizeEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const password = typeof b.password === "string" ? b.password : "";
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return fail("Invalid email or password.", 401);
  }
  return json({ user: authUserJson(user) });
});
