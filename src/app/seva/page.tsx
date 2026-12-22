import React from "react";
import Link from "next/link";
import {
  Sparkles,
  HeartHandshake,
  Calendar,
  Award,
  Users,
  HandCoins,
  Building2,
  Utensils,
  Flower2,
  Heart,
  ArrowRight,
} from "lucide-react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle, NamaskarHandsGlyph } from "@/components/shared/Ornamentals";

export const dynamic = "force-dynamic";

export default async function SevaPage() {
  const settings = await getSiteSettingsSafe();

  const sidebarItems = [
    { id: "our-seva", label: "Our Seva", href: "#our-seva", active: true, icon: <Sparkles className="w-4 h-4" /> },
    { id: "seva-types", label: "Seva Types", href: "#seva-types", icon: <HeartHandshake className="w-4 h-4" /> },
    { id: "participate", label: "How to Participate", href: "#participate", icon: <Calendar className="w-4 h-4" /> },
    { id: "benefits", label: "Seva Benefits", href: "#participate", icon: <Award className="w-4 h-4" /> },
    { id: "volunteering", label: "Volunteering", href: "/sevabhav", icon: <Users className="w-4 h-4" /> },
    { id: "donation", label: "Seva Donation", href: "/donate", icon: <HandCoins className="w-4 h-4" /> },
  ];

  const iconForSlug = (slug: string) => {
    if (slug === "mandir-seva") return <Building2 className="w-5 h-5 text-[#8B0000]" />;
    if (slug === "annadan-seva") return <Utensils className="w-5 h-5 text-[#8B0000]" />;
    if (slug === "pooja-seva") return <Flower2 className="w-5 h-5 text-[#8B0000]" />;
    return <Heart className="w-5 h-5 text-[#8B0000]" />;
  };

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Seva"
        marathiSubtitle="सेवा हीच खरी भक्ती"
        marathiQuote="जिथे सेवा, तिथेच स्वामींचा वास..."
        breadcrumbLabel="Seva"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Sidebar matching Image 1 */}
          <div className="lg:col-span-3">
            <PublicSidebar
              title="Seva Menu"
              items={sidebarItems}
              quoteMarathi="सेवा हीच सर्वात मोठी पूजा आहे."
            />
          </div>

          {/* Main Area matching Image 1 */}
          <div className="lg:col-span-9 space-y-6">
            <div id="our-seva" className="text-center space-y-2">
              <OrnamentalSectionTitle
                title="Our Seva"
                marathiSubtitle="स्वामींच्या सेवेत सहभागी व्हा"
                subtitle={`At ${settings.orgName}, Swami Samarth Math, Sangli, we believe in spreading devotion, compassion and selfless service. Through your seva, you can be a part of Maharaj's divine mission.`}
              />
            </div>

            {/* 4 Seva Cards Grid matching Image 1 */}
            <div id="seva-types" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {settings.sevaItems.map((seva) => (
                <div
                  key={seva.slug}
                  className="devotional-card devotional-card-hover p-3 flex flex-col justify-between text-center"
                >
                  <div>
                    <img
                      src={seva.imageUrl}
                      alt={seva.title}
                      className="w-full h-36 object-cover rounded-xl mb-3 border border-[#E2BA6F]"
                    />
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      {iconForSlug(seva.slug)}
                      <h3 className="font-devotional font-bold text-base text-[#650000]">
                        {seva.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#6E4736] leading-relaxed px-1">
                      {seva.shortDescription}
                    </p>
                  </div>
                  <div className="mt-4">
                    <Link
                      href={`/seva/${seva.slug}`}
                      className="btn-maroon px-5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>Know More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom 2 Large CTA Cards matching Image 1 */}
            <div id="participate" className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#E5B85B] shadow-md bg-[#5C0202] min-h-[195px] flex items-center">
                <img
                  src="/images/donation-kalash.jpg"
                  alt="Make a Donation"
                  className="absolute inset-0 w-full h-full object-cover brightness-110"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(45,2,2,0.06) 0%, rgba(72,2,2,0.62) 38%, rgba(80,2,2,0.94) 54%, rgba(56,0,0,0.98) 100%)",
                  }}
                />
                <div className="absolute inset-2 rounded-xl border border-[#F4B400]/45 pointer-events-none" />
                <div className="relative z-10 ml-auto w-[56%] p-5">
                  <h3 className="font-devotional text-xl font-bold text-[#FFF8EB]">
                    Make a Donation
                  </h3>
                  <p className="text-xs text-[#FCE4B3] mt-1 leading-relaxed">
                    Your contribution helps in the maintenance of the Math and various devotional
                    activities.
                  </p>
                  <Link
                    href="/donate"
                    className="btn-gold mt-3 px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Donate Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="relative overflow-hidden devotional-card p-5 flex items-center justify-between gap-4 min-h-[195px]">
                <div className="w-14 h-14 rounded-2xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center shrink-0">
                  <Users className="w-8 h-8 text-[#8B0000]" />
                </div>
                <div className="flex-1 relative z-10 pr-10">
                  <h3 className="font-devotional text-xl font-bold text-[#650000]">
                    Become a Volunteer
                  </h3>
                  <p className="text-xs text-[#6E4736] mt-1 leading-relaxed">
                    Join our Seva Family and contribute your time and skills for a noble cause.
                  </p>
                  <Link
                    href="/sevabhav"
                    className="btn-gold mt-3 px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Register Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="pointer-events-none absolute -bottom-1 right-2 opacity-90">
                  <NamaskarHandsGlyph className="w-20 h-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayoutShell>
  );
}
