import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.password !== password) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // Simple cookie auth for demo purposes only
  const res = NextResponse.json({ role: user.role, userId: user.id });
  res.cookies.set("td_session", `${user.id}:${user.role}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return res;
}



