import React from "react";
import {
  HeartHandshake,
  Users,
  Star,
  Image as ImageIcon,
  HelpCircle,
  CheckCircle2,
  Utensils,
  Sparkles,
  Heart,
  BookOpen,
} from "lucide-react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";
import { OrnamentalSectionTitle, LotusGlyph } from "@/components/shared/Ornamentals";
import { VolunteerFormClient } from "@/components/public/VolunteerFormClient";

export const dynamic = "force-dynamic";

export default async function SevabhavPage() {
  const settings = await getSiteSettingsSafe();

  const sidebarItems = [
    { id: "become", label: "Become a Volunteer", href: "#volunteer-form", active: true, icon: <HeartHandshake className="w-4 h-4" /> },
    { id: "initiatives", label: "Our Initiatives", href: "#initiatives", icon: <Users className="w-4 h-4" /> },
    { id: "benefits", label: "Volunteer Benefits", href: "#why-volunteer", icon: <Star className="w-4 h-4" /> },
    { id: "gallery", label: "Volunteer Gallery", href: "/gallery?category=SEVABHAV", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "faq", label: "FAQ", href: "/contact#faq", icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const initiatives = [
    {
      title: "Annadan Seva",
      desc: "Serve food with love to devotees and needy.",
      image: "/images/annadan-prasad.jpg",
      icon: <Utensils className="w-4 h-4 text-[#8B0000]" />,
    },
    {
      title: "Temple Seva",
      desc: "Help in maintaining our temple premises.",
      image: "/images/sevabhav-seva.jpg",
      icon: <Sparkles className="w-4 h-4 text-[#8B0000]" />,
    },
    {
      title: "Blood Donation",
      desc: "Contribute for life-saving medical camps.",
      image: "/images/pooja-thali.jpg",
      icon: <Heart className="w-4 h-4 text-[#8B0000]" />,
    },
    {
      title: "Education Support",
      desc: "Support deserving students in need.",
      image: "/images/bhajan-gathering.jpg",
      icon: <BookOpen className="w-4 h-4 text-[#8B0000]" />,
    },
  ];

  const whyVolunteer = [
    "Serve the society",
    "Feel spiritual bliss",
    "Be a part of a divine mission",
    "Build a better world",
  ];

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Sevabhav"
        marathiSubtitle="सेवा हीच खरी भक्ती"
        marathiQuote="समाजसेवा, मानवसेवा हीच खरी ईश्वरसेवा आहे..."
        breadcrumbLabel="Sevabhav"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar matching Image 6 */}
          <div className="lg:col-span-3">
            <PublicSidebar
              title="Sevabhav Menu"
              items={sidebarItems}
              quoteMarathi="सेवेतच सुख आहे..."
            />
          </div>

          {/* Center Main Area matching Image 6 */}
          <div className="lg:col-span-6 space-y-6">
            <OrnamentalSectionTitle
              title="Join Our Sevabhav Family"
              marathiSubtitle="Let's come together to serve the society and spread the blessings of Shri Swami Samarth"
              subtitle={`At ${settings.orgName}, we believe in the power of selfless service. Be a part of our Sevabhav initiative and contribute your time, skills and kindness.`}
            />

            <div id="initiatives" className="space-y-4">
              <OrnamentalSectionTitle title="Our Initiatives" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {initiatives.map((init) => (
                  <div key={init.title} className="devotional-card devotional-card-hover p-2.5 text-center">
                    <img
                      src={init.image}
                      alt={init.title}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                    <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                      {init.icon}
                      <h3 className="font-devotional font-bold text-[11px] xl:text-xs text-[#650000]">
                        {init.title}
                      </h3>
                    </div>
                    <p className="text-[11px] text-[#6E4736] mt-1 leading-snug">{init.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div id="volunteer-form" className="devotional-card p-5 space-y-3">
              <OrnamentalSectionTitle
                title="Become a Volunteer"
                subtitle="Fill in the form below to register for our Sevabhav activities."
              />
              <VolunteerFormClient enabled={settings.enableVolunteerRegistration} />
            </div>
          </div>

          {/* Right Sidebar matching Image 6 */}
          <div id="why-volunteer" className="lg:col-span-3 space-y-5">
            <div className="devotional-card overflow-hidden">
              <div className="admin-header-strip px-4 py-3 text-center">
                <h3 className="font-devotional font-bold text-base">Why Volunteer?</h3>
              </div>
              <ul className="p-4 space-y-3 text-sm text-[#4A2518]">
                {whyVolunteer.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 border-b border-[#E6C78A]/60 pb-2 last:border-none last:pb-0">
                    <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative rounded-2xl overflow-hidden border-2 border-[#DFA94B] shadow-md aspect-[4/4.5] bg-[#FDF1D6]">
              <img
                src="/images/temple-exterior.jpg"
                alt="Together for a Greater Cause"
                className="absolute inset-0 w-full h-full object-cover object-bottom brightness-105"
              />
              <div
                className="relative z-10 p-5 text-center flex flex-col items-center justify-start pt-7 h-full"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,244,223,0.96) 0%, rgba(253,234,198,0.86) 44%, rgba(253,234,198,0.18) 100%)",
                }}
              >
                <LotusGlyph className="w-7 h-5 mb-2" variant="maroon" />
                <h4 className="font-devotional font-bold text-lg text-[#650000] leading-snug">
                  Together for
                  <br />a Greater Cause
                </h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      <NewsletterWaveBanner quoteText="Sevabhav is the path to true happiness..." subtitle="Get updates about seva & events." />
    </PublicLayoutShell>
  );
}
