import React from "react";
import { prisma } from "@/lib/prisma";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { EventsPageClient } from "@/components/public/EventsPageClient";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";

export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const sp = await searchParams;
  const [events, galleryPhotos] = await Promise.all([
    prisma.event.findMany({
      where: { deletedAt: null, isPublished: true },
      orderBy: { eventDate: "asc" },
      include: { _count: { select: { registrations: true } } },
    }),
    prisma.galleryMedia.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, fileUrl: true },
    }),
  ]);

  const serializedEvents = events.map((e) => ({
    ...e,
    eventDate: e.eventDate.toISOString(),
  }));

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Events & Utsav"
        marathiSubtitle="उत्सव, सोहळे आणि विशेष कार्यक्रम"
        marathiQuote="भक्ती, सेवा आणि आनंदाचा हा अखंड उत्सव..."
        breadcrumbLabel="Events & Utsav"
      />
      <EventsPageClient
        events={serializedEvents}
        galleryPhotos={galleryPhotos}
        initialFilter={sp.filter || "upcoming"}
      />
      <NewsletterWaveBanner subtitle="Subscribe to our updates for upcoming events, festivals and more." />
    </PublicLayoutShell>
  );
}
