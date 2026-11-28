import { json, requireUser } from "@/lib/server/http";

// JWTs are stateless; the client discards the token.
export async function POST(req: Request) {
  const g = await requireUser(req);
  if (g.error) return g.error;
  return json({ message: "Logged out successfully." });
}
