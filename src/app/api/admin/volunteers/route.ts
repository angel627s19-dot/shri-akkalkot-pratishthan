import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { getSiteSettingsSafe } from "@/lib/settings";
import { volunteerSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const status = sp.get("status") || "ALL";
  const initiative = sp.get("initiative") || "ALL";

  const where = {
    deletedAt: null,
    ...(status !== "ALL" ? { status } : {}),
    ...(initiative !== "ALL" ? { initiative } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q } },
            { email: { contains: q } },
            { phone: { contains: q } },
            { roleTitle: { contains: q } },
          ],
        }
      : {}),
  };

  const [volunteers, totalCount, activeCount, pendingCount, hoursAgg, siteSettings] = await Promise.all([
    prisma.volunteer.findMany({
      where,
      orderBy: { joinedAt: "desc" },
      include: { activities: { orderBy: { activityDate: "desc" }, take: 5 } },
    }),
    prisma.volunteer.count({ where: { deletedAt: null } }),
    prisma.volunteer.count({ where: { deletedAt: null, status: "ACTIVE" } }),
    prisma.volunteer.count({ where: { deletedAt: null, status: "PENDING" } }),
    prisma.volunteer.aggregate({ where: { deletedAt: null }, _sum: { serviceHours: true } }),
    getSiteSettingsSafe(),
  ]);

  return NextResponse.json({
    stats: {
      totalCount,
      activeCount,
      pendingCount,
      totalHours: hoursAgg._sum.serviceHours ?? 0,
    },
    volunteerRoles: siteSettings.volunteerRoles,
    volunteers,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = volunteerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid volunteer data" },
        { status: 400 }
      );
    }

    const volunteer = await prisma.volunteer.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        initiative: parsed.data.initiative,
        roleTitle: parsed.data.roleTitle || "Sevadhari",
        status: parsed.data.status || "ACTIVE",
        serviceHours: parsed.data.serviceHours ?? 0,
        message: parsed.data.message || null,
        photoUrl: parsed.data.photoUrl || null,
      },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "VOLUNTEER_CREATED",
      entityType: "Volunteer",
      entityId: volunteer.id,
      summary: `Added volunteer "${volunteer.fullName}" (${volunteer.roleTitle})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    return NextResponse.json({ ok: true, volunteer }, { status: 201 });
  } catch (err) {
    console.error("Create volunteer error:", err);
    return NextResponse.json({ error: "Failed to add volunteer" }, { status: 500 });
  }
}
