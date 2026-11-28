import { createHash } from "crypto";
import { fail, json, readJson, requireAdmin, safe } from "@/lib/server/http";

/** Signs Cloudinary upload params so only logged-in admins can upload (used by CldUploadWidget). */
export const POST = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;

  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!secret) return fail("Cloudinary is not configured.", 500);

  const body = await readJson(req);
  const params = body.paramsToSign;
  if (!params || typeof params !== "object") return fail("paramsToSign is required.", 422);

  const toSign = Object.entries(params as Record<string, unknown>)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(",") : String(v)}`)
    .join("&");

  const signature = createHash("sha1").update(toSign + secret).digest("hex");
  return json({ signature });
});
