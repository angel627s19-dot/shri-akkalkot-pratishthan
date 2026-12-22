import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("contact.manage", req.headers);
  if (auth.error) return auth.error;

  const status = req.nextUrl.searchParams.get("status") || "ALL";
  const messages = await prisma.contactMessage.findMany({
    where: status !== "ALL" ? { status } : {},
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ messages });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("contact.manage", req.headers);
  if (auth.error) return auth.error;

  const body = (await req.json()) as { id: string; status?: string; adminReply?: string };
  if (!body.id) {
    return NextResponse.json({ error: "Message ID required" }, { status: 400 });
  }

  const existing = await prisma.contactMessage.findUnique({ where: { id: body.id } });
  if (!existing) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }

  const updated = await prisma.contactMessage.update({
    where: { id: body.id },
    data: {
      status: body.adminReply ? "REPLIED" : body.status || existing.status,
      ...(body.adminReply ? { adminReply: body.adminReply, repliedAt: new Date() } : {}),
    },
  });

  if (body.adminReply) {
    await sendMail({
      to: existing.email,
      subject: `Re: ${existing.subject} - Shri Akkalkot Pratishthan`,
      html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
        <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
        <p>Namaskar ${existing.fullName},</p>
        <p>${body.adminReply}</p>
        <hr style="border-color:#E5C17B;"/>
        <p style="font-size:12px;color:#6B4423;">Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli</p>
      </div>`,
    });
  }

  await logAudit({
    actorUserId: auth.user.id,
    action: "CONTACT_MESSAGE_UPDATED",
    entityType: "ContactMessage",
    entityId: updated.id,
    summary: `Updated inquiry from ${updated.fullName} to ${updated.status}`,
  });

  return NextResponse.json({ ok: true, message: updated });
}
