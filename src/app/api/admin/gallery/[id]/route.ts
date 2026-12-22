import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.galleryMedia.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Media item not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    title?: string;
    description?: string | null;
    category?: string;
    albumId?: string | null;
    isFeatured?: boolean;
  };

  const updated = await prisma.galleryMedia.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.albumId !== undefined ? { albumId: body.albumId || null } : {}),
      ...(body.isFeatured !== undefined ? { isFeatured: body.isFeatured } : {}),
    },
    include: { album: true },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.galleryMedia.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return NextResponse.json({ error: "Media item not found" }, { status: 404 });
  }

  await prisma.galleryMedia.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "GALLERY_DELETED",
    entityType: "GalleryMedia",
    entityId: id,
    summary: `Deleted gallery item "${existing.title}"`,
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
