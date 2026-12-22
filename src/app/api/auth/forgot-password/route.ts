import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { randomTokenHex, sha256Hex } from "@/lib/crypto";
import { sendMail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`forgot:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait before trying again." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && !user.deletedAt) {
      const rawToken = randomTokenHex(24);
      const tokenHash = sha256Hex(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken: tokenHash, resetTokenExpiresAt: expiresAt },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetLink = `${appUrl}/reset-password?token=${rawToken}`;

      const mailRes = await sendMail({
        to: email,
        subject: "Password Reset - Shri Akkalkot Pratishthan",
        html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
          <h2 style="color:#650000;">Password Reset Request</h2>
          <p>Namaskar ${user.name},</p>
          <p>Click the button below to reset your password. This link expires in 1 hour.</p>
          <p><a href="${resetLink}" style="display:inline-block;padding:10px 20px;background:#8B0000;color:#fff;text-decoration:none;border-radius:6px;">Reset Password</a></p>
        </div>`,
      });

      return NextResponse.json({
        ok: true,
        emailSent: mailRes.sent,
        smtpConfigured: mailRes.configured,
        message: mailRes.sent
          ? "If an account exists for that email, a password reset link has been sent."
          : "Reset token generated, but SMTP email delivery is not configured in Admin Settings.",
      });
    }

    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process request" }, { status: 500 });
  }
}
