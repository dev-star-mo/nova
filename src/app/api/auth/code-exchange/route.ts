import { fail, safe } from "@/lib/server/http";

export const POST = safe(async () => {
  return fail("Google sign-in is not configured.", 501);
});
