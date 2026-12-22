import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { logAudit } from "@/lib/audit";

const albumSchema = z.object({
  title: z.string().trim().min(2),
  category: z.string().default("MANDIR_DARSHAN"),
  description: z.string().optional().nullable(),
  coverImageUrl: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  const albums = await prisma.galleryAlbum.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { media: true } } },
  });
  return NextResponse.json({ albums });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = albumSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Album title is required" }, { status: 400 });
    }

    const baseSlug = slugify(parsed.data.title) || "album";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const album = await prisma.galleryAlbum.create({
      data: {
        title: parsed.data.title,
        slug,
        category: parsed.data.category,
        description: parsed.data.description || null,
        coverImageUrl: parsed.data.coverImageUrl || "/images/temple-exterior.jpg",
      },
      include: { _count: { select: { media: true } } },
    });

    revalidatePath("/", "layout");
    await logAudit({
      actorUserId: auth.user.id,
      action: "ALBUM_CREATED",
      entityType: "GalleryAlbum",
      entityId: album.id,
      summary: `Created album "${album.title}"`,
    });

    return NextResponse.json({ ok: true, album }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create album" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = (await req.json()) as {
      id: string;
      title?: string;
      category?: string;
      description?: string | null;
      coverImageUrl?: string | null;
    };
    if (!body.id) {
      return NextResponse.json({ error: "Album id required" }, { status: 400 });
    }

    const album = await prisma.galleryAlbum.update({
      where: { id: body.id },
      data: {
        ...(body.title !== undefined ? { title: body.title.trim() } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.coverImageUrl !== undefined ? { coverImageUrl: body.coverImageUrl } : {}),
      },
      include: { _count: { select: { media: true } } },
    });

    revalidatePath("/", "layout");
    await logAudit({
      actorUserId: auth.user.id,
      action: "ALBUM_UPDATED",
      entityType: "GalleryAlbum",
      entityId: album.id,
      summary: `Updated album "${album.title}"`,
    });

    return NextResponse.json({ ok: true, album });
  } catch {
    return NextResponse.json({ error: "Failed to update album" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Album id required" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.galleryMedia.updateMany({ where: { albumId: id }, data: { albumId: null } }),
    prisma.galleryAlbum.update({ where: { id }, data: { deletedAt: new Date(), isPublished: false } }),
  ]);

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
