import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { randomTokenHex, sha256Hex } from "@/lib/crypto";

export const SESSION_COOKIE_NAME = "sap_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "sap-sangli-dev-auth-secret-change-in-production-32bytes-min";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  status: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  role: {
    id: string;
    name: string;
    displayName: string;
  };
  permissions: string[];
  sessionId: string;
}

export async function createUserSession(params: {
  userId: string;
  rememberMe?: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
  const settings = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
  const timeoutMinutes = settings?.sessionTimeoutMinutes ?? 30;
  const ttlMs = params.rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : Math.max(15, timeoutMinutes) * 60 * 1000;

  const expiresAt = new Date(Date.now() + ttlMs);
  const rawToken = randomTokenHex(32);
  const tokenHash = sha256Hex(rawToken);

  const session = await prisma.userSession.create({
    data: {
      userId: params.userId,
      tokenHash,
      rememberMe: Boolean(params.rememberMe),
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      expiresAt,
    },
  });

  const jwt = await new SignJWT({
    sub: params.userId,
    sid: session.id,
    rtk: rawToken,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getJwtSecret());

  return { token: jwt, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  const current = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (current) {
    try {
      const { payload } = await jwtVerify(current, getJwtSecret());
      if (typeof payload.sid === "string") {
        await prisma.userSession.updateMany({
          where: { id: payload.sid },
          data: { revokedAt: new Date() },
        });
      }
    } catch {
      // Ignore invalid token on logout
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.sub;
    const sessionId = payload.sid;
    const rawToken = payload.rtk;

    if (typeof userId !== "string" || typeof sessionId !== "string" || typeof rawToken !== "string") {
      return null;
    }

    const session = await prisma.userSession.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!session) return null;
    if (session.revokedAt) return null;
    if (session.expiresAt <= new Date()) return null;
    if (session.tokenHash !== sha256Hex(rawToken)) return null;

    const user = session.user;
    if (!user || user.deletedAt || user.status !== "ACTIVE") return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      status: user.status,
      emailVerified: user.emailVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      role: {
        id: user.role.id,
        name: user.role.name,
        displayName: user.role.displayName,
      },
      permissions: user.role.permissions.map((rp) => rp.permission.key),
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export function userHasPermission(user: SessionUser | null, permissionKey: string): boolean {
  if (!user) return false;
  if (user.role.name === "SUPER_ADMIN") return true;
  return user.permissions.includes(permissionKey);
}

export function userCanAccessAdmin(user: SessionUser | null): boolean {
  if (!user) return false;
  return user.role.name !== "DEVOTEE";
}

export async function requireAuthenticatedUser(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  return { user };
}

export async function requireAdminPermission(
  permissionKey?: string,
  requestHeaders?: Headers
): Promise<{ user: SessionUser; error?: never } | { user?: never; error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  if (!userCanAccessAdmin(user)) {
    return { error: NextResponse.json({ error: "Admin privileges required" }, { status: 403 }) };
  }

  // Enforce optional Allowed IPs restriction configured in Admin Security Settings
  if (requestHeaders) {
    const setting = await prisma.websiteSetting.findUnique({
      where: { id: "default" },
      select: { allowedIps: true },
    });
    const allowedRaw = setting?.allowedIps?.trim();
    if (allowedRaw) {
      const allowedList = allowedRaw
        .split(/[\n,]+/)
        .map((ip) => ip.trim())
        .filter(Boolean);
      const clientIp =
        requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        requestHeaders.get("x-real-ip") ||
        "127.0.0.1";
      const localAliases = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
      const isAllowed =
        allowedList.includes(clientIp) ||
        (localAliases.has(clientIp) && allowedList.some((a) => localAliases.has(a)));
      if (!isAllowed) {
        return {
          error: NextResponse.json(
            { error: "Access denied: IP address is not in the configured admin allowlist" },
            { status: 403 }
          ),
        };
      }
    }
  }

  if (permissionKey && !userHasPermission(user, permissionKey)) {
    return {
      error: NextResponse.json(
        { error: `Missing permission: ${permissionKey}` },
        { status: 403 }
      ),
    };
  }
  return { user };
}
