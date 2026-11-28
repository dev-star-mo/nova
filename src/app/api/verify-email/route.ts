import { prisma } from "@/lib/server/db";
import { fail, json, readJson, safe } from "@/lib/server/http";

export const POST = safe(async (req: Request) => {
  const b = await readJson(req);
  const token = typeof b.token === "string" ? b.token : "";
  const user = token ? await prisma.user.findUnique({ where: { verificationToken: token } }) : null;
  if (!user) return fail("This verification link is invalid or has already been used.", 422);

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: new Date(), verificationToken: null },
  });
  return json({ message: "Email verified successfully. You can now log in." });
});
