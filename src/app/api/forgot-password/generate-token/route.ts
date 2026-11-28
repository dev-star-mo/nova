import { prisma } from "@/lib/server/db";
import { json, readJson, safe } from "@/lib/server/http";
import { hashToken, newToken, normalizeEmail, sendResetEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (user && user.isActive) {
    const token = newToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashToken(token),
        resetTokenExpires: new Date(Date.now() + 60 * 60 * 1000),
        resetTokenVerified: false,
      },
    });
    await sendResetEmail(user, token);
  }
  return json({ message: "If that email exists, a password reset link has been sent." });
});
