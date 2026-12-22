import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("events.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      registrations: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!event || event.deletedAt) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  return NextResponse.json({ event });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("events.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = eventSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.eventDate ? { eventDate: new Date(parsed.data.eventDate) } : {}),
        ...(parsed.data.endDate !== undefined
          ? { endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null }
          : {}),
      },
      include: { _count: { select: { registrations: true } } },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "EVENT_UPDATED",
      entityType: "Event",
      entityId: id,
      summary: `Updated event "${updated.title}"`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, event: updated });
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("events.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  await prisma.event.update({
    where: { id },
    data: { deletedAt: new Date(), isPublished: false },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "EVENT_DELETED",
    entityType: "Event",
    entityId: id,
    summary: `Deleted event "${existing.title}"`,
    ipAddress: getClientIpFromHeaders(req.headers),
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
