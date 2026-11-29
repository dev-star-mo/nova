import { createHash, randomBytes } from "crypto";
import type { User } from "@prisma/client";
import { sendMail } from "@/lib/mailer";
import { siteUrl } from "@/lib/server/http";

export const normalizeEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const newToken = () => randomBytes(32).toString("hex");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function sendVerificationEmail(user: User, token: string): Promise<boolean> {
  const link = `${siteUrl()}/auth/verify-email?token=${token}`;
  return sendMail({
    to: user.email,
    subject: "Verify your email",
    html: `<p>Hi ${user.name ?? ""},</p><p>Verify your email: <a href="${link}">${link}</a></p>`,
  });
}

export async function sendResetEmail(user: User, token: string): Promise<boolean> {
  const link = `${siteUrl()}/auth/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
  return sendMail({
    to: user.email,
    subject: "Reset your password",
    html: `<p>Reset your password: <a href="${link}">${link}</a></p><p>This link expires in 1 hour.</p>`,
  });
}
