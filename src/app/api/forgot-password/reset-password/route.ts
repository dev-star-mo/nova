import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { fail, json, readJson, safe } from "@/lib/server/http";
import { hashToken, normalizeEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const token = typeof b.token === "string" ? b.token : "";
  const password = typeof b.password === "string" ? b.password : "";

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
  if (password.length < 8) return fail("The password must be at least 8 characters.", 422);
  if (password !== b.confirm_password) return fail("The password confirmation does not match.", 422);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(password, 10),
      resetToken: null,
      resetTokenExpires: null,
      resetTokenVerified: false,
      // Proof of inbox access, so treat the email as verified.
      emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
    },
  });
  return json({ message: "Password reset successfully. You can now log in." });
});
