import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth, assertGlobalLead } from "@/lib/auth2";
import { projectCreateSchema } from "@/lib/validators";

export async function GET() {
  const user = await getAuthUser();
  requireAuth(user);
  const projects = await prisma.project.findMany({
    where: { members: { some: { userId: user!.id } } },
    include: { _count: { select: { tasks: true, members: true } }, lead: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const user = await getAuthUser();
  requireAuth(user);
  assertGlobalLead(user!);

  const body = await req.json();
  const parsed = projectCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const { name, description, startDate, endDate } = parsed.data;

  const project = await prisma.project.create({
    data: {
      name, description,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      leadId: user!.id,
      members: { create: { userId: user!.id, role: "project_lead" } },
    },
  });

  return NextResponse.json(project, { status: 201 });
}
