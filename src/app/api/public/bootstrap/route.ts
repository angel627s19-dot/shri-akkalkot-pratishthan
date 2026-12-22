import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublicNavigationMenus, getSiteSettingsSafe } from "@/lib/settings";

export async function GET() {
  const [settings, menus] = await Promise.all([getSiteSettingsSafe(), getPublicNavigationMenus()]);
  return NextResponse.json({ settings, menus });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { path?: string; pageTitle?: string; visitorKey?: string };
    const cleanPath = (body.path || "/").slice(0, 200);
    const visitorKey = (body.visitorKey || "anonymous").slice(0, 80);

    const existingVisitor = await prisma.pageViewLog.findFirst({
      where: { visitorKey },
      select: { id: true },
    });

    await prisma.pageViewLog.create({
      data: {
        path: cleanPath,
        pageTitle: body.pageTitle?.slice(0, 120) || null,
        visitorKey,
        isNewVisitor: !existingVisitor,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
