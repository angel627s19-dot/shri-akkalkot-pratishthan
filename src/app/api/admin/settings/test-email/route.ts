import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("settings.manage", req.headers);
  if (auth.error) return auth.error;

  const body = (await req.json().catch(() => ({}))) as { to?: string };
  const targetEmail = (body.to || auth.user.email).trim();

  const result = await sendMail({
    to: targetEmail,
    subject: "SMTP Test Email - Shri Akkalkot Pratishthan CMS",
    html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
      <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
      <p>This is a live test email confirming that SMTP settings for <strong>Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli</strong> are working properly.</p>
      <p>Sent at: ${new Date().toISOString()}</p>
    </div>`,
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "SMTP_TEST_EMAIL",
    entityType: "WebsiteSetting",
    summary: `SMTP test to ${targetEmail}: ${result.sent ? "Delivered" : result.message}`,
  });

  if (!result.configured) {
    return NextResponse.json(
      { ok: false, configured: false, error: result.message },
      { status: 400 }
    );
  }
  if (!result.sent) {
    return NextResponse.json(
      { ok: false, configured: true, error: result.message },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, message: `Test email sent to ${targetEmail}.` });
}
