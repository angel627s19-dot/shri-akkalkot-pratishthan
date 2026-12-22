import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("settings.manage", req.headers);
  if (auth.error) return auth.error;

  const body = (await req.json()) as { action: "CLEAR_CACHE" | "CLEANUP_DATA" };

  if (body.action === "CLEAR_CACHE") {
    revalidatePath("/", "layout");
    await logAudit({
      actorUserId: auth.user.id,
      action: "SYSTEM_CACHE_CLEARED",
      entityType: "System",
      summary: "Revalidated Next.js route cache across public & admin pages",
    });
    return NextResponse.json({ ok: true, message: "Application route cache cleared and revalidated." });
  }

  if (body.action === "CLEANUP_DATA") {
    const now = new Date();
    const expiredSessions = await prisma.userSession.deleteMany({
      where: { OR: [{ expiresAt: { lt: now } }, { revokedAt: { not: null } }] },
    });
    const staleDate = new Date(now.getTime() - 180 * 86400_000);
    const oldNotifs = await prisma.notification.deleteMany({
      where: { isRead: true, createdAt: { lt: staleDate } },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "SYSTEM_CLEANUP",
      entityType: "System",
      summary: `Cleaned ${expiredSessions.count} expired sessions and ${oldNotifs.count} old read notifications`,
    });

    return NextResponse.json({
      ok: true,
      message: `Cleaned up ${expiredSessions.count} expired session(s) and ${oldNotifs.count} old notification(s).`,
    });
  }

  return NextResponse.json({ error: "Unknown system action" }, { status: 400 });
}
