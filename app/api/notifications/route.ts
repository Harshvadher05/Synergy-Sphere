import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth2";

export async function GET() {
  const user = await getAuthUser(); requireAuth(user);
  const items = await prisma.notification.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json(items);
}
