import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { eventRegistrationSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { createNotification } from "@/lib/audit";
import { sendMail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`event-reg:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many registration attempts. Please try later." }, { status: 429 });
  }

  try {
    const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (setting && !setting.enableEventRegistration) {
      return NextResponse.json(
        { error: "Event registration is currently paused by the administrator." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = eventRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { id: parsed.data.eventId },
      include: {
        registrations: { where: { status: { not: "CANCELLED" } }, select: { devoteesCount: true } },
      },
    });

    if (!event || event.deletedAt || !event.isPublished) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    if (!event.registrationEnabled) {
      return NextResponse.json({ error: "Registration is closed for this event" }, { status: 400 });
    }

    if (event.maxParticipants) {
      const currentTotal = event.registrations.reduce((acc, r) => acc + r.devoteesCount, 0);
      if (currentTotal + parsed.data.devoteesCount > event.maxParticipants) {
        return NextResponse.json(
          { error: "Event capacity has been reached for this slot." },
          { status: 400 }
        );
      }
    }

    const sessionUser = await getSessionUser();

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: event.id,
        userId: sessionUser?.id ?? null,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        devoteesCount: parsed.data.devoteesCount,
        notes: parsed.data.notes || null,
        status: "CONFIRMED",
      },
    });

    await createNotification({
      title: "New Event Registration",
      message: `${registration.fullName} registered (${registration.devoteesCount} devotee(s)) for ${event.title}.`,
      type: "EVENT",
      linkUrl: "/admin/events",
    });

    await sendMail({
      to: registration.email,
      subject: `Registration Confirmed: ${event.title}`,
      html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
        <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
        <p>Namaskar ${registration.fullName},</p>
        <p>Your registration for <strong>${event.title}</strong> (${event.startTime}) at ${event.location} is confirmed for ${registration.devoteesCount} devotee(s).</p>
      </div>`,
    });

    return NextResponse.json(
      { ok: true, registration, message: "Registration confirmed! We look forward to welcoming you at the Math." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Event registration error:", err);
    return NextResponse.json({ error: "Failed to register for event" }, { status: 500 });
  }
}
