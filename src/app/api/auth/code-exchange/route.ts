import { fail } from "@/lib/server/http";

export async function POST() {
  return fail("Google sign-in is not configured.", 501);
}
