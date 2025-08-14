import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getSession(req: NextRequest) {
  const raw = req.cookies.get("td_session")?.value;
  if (!raw) return null;
  const [userId, role] = raw.split(":");
  if (!userId || !role) return null;
  return { userId, role } as const;
}

function getListId(req: NextRequest): string | null {
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const idx = segments.indexOf("todolists");
  const listId = idx >= 0 ? segments[idx + 1] : undefined;
  return listId ?? null;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const listId = getListId(req);
  if (!listId) return NextResponse.json({ error: "Missing list id" }, { status: 400 });
  const list = await prisma.todoList.findFirst({
    where: { id: listId, userId: session.userId },
    include: { items: true },
  });
  if (!list) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(list);
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const listId = getListId(req);
  if (!listId) return NextResponse.json({ error: "Missing list id" }, { status: 400 });
  const { title } = await req.json();
  const updated = await prisma.todoList.update({
    where: { id: listId },
    data: { title },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const listId = getListId(req);
  if (!listId) return NextResponse.json({ error: "Missing list id" }, { status: 400 });
  await prisma.todoItem.deleteMany({ where: { listId } });
  await prisma.todoList.delete({ where: { id: listId } });
  return NextResponse.json({ ok: true });
}



