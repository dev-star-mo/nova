"use client";

import type { ReactNode } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { getAccessToken } from "@/lib/auth/token-store";

export type CloudinaryUpload = {
  public_id: string;
  secure_url: string;
  bytes: number;
  format: string;
  original_filename: string;
};

/** Signs upload params on our server (admin-only) so the browser can upload directly to Cloudinary. */
export function cloudinarySigner(callback: (signature: string) => void, paramsToSign: Record<string, unknown>) {
  void fetch("/api/cloudinary/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getAccessToken() ?? ""}` },
    body: JSON.stringify({ paramsToSign }),
  })
    .then((r) => r.json())
    .then((d: { signature?: string }) => callback(d.signature ?? ""));
}

export const CLOUDINARY_FOLDER = "nova/vehicles";

export function CloudinaryUploadButton({
  onUploaded,
  className,
  disabled,
  title,
  children,
}: {
  onUploaded: (upload: CloudinaryUpload) => void;
  className?: string;
  disabled?: boolean;
  title?: string;
  children: ReactNode;
}) {
  return (
    <CldUploadWidget
      options={{
        uploadSignature: cloudinarySigner as never,
        multiple: false,
        maxFiles: 1,
        folder: CLOUDINARY_FOLDER,
        sources: ["local", "url", "camera"],
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
        maxFileSize: 5_000_000,
      }}
      onSuccess={(result) => {
        const info = result?.info;
        if (!info || typeof info === "string") return;
        onUploaded({
          public_id: info.public_id,
          secure_url: info.secure_url,
          bytes: info.bytes,
          format: info.format,
          original_filename: info.original_filename,
        });
      }}
    >
      {({ open }) => (
        <button type="button" title={title} disabled={disabled} className={className} onClick={() => open()}>
          {children}
        </button>
      )}
    </CldUploadWidget>
  );
}
