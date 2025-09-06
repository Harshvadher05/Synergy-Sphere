import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getAuthUser(); requireAuth(user);
  const notif = await prisma.notification.findUnique({ where: { id: params.id } });
  if (!notif || notif.userId !== user!.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const updated = await prisma.notification.update({ where: { id: params.id }, data: { isRead: true } });
  return NextResponse.json(updated);
}
