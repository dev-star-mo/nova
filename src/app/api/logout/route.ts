import { json, requireUser, safe } from "@/lib/server/http";

// JWTs are stateless; the client discards the token.
export const POST = safe(async (req: Request) => {
  const g = await requireUser(req);
  if (g.error) return g.error;
  return json({ message: "Logged out successfully." });
});
