import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/server/attachments";
import { fail, type RouteCtx } from "@/lib/server/http";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(_req: Request, ctx: RouteCtx<"name">) {
  const name = path.basename((await ctx.params).name);
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type) return fail("Not found.", 404);
  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return fail("Not found.", 404);
  }
}
