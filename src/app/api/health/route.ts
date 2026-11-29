import { json } from "@/lib/server/http";
import { prisma } from "@/lib/server/db";

/** Reports which required settings are present (never their values) and whether the database answers. */
export async function GET() {
  const env = Object.fromEntries(
    ["DATABASE_URL", "JWT_SECRET", "NEXT_PUBLIC_SITE_URL", "BREVO_API_KEY", "SUPPORT_EMAIL", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].map(
      (k) => [k, Boolean(process.env[k])]
    )
  );

  let database: { ok: boolean; error?: string; tables?: boolean } = { ok: false };
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = { ok: true };
    try {
      await prisma.user.count();
      database.tables = true;
    } catch (e) {
      database.tables = false;
      database.error = `Connected, but the tables are missing or outdated (run prisma migrate deploy): ${(e as { code?: string }).code ?? "unknown"}`;
    }
  } catch (e) {
    const err = e as { code?: string; message?: string };
    database = { ok: false, error: `${err.code ?? "ERROR"}: ${(err.message ?? "").trim().split("\n").slice(-1)[0]}` };
  }

  return json({ env, database }, database.ok && database.tables ? 200 : 503);
}
