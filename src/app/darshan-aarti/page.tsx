import React from "react";
import Link from "next/link";
import { Clock, Flame, Sparkles, Radio, Sun, Moon, ArrowRight } from "lucide-react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle, NamaskarHandsGlyph } from "@/components/shared/Ornamentals";
import { LiveDarshanButton } from "@/components/public/LiveDarshanButton";

export const dynamic = "force-dynamic";

export default async function DarshanAartiPage() {
  const settings = await getSiteSettingsSafe();

  const sidebarItems = [
    { id: "timings", label: "Darshan Timings", href: "#timings", active: true, icon: <Clock className="w-4 h-4" /> },
    { id: "aarti", label: "Aarti Schedule", href: "#aarti", icon: <Flame className="w-4 h-4" /> },
    { id: "pooja", label: "Daily Pooja", href: "#special", icon: <Sparkles className="w-4 h-4" /> },
    { id: "special", label: "Special Darshan", href: "#special", icon: <Sparkles className="w-4 h-4" /> },
    { id: "online", label: "Online Darshan", href: "#online", icon: <Radio className="w-4 h-4" /> },
  ];

  const specialSevas = [
    { title: "Panch Aarti Darshan", image: "/images/aarti-lamp.jpg", href: "/seva/pooja-seva" },
    { title: "Abhishek Seva", image: "/images/swami-murti-darshan.jpg", href: "/seva/pooja-seva" },
    { title: "Maha Prasad Seva", image: "/images/annadan-prasad.jpg", href: "/seva/annadan-seva" },
    { title: "Darshan Queue Info", image: "/images/bhajan-gathering.jpg", href: "/pages/darshan-guidelines" },
  ];

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Darshan & Aarti"
        marathiSubtitle="दर्शन घ्या... कृपा अनुभवा..."
        marathiQuote="श्री स्वामी समर्थांच्या चरणी शरण येणाऱ्या प्रत्येक भक्ताला शांती आणि आनंद मिळतो."
        breadcrumbLabel="Darshan & Aarti"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Sidebar matching Image 7 */}
          <div className="lg:col-span-3 space-y-5">
            <PublicSidebar
              title="Darshan & Aarti"
              items={sidebarItems}
              quoteMarathi="श्री स्वामी समर्थांच्या दर्शनानेच होतो, सर्व संकटांचा नाश..."
            />
            <div className="devotional-card p-1.5 overflow-hidden">
              <img
                src="/images/aarti-lamp.jpg"
                alt="Sacred Panch Aarti Lamp"
                className="w-full h-36 object-cover rounded-xl"
              />
            </div>
          </div>

          {/* Main Content matching Image 7 */}
          <div className="lg:col-span-9 space-y-7">
            {/* Darshan Timings + Paduka Image */}
            <div id="timings" className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-4">
                <OrnamentalSectionTitle
                  align="left"
                  title="Darshan Timings"
                  marathiSubtitle="श्री स्वामी समर्थांच्या दर्शनासाठी निश्चित वेळा"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {settings.darshanTimings.map((slot, idx) => (
                    <div key={slot.id} className="devotional-card p-4 text-center">
                      <div className="w-10 h-10 mx-auto rounded-full bg-[#FBE8C8] border border-[#DDA845] flex items-center justify-center mb-2">
                        {idx === 0 ? (
                          <Sun className="w-5 h-5 text-[#D97706]" />
                        ) : (
                          <Moon className="w-5 h-5 text-[#8B0000]" />
                        )}
                      </div>
                      <h3 className="font-devotional font-bold text-base text-[#650000]">
                        {slot.title}
                      </h3>
                      <p className="text-sm sm:text-base font-bold text-[#5C0000] mt-1">
                        {slot.timeRange}
                      </p>
                      <p className="text-[11px] text-[#6E4736] mt-1">{slot.notes}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="devotional-card p-2 overflow-hidden">
                  <img
                    src="/images/swami-paduka.jpg"
                    alt="Shri Swami Samarth Sacred Paduka"
                    className="w-full h-52 object-cover rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Aarti Schedule + Live Darshan Card */}
            <div id="aarti" className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-9 space-y-4">
                <OrnamentalSectionTitle
                  align="left"
                  title="Aarti Schedule"
                  marathiSubtitle="भक्तीभावाने सहभागी व्हा"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {settings.aartiSchedule.map((aarti) => (
                    <div
                      key={aarti.id}
                      className="devotional-card devotional-card-hover p-4 text-center"
                    >
                      <Flame className="w-6 h-6 text-[#D97706] mx-auto mb-1.5" />
                      <h4 className="font-devotional font-bold text-sm text-[#650000]">
                        {aarti.name}
                      </h4>
                      <p className="font-marathi text-[11px] text-[#7A3B1E]">{aarti.marathiName}</p>
                      <p className="font-bold text-sm text-[#4A1C12] mt-1.5">{aarti.time}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div id="online" className="md:col-span-3 flex">
                <LiveDarshanButton aartiSchedule={settings.aartiSchedule} />
              </div>
            </div>

            {/* Special Darshan & Sevas + Right Devotional Card */}
            <div id="special" className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-9 space-y-4">
                <OrnamentalSectionTitle align="left" title="Special Darshan & Sevas" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {specialSevas.map((s) => (
                    <Link
                      key={s.title}
                      href={s.href}
                      className="devotional-card devotional-card-hover p-2 flex flex-col"
                    >
                      <img
                        src={s.image}
                        alt={s.title}
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                      <span className="text-xs font-semibold text-center text-[#650000] py-1">
                        {s.title}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="md:col-span-3 devotional-card p-4 pb-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="w-12 h-12 rounded-full bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center mb-2">
                  <NamaskarHandsGlyph className="w-9 h-9" />
                </div>
                <p className="font-marathi text-xs font-bold text-[#650000]">|| श्री स्वामी समर्थ ||</p>
                <p className="font-marathi text-xs text-[#4A2518] mt-1.5 leading-relaxed">
                  दर्शन हीच भक्ती, आणि भक्ती हीच शक्ती !
                </p>
                <Link
                  href="/seva"
                  className="btn-maroon mt-3 px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1"
                >
                  <span>Know More</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#E56B00] via-[#F4B400] to-[#B71C1C] opacity-80" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayoutShell>
  );
}
