import { createHash } from "crypto";

export function isCloudinaryUrl(u: unknown): u is string {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  return typeof u === "string" && !!cloud && u.startsWith(`https://res.cloudinary.com/${cloud}/`);
}

/** Resized copy built from the same asset via Cloudinary's URL transformations. */
export function thumbnailUrl(url: string): string {
  return url.includes("/upload/") ? url.replace("/upload/", "/upload/c_fill,w_600,h_400,q_auto,f_auto/") : url;
}

/** Delete an image from Cloudinary. Returns true when it is gone (or already missing). */
export async function destroyImage(publicId: string): Promise<boolean> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return false;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHash("sha1").update(`public_id=${publicId}&timestamp=${timestamp}${secret}`).digest("hex");
  const body = new URLSearchParams({ public_id: publicId, timestamp, api_key: key, signature });

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { result?: string };
    return res.ok && (data.result === "ok" || data.result === "not found");
  } catch {
    return false;
  }
}
