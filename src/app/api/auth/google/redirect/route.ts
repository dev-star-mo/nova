import { fail } from "@/lib/server/http";

export async function GET() {
  return fail("Google sign-in is not configured.", 501);
}
