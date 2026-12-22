import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage";
import { createNotification, logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const category = sp.get("category") || "ALL";
  const albumId = sp.get("albumId") || "ALL";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(48, Math.max(8, Number(sp.get("pageSize") || 12)));

  const where = {
    deletedAt: null,
    ...(category !== "ALL" ? { category } : {}),
    ...(albumId !== "ALL" ? { albumId } : {}),
    ...(q ? { OR: [{ title: { contains: q } }, { description: { contains: q } }] } : {}),
  };

  const [totalCount, items, albums] = await Promise.all([
    prisma.galleryMedia.count({ where }),
    prisma.galleryMedia.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { album: true },
    }),
    prisma.galleryAlbum.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { media: true } } },
    }),
  ]);

  return NextResponse.json({
    items,
    albums,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const files = formData.getAll("files").filter((f): f is File => f instanceof File);
      const single = formData.get("file");
      if (single instanceof File && files.length === 0) files.push(single);

      const category = String(formData.get("category") || "MANDIR_DARSHAN");
      const albumId = formData.get("albumId") ? String(formData.get("albumId")) : null;
      const baseTitle = String(formData.get("title") || "").trim();
      const description = String(formData.get("description") || "").trim() || null;

      if (files.length === 0) {
        return NextResponse.json({ error: "Please choose at least one image file to upload" }, { status: 400 });
      }

      const created = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const saved = await saveUploadedImage({ file: f, folder: "gallery" });
        const fallbackTitle = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        const item = await prisma.galleryMedia.create({
          data: {
            title: baseTitle ? (files.length > 1 ? `${baseTitle} (${i + 1})` : baseTitle) : fallbackTitle,
            description,
            mediaType: "IMAGE",
            category,
            albumId: albumId || null,
            fileUrl: saved.url,
            mimeType: saved.mimeType,
            fileSizeBytes: saved.sizeBytes,
            uploadedById: auth.user.id,
          },
          include: { album: true },
        });
        created.push(item);
      }

      await createNotification({
        title: "New Gallery Upload",
        message: `${created.length} photo(s) added to ${category.replace(/_/g, " ")}.`,
        type: "SYSTEM",
        linkUrl: "/admin/gallery",
      });

      await logAudit({
        actorUserId: auth.user.id,
        action: "GALLERY_UPLOADED",
        entityType: "GalleryMedia",
        summary: `Uploaded ${created.length} media item(s) to gallery`,
      });

      revalidatePath("/", "layout");
      return NextResponse.json({ ok: true, items: created }, { status: 201 });
    }

    // JSON payload (e.g. Video URL item)
    const body = (await req.json()) as {
      title: string;
      description?: string;
      mediaType?: string;
      category?: string;
      albumId?: string | null;
      fileUrl: string;
      thumbnailUrl?: string;
    };

    if (!body.title || !body.fileUrl) {
      return NextResponse.json({ error: "Title and media URL are required" }, { status: 400 });
    }

    const item = await prisma.galleryMedia.create({
      data: {
        title: body.title,
        description: body.description || null,
        mediaType: body.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        category: body.category || "MANDIR_DARSHAN",
        albumId: body.albumId || null,
        fileUrl: body.fileUrl,
        thumbnailUrl: body.thumbnailUrl || null,
        uploadedById: auth.user.id,
      },
      include: { album: true },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "GALLERY_ITEM_ADDED",
      entityType: "GalleryMedia",
      entityId: item.id,
      summary: `Added gallery ${item.mediaType}: "${item.title}"`,
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, items: [item] }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to upload gallery media";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
