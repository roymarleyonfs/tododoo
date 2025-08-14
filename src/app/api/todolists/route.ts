import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getSession(req: NextRequest) {
  const raw = req.cookies.get("td_session")?.value;
  if (!raw) return null;
  const [userId, role] = raw.split(":");
  if (!userId || !role) return null;
  return { userId, role } as const;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lists = await prisma.todoList.findMany({
    where: { userId: session.userId },
    include: { items: true },
  });
  return NextResponse.json(lists);
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { title } = await req.json();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

  const list = await prisma.todoList.create({ data: { title, userId: session.userId } });
  return NextResponse.json(list, { status: 201 });
}



