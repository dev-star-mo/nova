import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { authUserJson, fail, json, readJson, signToken, safe } from "@/lib/server/http";
import { normalizeEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const password = typeof b.password === "string" ? b.password : "";

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return fail("Invalid email or password.", 401);
  }
  if (!user.isActive) return fail("This account has been deactivated.", 403);
  if (!user.emailVerifiedAt) return fail("Email not verified. Please verify your email.", 403);

  return json({ token: await signToken(user), token_type: "Bearer", user: authUserJson(user) });
});
