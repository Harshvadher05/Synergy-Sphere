import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { availabilitySchema } from "@/lib/validators";
import { isProjectLead } from "@/lib/permissions";

export async function PUT(req: Request, { params }: { params: { id: string, userId: string } }) {
  const user = await getAuthUser();
  requireAuth(user);

  // members can set their own; lead can set anyone's
  const self = user!.id === params.userId;
  const canLead = await isProjectLead(user!.id, params.id);
  if (!self && !canLead) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = availabilitySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const updated = await prisma.projectMember.update({
    where: { userId_projectId: { userId: params.userId, projectId: params.id } },
    data: { availability: parsed.data.availability },
  });
  return NextResponse.json(updated);
}
