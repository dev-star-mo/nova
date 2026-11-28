import { unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/server/db";
import { fail, json, parseId, requireAdmin, type RouteCtx } from "@/lib/server/http";
import { attachmentJson, UPLOAD_DIR } from "@/lib/server/attachments";

export async function GET(req: Request, ctx: RouteCtx) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Attachment not found.", 404);
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) return fail("Attachment not found.", 404);
  return json({ attachment: attachmentJson(row) });
}

export async function DELETE(req: Request, ctx: RouteCtx) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const id = parseId((await ctx.params).id);
  if (id == null) return fail("Attachment not found.", 404);
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) return fail("Attachment not found.", 404);

  await prisma.attachment.delete({ where: { id } });
  if (row.fileName) {
    await unlink(path.join(UPLOAD_DIR, path.basename(row.fileName))).catch(() => undefined);
  }
  return json({ message: "Attachment deleted successfully." });
}
