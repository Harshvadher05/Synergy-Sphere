import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";

export async function PUT(req: Request, { params }: { params: { messageId: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  const msg = await prisma.message.findUnique({ where: { id: params.messageId } });
  if (!msg || msg.authorId !== user!.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { body } = await req.json();
  const updated = await prisma.message.update({ where: { id: params.messageId }, data: { body, editedAt: new Date() } });
  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: { messageId: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  const msg = await prisma.message.findUnique({ where: { id: params.messageId } });
  if (!msg || msg.authorId !== user!.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.message.delete({ where: { id: params.messageId } });
  return NextResponse.json({ ok: true });
}
