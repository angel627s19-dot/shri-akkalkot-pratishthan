import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { createNotification } from "@/lib/audit";
import { sendMail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`contact:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many messages sent. Please wait before trying again." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid contact submission" },
        { status: 400 }
      );
    }

    const msg = await prisma.contactMessage.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "NEW",
      },
    });

    await createNotification({
      title: "New Contact Message",
      message: `${msg.fullName}: ${msg.subject}`,
      type: "CONTACT",
      linkUrl: "/admin/settings?tab=messages",
    });

    await sendMail({
      to: msg.email,
      subject: "We received your inquiry - Shri Akkalkot Pratishthan",
      html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
        <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
        <p>Namaskar ${msg.fullName},</p>
        <p>Thank you for contacting Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli regarding "<strong>${msg.subject}</strong>". Our Math office will respond shortly.</p>
      </div>`,
    });

    return NextResponse.json(
      { ok: true, id: msg.id, message: "Your message has been sent to the Math office." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact error:", err);
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 });
  }
}
