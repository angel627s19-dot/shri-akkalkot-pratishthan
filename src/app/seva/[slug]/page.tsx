import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, HandCoins, Users, ArrowRight } from "lucide-react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";

export const dynamic = "force-dynamic";

export default async function SevaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await getSiteSettingsSafe();
  const seva = settings.sevaItems.find((s) => s.slug === slug);

  if (!seva) {
    notFound();
  }

  const donationCatMap: Record<string, string> = {
    "mandir-seva": "MANDIR_SEVA",
    "annadan-seva": "ANNADAN_SEVA",
    "pooja-seva": "POOJA_SEVA",
    sevabhav: "GENERAL_FUND",
  };

  return (
    <PublicLayoutShell>
      <PublicHero
        title={seva.title}
        marathiSubtitle={seva.marathiTitle}
        marathiQuote="जिथे सेवा, तिथेच स्वामींचा वास..."
        breadcrumbLabel={seva.title}
      />

      <section className="max-w-[1140px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        <Link
          href="/seva"
          className="btn-cream px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Seva</span>
        </Link>

        <div className="devotional-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-5">
            <img
              src={seva.imageUrl}
              alt={seva.title}
              className="w-full h-64 object-cover rounded-2xl border-2 border-[#DFA94B]"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="font-marathi text-base font-bold text-[#8B0000]">|| {seva.marathiTitle} ||</p>
            <h2 className="font-devotional text-3xl font-bold text-[#650000]">{seva.title}</h2>
            <p className="text-sm sm:text-base text-[#4A2518] leading-relaxed">{seva.description}</p>

            <div>
              <h3 className="font-devotional font-bold text-lg text-[#650000] mb-2">
                Seva Benefits &amp; Spiritual Grace
              </h3>
              <ul className="space-y-2">
                {seva.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-[#4A2518]">
                    <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[#FDF2DB] border border-[#E2BA6F] p-4 text-sm text-[#4A2518]">
              <strong className="text-[#650000]">How to Participate:</strong> {seva.howToParticipate}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/donate?category=${donationCatMap[seva.slug] || "GENERAL_FUND"}&amount=${seva.suggestedDonation}`}
                className="btn-maroon px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
              >
                <HandCoins className="w-4 h-4 text-[#F4B400]" />
                <span>Offer Seva Donation (₹{seva.suggestedDonation})</span>
              </Link>
              <Link
                href="/sevabhav"
                className="btn-gold px-6 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>Volunteer for this Seva</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayoutShell>
  );
}
