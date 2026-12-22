import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createUserSession, hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { randomTokenHex } from "@/lib/crypto";
import { sendMail } from "@/lib/mailer";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many registration attempts. Please try later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const devoteeRole = await prisma.role.findUnique({ where: { name: "DEVOTEE" } });
    if (!devoteeRole) {
      return NextResponse.json({ error: "System role configuration missing" }, { status: 500 });
    }

    const verificationToken = randomTokenHex(24);
    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        phone: parsed.data.phone || null,
        passwordHash,
        roleId: devoteeRole.id,
        status: "ACTIVE",
        emailVerified: false,
        verificationToken,
      },
      include: { role: true },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verifyUrl = `${appUrl}/api/auth/verify-email?token=${verificationToken}`;

    const mailResult = await sendMail({
      to: email,
      subject: "Verify your Devotee Account - Shri Akkalkot Pratishthan",
      html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
        <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
        <p>Namaskar ${user.name},</p>
        <p>Thank you for registering with Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.</p>
        <p><a href="${verifyUrl}" style="display:inline-block;padding:10px 20px;background:#8B0000;color:#fff;text-decoration:none;border-radius:6px;">Verify Email Address</a></p>
      </div>`,
    });

    const { token, expiresAt } = await createUserSession({
      userId: user.id,
      rememberMe: false,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent"),
    });
    await setSessionCookie(token, expiresAt);

    await logAudit({
      actorUserId: user.id,
      action: "AUTH_REGISTER",
      entityType: "User",
      entityId: user.id,
      summary: `New devotee registered: ${user.email}`,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role.name,
        },
        emailVerificationSent: mailResult.sent,
        message: mailResult.sent
          ? "Account created! Please verify your email address from your inbox."
          : "Account created and signed in. Email verification delivery requires SMTP configuration in Admin Settings.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
