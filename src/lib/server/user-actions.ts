import type { NextResponse } from "next/server";
import type { Prisma, User } from "@prisma/client";
import { prisma } from "@/lib/server/db";
import { fail, json, parseId, requireAdmin, requireSuperAdmin, userJson } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** Shared flow: auth guard → find target → apply change → `{message, user}`. */
export async function userAction(
  req: Request,
  ctx: Ctx,
  opts: {
    superOnly?: boolean;
    check?: (target: User, actor: User) => string | null;
    data: Prisma.UserUpdateInput;
    message: string;
  }
): Promise<NextResponse> {
  const g = opts.superOnly ? await requireSuperAdmin(req) : await requireAdmin(req);
  if (g.error) return g.error;

  const id = parseId((await ctx.params).id);
  if (id == null) return fail("User not found.", 404);
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return fail("User not found.", 404);

  const problem = opts.check?.(target, g.user);
  if (problem) return fail(problem, 422);

  const user = await prisma.user.update({ where: { id }, data: opts.data });
  return json({ message: opts.message, user: userJson(user) });
}
