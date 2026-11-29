import { prisma } from "@/lib/server/db";
import { fail, json, readJson, safe } from "@/lib/server/http";
import { newToken, normalizeEmail, sendVerificationEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const email = normalizeEmail(b.email);
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (user && !user.emailVerifiedAt) {
    const token = newToken();
    const updated = await prisma.user.update({ where: { id: user.id }, data: { verificationToken: token } });
    if (!(await sendVerificationEmail(updated, token))) {
      return fail("We could not send the verification email. Please try again later.", 502);
    }
  }
  // Same response either way so accounts can't be enumerated.
  return json({ message: "If that account exists and is unverified, a new verification link has been sent." });
});
