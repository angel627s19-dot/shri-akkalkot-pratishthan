import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { volunteerSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const volunteer = await prisma.volunteer.findUnique({
    where: { id },
    include: { activities: { orderBy: { activityDate: "desc" } } },
  });

  if (!volunteer || volunteer.deletedAt) {
    return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
  }
  return NextResponse.json({ volunteer });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.volunteer.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = volunteerSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const updated = await prisma.volunteer.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.email ? { email: parsed.data.email.toLowerCase() } : {}),
      },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "VOLUNTEER_UPDATED",
      entityType: "Volunteer",
      entityId: id,
      summary: `Updated volunteer "${updated.fullName}" (${updated.status})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    return NextResponse.json({ ok: true, volunteer: updated });
  } catch (err) {
    console.error("Update volunteer error:", err);
    return NextResponse.json({ error: "Failed to update volunteer" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.volunteer.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
  }

  await prisma.volunteer.update({
    where: { id },
    data: { deletedAt: new Date(), status: "INACTIVE" },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "VOLUNTEER_DELETED",
    entityType: "Volunteer",
    entityId: id,
    summary: `Removed volunteer "${existing.fullName}"`,
    ipAddress: getClientIpFromHeaders(req.headers),
  });

  return NextResponse.json({ ok: true });
}
