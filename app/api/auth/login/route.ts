import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { compare } from "@/lib/hash";
import { loginSchema } from "@/lib/validators";
import { signSession, cookieName } from "@/lib/jwt";

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await compare(password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = signSession({ userId: user.id });
  const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.globalRole });
  res.cookies.set(cookieName, token, { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  return res;
}
