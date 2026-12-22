import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const bulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: z.enum(["ACTIVATE", "BLOCK", "DELETE"]),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Select users and a valid bulk action" }, { status: 400 });
    }

    const filteredIds = parsed.data.ids.filter((id) => id !== auth.user.id);
    if (filteredIds.length === 0) {
      return NextResponse.json({ error: "Cannot apply bulk action to your own account" }, { status: 400 });
    }

    if (parsed.data.action === "ACTIVATE") {
      await prisma.user.updateMany({ where: { id: { in: filteredIds } }, data: { status: "ACTIVE" } });
    } else if (parsed.data.action === "BLOCK") {
      await prisma.$transaction([
        prisma.user.updateMany({ where: { id: { in: filteredIds } }, data: { status: "BLOCKED" } }),
        prisma.userSession.updateMany({ where: { userId: { in: filteredIds } }, data: { revokedAt: new Date() } }),
      ]);
    } else {
      await prisma.$transaction([
        prisma.user.updateMany({ where: { id: { in: filteredIds } }, data: { deletedAt: new Date(), status: "BLOCKED" } }),
        prisma.userSession.updateMany({ where: { userId: { in: filteredIds } }, data: { revokedAt: new Date() } }),
      ]);
    }

    await logAudit({
      actorUserId: auth.user.id,
      action: `USERS_BULK_${parsed.data.action}`,
      entityType: "User",
      summary: `Applied ${parsed.data.action} to ${filteredIds.length} user(s)`,
    });

    return NextResponse.json({ ok: true, count: filteredIds.length });
  } catch {
    return NextResponse.json({ error: "Bulk operation failed" }, { status: 500 });
  }
}
