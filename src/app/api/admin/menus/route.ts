import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const menuSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(200),
  location: z.enum(["HEADER", "FOOTER_QUICK", "FOOTER_USEFUL"]).default("HEADER"),
  sortOrder: z.coerce.number().int().min(0).default(10),
  isVisible: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const menus = await prisma.menu.findMany({
    where: { parentId: null },
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
    include: { children: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ menus });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = menuSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid menu item" }, { status: 400 });
    }

    const menu = await prisma.menu.create({ data: parsed.data });
    revalidatePath("/", "layout");

    await logAudit({
      actorUserId: auth.user.id,
      action: "MENU_CREATED",
      entityType: "Menu",
      entityId: menu.id,
      summary: `Added menu link "${menu.label}" (${menu.location})`,
    });

    return NextResponse.json({ ok: true, menu }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create menu item" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = (await req.json()) as {
      id: string;
      label?: string;
      href?: string;
      sortOrder?: number;
      isVisible?: boolean;
    };
    if (!body.id) return NextResponse.json({ error: "Menu ID required" }, { status: 400 });

    const menu = await prisma.menu.update({
      where: { id: body.id },
      data: {
        ...(body.label !== undefined ? { label: body.label.trim() } : {}),
        ...(body.href !== undefined ? { href: body.href.trim() } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        ...(body.isVisible !== undefined ? { isVisible: body.isVisible } : {}),
      },
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, menu });
  } catch {
    return NextResponse.json({ error: "Failed to update menu item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Menu ID required" }, { status: 400 });

  await prisma.menu.delete({ where: { id } });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
