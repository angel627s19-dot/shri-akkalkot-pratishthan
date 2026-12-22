import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { pageSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const page = await prisma.page.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!page || page.deletedAt) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }
  return NextResponse.json({ page });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = pageSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      const clash = await prisma.page.findUnique({ where: { slug: parsed.data.slug } });
      if (clash) {
        return NextResponse.json({ error: "Another page already uses this URL slug" }, { status: 409 });
      }
    }

    const updated = await prisma.page.update({
      where: { id },
      data: {
        ...parsed.data,
        categoryId: parsed.data.categoryId === "" ? null : parsed.data.categoryId,
      },
      include: { category: true },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "PAGE_UPDATED",
      entityType: "Page",
      entityId: id,
      summary: `Updated page "${updated.title}" (${updated.status})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, page: updated });
  } catch (err) {
    console.error("Update page error:", err);
    return NextResponse.json({ error: "Failed to update page" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  await prisma.page.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED", showInMenu: false },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "PAGE_DELETED",
    entityType: "Page",
    entityId: id,
    summary: `Deleted page "${existing.title}"`,
    ipAddress: getClientIpFromHeaders(req.headers),
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
