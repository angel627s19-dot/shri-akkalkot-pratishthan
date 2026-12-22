import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, MapPin, Users, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { EventRegistrationForm } from "@/components/public/EventRegistrationForm";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: { _count: { select: { registrations: true } } },
  });

  if (!event || event.deletedAt || !event.isPublished) {
    notFound();
  }

  return (
    <PublicLayoutShell>
      <PublicHero
        title={event.title}
        marathiSubtitle={event.marathiTitle || "विशेष उत्सव व सोहळा"}
        marathiQuote="संतांच्या चरणी, भक्तीचा उत्सव, हेच आमचे जीवन..."
        breadcrumbLabel={event.title}
      />

      <section className="max-w-[1160px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        <Link
          href="/events"
          className="btn-cream px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Events &amp; Utsav</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-7 devotional-card overflow-hidden">
            <img
              src={event.imageUrl || "/images/palkhi-utsav.jpg"}
              alt={event.title}
              className="w-full h-72 object-cover"
            />
            <div className="p-6 space-y-4">
              {event.marathiTitle && (
                <p className="font-marathi text-lg font-bold text-[#8B0000]">
                  {event.marathiTitle}
                </p>
              )}
              <h2 className="font-devotional text-2xl font-bold text-[#650000]">{event.title}</h2>
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-[#6E4736] py-2 border-y border-[#E6C78A]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#8B0000]" />
                  {new Date(event.eventDate).toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#8B0000]" />
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8B0000]" />
                  {event.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#8B0000]" />
                  {event._count.registrations} Registered
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#4A2518] leading-relaxed">
                {event.description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <EventRegistrationForm
              eventId={event.id}
              eventTitle={event.title}
              enabled={event.registrationEnabled}
            />
          </div>
        </div>
      </section>
    </PublicLayoutShell>
  );
}
