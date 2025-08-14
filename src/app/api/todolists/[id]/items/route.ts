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
  const items = await prisma.todoItem.findMany({
    where: { listId },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const listId = getListId(req);
  if (!listId) return NextResponse.json({ error: "Missing list id" }, { status: 400 });
  const { content } = await req.json();
  if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });
  const created = await prisma.todoItem.create({
    data: { content, listId },
  });
  return NextResponse.json(created, { status: 201 });
}



