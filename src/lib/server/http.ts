import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/server/db";

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const data = await req.json();
    return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export type RouteCtx<P extends string = "id"> = { params: Promise<Record<P, string>> };

export function parseId(raw: string): number | null {
  return /^\d+$/.test(raw) ? Number(raw) : null;
}

// ─── JWT ──────────────────────────────────────────────────────────────────────

function secret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error("JWT_SECRET must be set (16+ characters).");
  return new TextEncoder().encode(s);
}

export async function signToken(user: User): Promise<string> {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function currentUser(req: Request): Promise<User | null> {
  const header = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(header);
  if (!m) return null;
  try {
    const { payload } = await jwtVerify(m[1], secret());
    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return null;
    const user = await prisma.user.findUnique({ where: { id } });
    return user && user.isActive ? user : null;
  } catch {
    return null;
  }
}

type Guard = { user: User; error?: undefined } | { user?: undefined; error: NextResponse };

export async function requireUser(req: Request): Promise<Guard> {
  const user = await currentUser(req);
  if (!user) return { error: fail("Unauthenticated.", 401) };
  return { user };
}

export async function requireAdmin(req: Request): Promise<Guard> {
  const g = await requireUser(req);
  if (g.error) return g;
  if (g.user.role !== "admin" && g.user.role !== "superadmin") {
    return { error: fail("Forbidden.", 403) };
  }
  return g;
}

export async function requireSuperAdmin(req: Request): Promise<Guard> {
  const g = await requireUser(req);
  if (g.error) return g;
  if (g.user.role !== "superadmin") return { error: fail("Forbidden.", 403) };
  return g;
}

// ─── Serializers (match the shapes the frontend parses) ───────────────────────

export function userJson(u: User) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone_number: u.phoneNumber,
    role: u.role,
    is_active: u.isActive,
    email_verified: u.emailVerifiedAt != null,
    created_at: u.createdAt.toISOString(),
  };
}

export function authUserJson(u: User) {
  return {
    id: u.id,
    name: u.name ?? "",
    email: u.email,
    role: u.role,
    email_verified: u.emailVerifiedAt != null,
    created_at: u.createdAt.toISOString(),
  };
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

// ─── Error handling ───────────────────────────────────────────────────────────

/** Describe an error without leaking stack traces. Includes Prisma error codes. */
function describeError(err: unknown): string {
  if (err instanceof Error) {
    const code = (err as { code?: string }).code;
    const firstLine = err.message.trim().split("\n").filter(Boolean).slice(-1)[0] ?? err.message;
    return `${err.name}${code ? ` [${code}]` : ""}: ${firstLine}`;
  }
  return String(err);
}

/**
 * Wraps a route handler so an unexpected exception is logged (visible in Netlify function logs)
 * and returned as JSON `{ message }` instead of an empty 500.
 * Details are only included in the response when EXPOSE_ERRORS=true.
 */
export function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === "P2002";
}

export function safe<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (err) {
      const detail = describeError(err);
      const req = args[0] instanceof Request ? args[0] : null;
      console.error(`[api-error] ${req ? `${req.method} ${new URL(req.url).pathname}` : ""} ${detail}`, err);
      const expose = process.env.EXPOSE_ERRORS === "true" || process.env.NODE_ENV !== "production";
      return NextResponse.json(
        { message: expose ? `Server error — ${detail}` : "Something went wrong on the server. Please try again." },
        { status: 500 }
      );
    }
  };
}
