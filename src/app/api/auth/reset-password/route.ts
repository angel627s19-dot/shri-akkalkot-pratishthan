import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validation";
import { sha256Hex } from "@/lib/crypto";
import { hashPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid reset payload" },
        { status: 400 }
      );
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const user = await prisma.user.findFirst({
      where: {
        resetToken: tokenHash,
        resetTokenExpiresAt: { gt: new Date() },
        deletedAt: null,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Reset link is invalid or has expired." }, { status: 400 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    // Revoke existing sessions on password reset
    await prisma.userSession.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await logAudit({
      actorUserId: user.id,
      action: "AUTH_RESET_PASSWORD",
      entityType: "User",
      entityId: user.id,
      summary: `Password reset completed for ${user.email}`,
    });

    return NextResponse.json({ ok: true, message: "Password updated successfully. You may now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "Unable to reset password" }, { status: 500 });
  }
}
