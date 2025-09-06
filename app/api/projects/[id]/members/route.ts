import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { isProjectLead } from "@/lib/permissions";
import { roleSchema } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser();
  requireAuth(user);
  if (!(await isProjectLead(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { email, role } = await req.json();
  const parsed = roleSchema.safeParse({ role });
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const invitee = await prisma.user.findUnique({ where: { email } });
  if (!invitee) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const member = await prisma.projectMember.upsert({
    where: { userId_projectId: { userId: invitee.id, projectId: params.id } },
    update: { role: parsed.data.role },
    create: { userId: invitee.id, projectId: params.id, role: parsed.data.role },
  });

  return NextResponse.json(member, { status: 201 });
}
