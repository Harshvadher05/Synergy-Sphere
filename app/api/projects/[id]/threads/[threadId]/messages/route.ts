import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { isProjectMember } from "@/lib/permissions";
import { messageCreateSchema } from "@/lib/validators";

async function ensureMember(userId: string, threadId: string) {
  const thread = await prisma.thread.findUnique({ where: { id: threadId }, select: { projectId: true } });
  if (!thread) return false;
  return isProjectMember(userId, thread.projectId);
}

export async function GET(_: Request, { params }: { params: { threadId: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  if (!(await ensureMember(user!.id, params.threadId))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const msgs = await prisma.message.findMany({
    where: { threadId: params.threadId },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(msgs);
}

export async function POST(req: Request, { params }: { params: { threadId: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  if (!(await ensureMember(user!.id, params.threadId))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = messageCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const msg = await prisma.message.create({
    data: { threadId: params.threadId, authorId: user!.id, body: parsed.data.body },
  });
  return NextResponse.json(msg, { status: 201 });
}
