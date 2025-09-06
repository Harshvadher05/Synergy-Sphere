
import { cookies } from "next/headers";
import { cookieName, verifySession } from "./jwt";
import prisma from "./prisma";

export async function getAuthUser() {
  const token = cookies().get(cookieName)?.value;
  const payload = verifySession(token);
  if (!payload) return null;
  return prisma.user.findUnique({ where: { id: payload.userId } });
}

export function requireAuth(user: any) {
  if (!user) {
    const e = new Error("Unauthorized");
    // @ts-ignore
    e.status = 401;
    throw e;
  }
}

export function assertGlobalLead(user: { globalRole: string }) {
  if (user.globalRole !== "project_lead") {
    const e = new Error("Forbidden");
    // @ts-ignore
    e.status = 403;
    throw e;
  }
}
