import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getSession(req: NextRequest) {
  const raw = req.cookies.get("td_session")?.value;
  if (!raw) return null;
  const [userId, role] = raw.split(":");
  if (!userId || !role) return null;
  return { userId, role } as const;
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const idx = segments.indexOf("api");
  const itemsIdx = segments.indexOf("items", idx >= 0 ? idx : 0);
  const itemId = itemsIdx >= 0 ? segments[itemsIdx + 1] : undefined;
  if (!itemId) return NextResponse.json({ error: "Missing itemId" }, { status: 400 });
  const { content, done } = await req.json();
  const updated = await prisma.todoItem.update({
    where: { id: itemId },
    data: { content, done },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  const session = getSession(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const segments = req.nextUrl.pathname.split("/").filter(Boolean);
  const idx = segments.indexOf("api");
  const itemsIdx = segments.indexOf("items", idx >= 0 ? idx : 0);
  const itemId = itemsIdx >= 0 ? segments[itemsIdx + 1] : undefined;
  if (!itemId) return NextResponse.json({ error: "Missing itemId" }, { status: 400 });
  await prisma.todoItem.delete({ where: { id: itemId } });
  return NextResponse.json({ ok: true });
}



