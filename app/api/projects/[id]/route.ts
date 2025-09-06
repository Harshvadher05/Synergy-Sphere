import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { isProjectLead, isProjectMember } from "@/lib/permissions";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectMember(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: { lead: { select: { id: true, name: true } } },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectLead(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const project = await prisma.project.update({ where: { id: params.id }, data: body });
  return NextResponse.json(project);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectLead(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
