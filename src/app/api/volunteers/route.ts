import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { volunteerSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { createNotification } from "@/lib/audit";
import { INITIATIVE_LABELS } from "@/lib/format";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`volunteer:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait a moment." }, { status: 429 });
  }

  try {
    const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (setting && !setting.enableVolunteerRegistration) {
      return NextResponse.json(
        { error: "Volunteer registration is currently paused by the administrator." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = volunteerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Please fill all required volunteer fields" },
        { status: 400 }
      );
    }

    const sessionUser = await getSessionUser();
    const volunteer = await prisma.volunteer.create({
      data: {
        userId: sessionUser?.id ?? null,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        initiative: parsed.data.initiative,
        roleTitle: parsed.data.roleTitle || `${INITIATIVE_LABELS[parsed.data.initiative]} Sevadhari`,
        status: "PENDING",
        message: parsed.data.message || null,
      },
    });

    await createNotification({
      title: "New Volunteer Registered",
      message: `${volunteer.fullName} applied for ${INITIATIVE_LABELS[volunteer.initiative] || volunteer.initiative}.`,
      type: "VOLUNTEER",
      linkUrl: "/admin/sevabhav",
    });

    return NextResponse.json(
      {
        ok: true,
        volunteer,
        message: "Thank you for joining our Sevabhav family! Our Seva Coordinator will contact you shortly.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Volunteer submission error:", err);
    return NextResponse.json({ error: "Failed to submit volunteer application" }, { status: 500 });
  }
}
