import path from "path";
import type { Attachment } from "@prisma/client";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export function attachmentJson(a: Attachment) {
  return {
    id: a.id,
    name: a.name,
    file_name: a.fileName,
    mime_type: a.mimeType,
    url: a.url,
    thumbnail_url: a.url,
    original_image_url: a.url,
    size: a.size,
    attachable_type: a.attachableType,
    attachable_id: a.attachableId,
    created_at: a.createdAt.toISOString(),
  };
}
