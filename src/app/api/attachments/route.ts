import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/server/db";
import { fail, json, requireAdmin } from "@/lib/server/http";
import { attachmentJson, UPLOAD_DIR } from "@/lib/server/attachments";

const MAX_BYTES = 5 * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function GET(req: Request) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;
  const rows = await prisma.attachment.findMany({ orderBy: { id: "desc" } });
  return json({ attachments: rows.map(attachmentJson) });
}

export async function POST(req: Request) {
  const g = await requireAdmin(req);
  if (g.error) return g.error;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Send the file as multipart/form-data.", 422);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("The file field is required.", 422);
  const ext = EXT[file.type];
  if (!ext) return fail("Only JPEG, PNG, WebP or GIF images are allowed.", 422);
  if (file.size > MAX_BYTES) return fail("The file must not be larger than 5MB.", 422);

  const stored = `${randomUUID()}${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, stored), Buffer.from(await file.arrayBuffer()));

  const type = form.get("attachable_type");
  const attachableId = form.get("attachable_id");
  const row = await prisma.attachment.create({
    data: {
      name: typeof form.get("name") === "string" ? (form.get("name") as string) : file.name,
      fileName: stored,
      mimeType: file.type,
      url: `/api/uploads/${stored}`,
      size: file.size,
      attachableType: typeof type === "string" && type ? type : null,
      attachableId: typeof attachableId === "string" && attachableId ? attachableId : null,
    },
  });
  return json({ message: "Attachment created successfully.", attachment: attachmentJson(row) }, 201);
}
