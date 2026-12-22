import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("dashboard.view", req.headers);
  if (auth.error) return auth.error;

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.notification.count({ where: { isRead: false } }),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("dashboard.view", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = (await req.json()) as { id?: string; markAll?: boolean };
    if (body.markAll) {
      await prisma.notification.updateMany({
        where: { isRead: false },
        data: { isRead: true },
      });
    } else if (body.id) {
      await prisma.notification.update({
        where: { id: body.id },
        data: { isRead: true },
      });
    }
    const unreadCount = await prisma.notification.count({ where: { isRead: false } });
    return NextResponse.json({ ok: true, unreadCount });
  } catch {
    return NextResponse.json({ error: "Failed to update notification" }, { status: 400 });
  }
}
