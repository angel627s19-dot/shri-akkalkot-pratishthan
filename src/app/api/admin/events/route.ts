import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";
import { createNotification, logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("events.manage", req.headers);
  if (auth.error) return auth.error;

  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const timing = req.nextUrl.searchParams.get("timing") || "ALL";
  const category = req.nextUrl.searchParams.get("category") || "ALL";
  const now = new Date();

  const events = await prisma.event.findMany({
    where: {
      deletedAt: null,
      ...(timing === "UPCOMING" ? { eventDate: { gte: now } } : {}),
      ...(timing === "PAST" ? { eventDate: { lt: now } } : {}),
      ...(category !== "ALL" ? { category } : {}),
      ...(q
        ? {
            OR: [{ title: { contains: q } }, { location: { contains: q } }],
          }
        : {}),
    },
    orderBy: { eventDate: timing === "PAST" ? "desc" : "asc" },
    include: {
      _count: { select: { registrations: true } },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("events.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid event details" },
        { status: 400 }
      );
    }

    const existing = await prisma.event.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      return NextResponse.json({ error: "An event with this slug already exists" }, { status: 409 });
    }

    const event = await prisma.event.create({
      data: {
        ...parsed.data,
        eventDate: new Date(parsed.data.eventDate),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
      },
      include: { _count: { select: { registrations: true } } },
    });

    await createNotification({
      title: "New Event Added",
      message: `${event.title} scheduled on ${event.eventDate.toLocaleDateString("en-IN")}.`,
      type: "EVENT",
      linkUrl: "/admin/events",
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "EVENT_CREATED",
      entityType: "Event",
      entityId: event.id,
      summary: `Created event "${event.title}"`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, event }, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
