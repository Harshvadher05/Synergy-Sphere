import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hash } from "@/lib/hash";
import { signupSchema } from "@/lib/validators";
import { signSession, cookieName } from "@/lib/jwt";

export async function POST(req: Request) {
  console.log("Hello");
let body;
try {
  body = await req.json();
} catch (err) {
  return NextResponse.json({ error: "Invalid or missing JSON body" }, { status: 400 });
}


const parsed = signupSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.format(), { status: 400 });

  const { name, email, password } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hash(password), globalRole: "member" },
  });

  // const token = signSession({ userId: user.id });
  const res = NextResponse.json({ id: user.id, name: user.name, email: user.email });
  // res.cookies.set(cookieName);
  return res;
}
