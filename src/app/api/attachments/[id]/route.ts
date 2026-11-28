import { prisma } from "@/lib/server/db";
import { fail, json, parseId, requireAdmin, type RouteCtx, safe } from "@/lib/server/http";
import { attachmentJson } from "@/lib/server/attachments";
import { destroyImage } from "@/lib/server/cloudinary";

export const GET = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Attachment not found.", 404);
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) return fail("Attachment not found.", 404);
  return json({ attachment: attachmentJson(row) });
});

export const DELETE = safe(async (req: Request, ctx: RouteCtx) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Attachment not found.", 404);
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) return fail("Attachment not found.", 404);

  // Remove from Cloudinary first so a failure doesn't orphan the image.
  if (row.publicId && !(await destroyImage(row.publicId))) {
    return fail("Could not delete the image from Cloudinary. Try again.", 502);
  }
  await prisma.attachment.delete({ where: { id } });
  return json({ message: "Attachment deleted successfully." });
});
