import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdminPermission } from "@/lib/auth";
import { adminUserSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const roleFilter = sp.get("role") || "ALL";
  const statusFilter = sp.get("status") || "ALL";
  const tab = sp.get("tab") || "ALL";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize") || 8)));

  let resolvedRoleNames: string[] | null = null;
  if (tab === "ADMINS") resolvedRoleNames = ["SUPER_ADMIN", "ADMIN"];
  else if (tab === "EDITORS") resolvedRoleNames = ["CONTENT_MANAGER", "EVENT_MANAGER"];
  else if (tab === "CONTRIBUTORS") resolvedRoleNames = ["DONATION_MANAGER", "VOLUNTEER_MANAGER", "DEVOTEE"];
  else if (roleFilter !== "ALL") resolvedRoleNames = [roleFilter];

  const where = {
    deletedAt: null,
    ...(tab === "BLOCKED" ? { status: "BLOCKED" } : {}),
    ...(statusFilter !== "ALL" && tab !== "BLOCKED" ? { status: statusFilter } : {}),
    ...(resolvedRoleNames ? { role: { name: { in: resolvedRoleNames } } } : {}),
    ...(q
      ? {
          OR: [{ name: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }],
        }
      : {}),
  };

  const [totalFiltered, users, roles, allUsersForCounts] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        role: true,
        loginHistory: { orderBy: { createdAt: "desc" }, take: 3 },
      },
    }),
    prisma.role.findMany({ orderBy: { displayName: "asc" } }),
    prisma.user.findMany({
      where: { deletedAt: null },
      select: { status: true, role: { select: { name: true } } },
    }),
  ]);

  const counts = {
    total: allUsersForCounts.length,
    admins: allUsersForCounts.filter((u) => ["SUPER_ADMIN", "ADMIN"].includes(u.role.name)).length,
    editors: allUsersForCounts.filter((u) => ["CONTENT_MANAGER", "EVENT_MANAGER"].includes(u.role.name)).length,
    contributors: allUsersForCounts.filter((u) =>
      ["DONATION_MANAGER", "VOLUNTEER_MANAGER", "DEVOTEE"].includes(u.role.name)
    ).length,
    active: allUsersForCounts.filter((u) => u.status === "ACTIVE").length,
    blocked: allUsersForCounts.filter((u) => u.status === "BLOCKED").length,
  };

  return NextResponse.json({
    counts,
    roles,
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      avatarUrl: u.avatarUrl,
      status: u.status,
      emailVerified: u.emailVerified,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      role: u.role,
      loginHistory: u.loginHistory,
    })),
    totalFiltered,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalFiltered / pageSize)),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = adminUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid user payload" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 });
    }

    const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
    if (!role) {
      return NextResponse.json({ error: "Selected role does not exist" }, { status: 400 });
    }

    const rawPassword = parsed.data.password || "Swami@2026!";
    const passwordHash = await hashPassword(rawPassword);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        roleId: role.id,
        status: parsed.data.status,
        avatarUrl: parsed.data.avatarUrl || null,
        passwordHash,
        emailVerified: true,
      },
      include: { role: true },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "USER_CREATED",
      entityType: "User",
      entityId: user.id,
      summary: `Created user ${user.name} (${user.role.displayName})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
          status: user.status,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
