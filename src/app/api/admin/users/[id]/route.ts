import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { adminUserSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
      loginHistory: { orderBy: { createdAt: "desc" }, take: 10 },
      auditLogs: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });

  if (!user || user.deletedAt) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      status: user.status,
      emailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      role: user.role,
      loginHistory: user.loginHistory,
      auditLogs: user.auditLogs,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = adminUserSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    let roleId: string | undefined;
    if (parsed.data.roleName) {
      const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
      if (!role) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
      roleId = role.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(parsed.data.avatarUrl !== undefined ? { avatarUrl: parsed.data.avatarUrl } : {}),
        ...(roleId ? { roleId } : {}),
      },
      include: { role: true },
    });

    if (updated.status === "BLOCKED") {
      await prisma.userSession.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await logAudit({
      actorUserId: auth.user.id,
      action: "USER_UPDATED",
      entityType: "User",
      entityId: id,
      summary: `Updated user ${updated.name} (${updated.role.displayName}, ${updated.status})`,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        avatarUrl: updated.avatarUrl,
        status: updated.status,
        role: updated.role,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (id === auth.user.id) {
    return NextResponse.json({ error: "You cannot deactivate your own signed-in account" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { deletedAt: new Date(), status: "BLOCKED" } }),
    prisma.userSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);

  await logAudit({
    actorUserId: auth.user.id,
    action: "USER_DEACTIVATED",
    entityType: "User",
    entityId: id,
    summary: `Deactivated user ${existing.email}`,
  });

  return NextResponse.json({ ok: true });
}
