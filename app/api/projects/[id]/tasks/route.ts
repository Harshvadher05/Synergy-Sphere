import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { isProjectLead, isProjectMember } from "@/lib/permissions";
import { taskCreateSchema } from "@/lib/validators";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  if (!(await isProjectMember(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const tasks = await prisma.task.findMany({ where: { projectId: params.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(tasks);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  if (!(await isProjectLead(user!.id, params.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const data = parsed.data;
  const task = await prisma.task.create({
    data: {
      projectId: params.id,
      title: data.title,
      description: data.description,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      priority: data.priority,
      createdById: user!.id,
    },
  });

  await prisma.taskActivity.create({
    data: { taskId: task.id, actorId: user!.id, type: "created", payload: { priority: task.priority } },
  });

  // assignment notification
  await prisma.notification.create({
    data: { userId: data.assigneeId, taskId: task.id, type: "assignment", payload: { title: task.title } },
  });

  return NextResponse.json(task, { status: 201 });
}
