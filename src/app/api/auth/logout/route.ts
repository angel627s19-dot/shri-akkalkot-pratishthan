import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST() {
  const user = await getSessionUser();
  await clearSessionCookie();
  if (user) {
    await logAudit({
      actorUserId: user.id,
      action: "AUTH_LOGOUT",
      entityType: "User",
      entityId: user.id,
      summary: `${user.name} logged out`,
    });
  }
  return NextResponse.json({ ok: true });
}
