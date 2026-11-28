import { prisma } from "@/lib/server/db";
import { fail, json, readJson, requireAdmin, safe } from "@/lib/server/http";
import { attachmentJson } from "@/lib/server/attachments";
import { isCloudinaryUrl } from "@/lib/server/cloudinary";

export const GET = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const rows = await prisma.attachment.findMany({ orderBy: { id: "desc" } });
  return json({ attachments: rows.map(attachmentJson) });
});

/** Records an image the browser already uploaded to Cloudinary. */
export const POST = safe(async (req: Request) => {
  const g = await requireAdmin(req);
  if (g.error) return g.error;

  const b = await readJson(req);
  if (typeof b.public_id !== "string" || !b.public_id.trim()) return fail("public_id is required.", 422);
  if (!isCloudinaryUrl(b.secure_url)) return fail("The image must be uploaded through Cloudinary.", 422);

  const attachableId = b.attachable_id != null ? String(b.attachable_id) : null;
  const row = await prisma.attachment.create({
    data: {
      name: typeof b.name === "string" ? b.name : null,
      fileName: typeof b.file_name === "string" ? b.file_name : null,
      mimeType: typeof b.mime_type === "string" ? b.mime_type : null,
      url: b.secure_url,
      publicId: b.public_id,
      size: typeof b.size === "number" ? Math.round(b.size) : null,
      attachableType: typeof b.attachable_type === "string" ? b.attachable_type : null,
      attachableId,
    },
  });
  return json({ message: "Attachment created successfully.", attachment: attachmentJson(row) }, 201);
});
