import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const patchSchema = z.object({
  roleId: z.string().min(1),
  permissionIds: z.array(z.string().min(1)),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({
      orderBy: { displayName: "asc" },
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
    }),
    prisma.permission.findMany({ orderBy: [{ module: "asc" }, { label: "asc" }] }),
  ]);

  return NextResponse.json({
    roles: roles.map((r) => ({
      id: r.id,
      name: r.name,
      displayName: r.displayName,
      description: r.description,
      userCount: r._count.users,
      permissionIds: r.permissions.map((p) => p.permissionId),
    })),
    permissions,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role permission payload" }, { status: 400 });
    }

    const role = await prisma.role.findUnique({ where: { id: parsed.data.roleId } });
    if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });
    if (role.name === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Super Admin permissions cannot be restricted." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
      ...parsed.data.permissionIds.map((permissionId) =>
        prisma.rolePermission.create({
          data: { roleId: role.id, permissionId },
        })
      ),
    ]);

    await logAudit({
      actorUserId: auth.user.id,
      action: "ROLE_PERMISSIONS_UPDATED",
      entityType: "Role",
      entityId: role.id,
      summary: `Updated permissions for role ${role.displayName} (${parsed.data.permissionIds.length} permissions)`,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update role permissions" }, { status: 500 });
  }
}
