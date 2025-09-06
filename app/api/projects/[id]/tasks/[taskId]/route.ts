import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";
import { taskUpdateSchema } from "@/lib/validators";
import { isProjectLead } from "@/lib/permissions";

export async function GET(_: Request, { params }: { params: { taskId: string } }) {
  const task = await prisma.task.findUnique({ where: { id: params.taskId } });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(task);
}

export async function PUT(req: Request, { params }: { params: { taskId: string } }) {
  const user = await getAuthUser(); requireAuth(user);

  const task = await prisma.task.findUnique({ where: { id: params.taskId } });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isLead = await isProjectLead(user!.id, task.projectId);
  const isAssignee = user!.id === task.assigneeId;

  const body = await req.json();
  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  // assignee can only change status/description
  if (!isLead) {
    const allowed = { status: parsed.data.status, description: parsed.data.description };
    const updated = await prisma.task.update({ where: { id: task.id }, data: allowed });
    if (parsed.data.status && parsed.data.status !== task.status) {
      await prisma.taskActivity.create({
        data: { taskId: task.id, actorId: user!.id, type: "status_changed", payload: { from: task.status, to: parsed.data.status } },
      });
    }
    return NextResponse.json(updated);
  }

  // lead can update everything
  const updated = await prisma.task.update({ where: { id: task.id }, data: parsed.data });
  await prisma.taskActivity.create({
    data: { taskId: task.id, actorId: user!.id, type: "updated", payload: parsed.data },
  });

  // notify on reassignment
  if (parsed.data.assigneeId && parsed.data.assigneeId !== task.assigneeId) {
    await prisma.notification.create({
      data: { userId: parsed.data.assigneeId, taskId: task.id, type: "assignment", payload: { title: updated.title } },
    });
  }
  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: { taskId: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  const task = await prisma.task.findUnique({ where: { id: params.taskId } });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isLead = await isProjectLead(user!.id, task.projectId);
  if (!isLead) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.task.delete({ where: { id: task.id } });
  return NextResponse.json({ ok: true });
}
