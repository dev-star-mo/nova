import bcrypt from "bcryptjs";
import { prisma } from "@/lib/server/db";
import { fail, isUniqueViolation, json, readJson, requireAdmin, userJson, safe } from "@/lib/server/http";
import { newToken, normalizeEmail, sendVerificationEmail, validEmail } from "@/lib/server/auth";

export const GET = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  return json({ users: users.map(userJson) });
});

export const POST = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;

  const b = await readJson(req);
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = normalizeEmail(b.email);
  if (!name) return fail("The name field is required.", 422);
  if (!validEmail(email)) return fail("Enter a valid email address.", 422);
  if (await prisma.user.findUnique({ where: { email } })) return fail("The email has already been taken.", 422);

  const token = newToken();
  const user = await prisma.user
    .create({
      data: {
        name,
        email,
        // Random password; the user sets their own through "forgot password".
        passwordHash: await bcrypt.hash(newToken(), 10),
        verificationToken: token,
      },
    })
    .catch((err) => {
      if (isUniqueViolation(err)) return null;
      throw err;
    });
  if (!user) return fail("The email has already been taken.", 422);
  await sendVerificationEmail(user, token);
  return json({ message: "User created successfully.", user: userJson(user) }, 201);
});
