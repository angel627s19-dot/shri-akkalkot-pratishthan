import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category") || "ALL";
  const mediaType = sp.get("mediaType") || "ALL";
  const q = (sp.get("q") || "").trim();
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(24, Math.max(4, Number(sp.get("pageSize") || 8)));

  const where = {
    deletedAt: null,
    ...(category !== "ALL" ? { category } : {}),
    ...(mediaType !== "ALL" ? { mediaType } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, items, albums] = await Promise.all([
    prisma.galleryMedia.count({ where }),
    prisma.galleryMedia.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { album: true },
    }),
    prisma.galleryAlbum.findMany({
      where: { deletedAt: null, isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { media: true } } },
    }),
  ]);

  return NextResponse.json({
    items,
    albums,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
