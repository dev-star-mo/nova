import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { authUserJson, fail, isUniqueViolation, json, readJson, safe } from "@/lib/server/http";
import { newToken, normalizeEmail, sendVerificationEmail, validEmail } from "@/lib/server/auth";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = normalizeEmail(b.email);
  const password = typeof b.password === "string" ? b.password : "";

  if (!name) return fail("The name field is required.", 422);
  if (!validEmail(email)) return fail("Enter a valid email address.", 422);
  if (password.length < 8) return fail("The password must be at least 8 characters.", 422);
  if (password !== b.confirm_password) return fail("The password confirmation does not match.", 422);
  if (await prisma.user.findUnique({ where: { email } })) return fail("The email has already been taken.", 422);

  const bootstrapAdmin = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const token = newToken();
  const user = await prisma.user
    .create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role: bootstrapAdmin && bootstrapAdmin === email ? "superadmin" : "user",
        verificationToken: token,
        subscribed: Boolean(b.subscribe_to_newsletter),
      },
    })
    .catch((err) => {
      if (isUniqueViolation(err)) return null;
      throw err;
    });
  if (!user) return fail("The email has already been taken.", 422);
  const sent = await sendVerificationEmail(user, token);

  return json(
    {
      message: sent
        ? "Registration successful. Please verify your email."
        : "Account created, but we could not send the verification email. Use \"Resend verification\" to try again.",
      user: authUserJson(user),
    },
    201
  );
});
