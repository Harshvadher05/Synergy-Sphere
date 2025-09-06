import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { isProjectLead, isProjectMember } from "@/lib/permissions";
import { threadCreateSchema } from "@/lib/validators";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectMember(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const threads = await prisma.thread.findMany({ where: { projectId: params.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(threads);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectLead(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = threadCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const thread = await prisma.thread.create({
    data: { projectId: params.id, name: parsed.data.name, createdBy: user!.id },
  });
  return NextResponse.json(thread, { status: 201 });
}
