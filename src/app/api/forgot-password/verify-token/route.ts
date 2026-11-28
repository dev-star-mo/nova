import { prisma } from "@/lib/server/db";
import { fail, json, readJson, safe } from "@/lib/server/http";
import { hashToken, normalizeEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const token = typeof b.token === "string" ? b.token : "";
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (
    !user ||
    !token ||
    user.resetToken !== hashToken(token) ||
    !user.resetTokenExpires ||
    user.resetTokenExpires < new Date()
  ) {
    return fail("This reset link is invalid or has expired.", 422);
  }
  await prisma.user.update({ where: { id: user.id }, data: { resetTokenVerified: true } });
  return json({ message: "Token is valid." });
});
