import React from "react";
import { prisma } from "@/lib/prisma";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { GalleryPageClient } from "@/components/public/GalleryPageClient";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";

export const dynamic = "force-dynamic";

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const initialCategory = sp.category || "ALL";

  const where = {
    deletedAt: null,
    ...(initialCategory !== "ALL" ? { category: initialCategory } : {}),
  };

  const [total, items, albums] = await Promise.all([
    prisma.galleryMedia.count({ where }),
    prisma.galleryMedia.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
    prisma.galleryAlbum.findMany({
      where: { deletedAt: null, isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { media: true } } },
    }),
  ]);

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Gallery"
        marathiSubtitle="भक्तीचे क्षण, आठवणींचा ठेवा"
        marathiQuote="श्री स्वामी समर्थांच्या चरणांचे दर्शन व मठातील पवित्र सोहळे..."
        breadcrumbLabel="Gallery"
      />
      <GalleryPageClient
        initialItems={items}
        initialTotalPages={Math.max(1, Math.ceil(total / 8))}
        initialAlbums={albums}
        initialCategory={initialCategory}
      />
      <NewsletterWaveBanner />
    </PublicLayoutShell>
  );
}
