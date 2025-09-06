import prisma from "./prisma";

export async function isProjectLead(userId: string, projectId: string) {
  const pm = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId, projectId } },
    select: { role: true },
  });
  return pm?.role === "project_lead";
}

export async function isProjectMember(userId: string, projectId: string) {
  const pm = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId, projectId } },
    select: { role: true },
  });
  return !!pm;
}
