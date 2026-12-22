import React from "react";
import {
  Phone,
  MapPin,
  Clock,
  Send,
  HelpCircle,
  Mail,
  ExternalLink,
  Building2,
  Users,
  Heart,
  HeartHandshake,
} from "lucide-react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle } from "@/components/shared/Ornamentals";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import { FaqAccordion } from "@/components/public/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettingsSafe();

  const sidebarItems = [
    { id: "contact", label: "Contact Us", href: "#contact-info", active: true, icon: <Phone className="w-4 h-4" /> },
    { id: "location", label: "Our Location", href: "#our-location", icon: <MapPin className="w-4 h-4" /> },
    { id: "hours", label: "Working Hours", href: "#contact-info", icon: <Clock className="w-4 h-4" /> },
    { id: "send", label: "Send a Message", href: "#send-message", icon: <Send className="w-4 h-4" /> },
    { id: "faq", label: "FAQ", href: "#faq", icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const pillars = [
    { label: "A Divine Place\nof Faith & Peace", icon: <Building2 className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Guided by the Blessings\nof Shri Swami Samarth", icon: <Users className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Serving Devotees\nwith Love", icon: <Heart className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Together in Devotion", icon: <HeartHandshake className="w-6 h-6 text-[#8B0000]" /> },
  ];

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Contact Us"
        marathiSubtitle="आपली सेवा, आमचे सौभाग्य"
        marathiQuote="आपल्या प्रश्नांसाठी, सूचनांसाठी आम्ही सदैव उपलब्ध आहोत..."
        breadcrumbLabel="Contact Us"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar matching Image 8 */}
          <div className="lg:col-span-3">
            <PublicSidebar
              title="Contact Menu"
              items={sidebarItems}
              quoteMarathi="स्वामींचे नाम घेता सर्व दु:ख दूर होते..."
            />
          </div>

          {/* Center Section matching Image 8 */}
          <div id="contact-info" className="lg:col-span-6 space-y-6">
            <OrnamentalSectionTitle
              title="Get In Touch"
              marathiSubtitle="श्री स्वामी समर्थांच्या कृपेने आम्ही सदैव आपल्या सोबत आहोत"
            />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              {/* Contact Details Column */}
              <div className="md:col-span-5 space-y-3">
                <div className="devotional-card p-3.5 flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#8B0000] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#4A2518] leading-relaxed">
                    <strong className="block text-[#650000] text-sm">{settings.orgName}</strong>
                    {settings.address}
                  </div>
                </div>
                <div className="devotional-card p-3.5 flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#8B0000] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#4A2518] space-y-0.5">
                    <p>{settings.contactPhone}</p>
                    {settings.secondaryPhone && <p>{settings.secondaryPhone}</p>}
                  </div>
                </div>
                <div className="devotional-card p-3.5 flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#8B0000] shrink-0" />
                  <span className="text-xs text-[#4A2518] break-all">{settings.contactEmail}</span>
                </div>
                <div className="devotional-card p-3.5 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#8B0000] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#4A2518]">
                    <strong className="block text-[#650000]">Darshan Timings</strong>
                    {settings.darshanTimings.map((d) => (
                      <p key={d.id}>{d.timeRange}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Send a Message Card */}
              <div id="send-message" className="md:col-span-7 devotional-card p-5 space-y-3">
                <OrnamentalSectionTitle title="Send a Message" size="sm" />
                <ContactFormClient />
              </div>
            </div>

            <FaqAccordion />
          </div>

          {/* Right Column matching Image 8 */}
          <div id="our-location" className="lg:col-span-3 space-y-5">
            <div className="devotional-card p-2 overflow-hidden">
              <img
                src="/images/temple-exterior.jpg"
                alt={settings.orgName}
                className="w-full h-40 object-cover rounded-xl"
              />
              <div className="mt-2 bg-[#650000] text-[#FFF4DF] text-xs font-semibold text-center py-1.5 rounded-full">
                {settings.orgName}
              </div>
            </div>

            <div className="devotional-card p-3 space-y-3">
              <OrnamentalSectionTitle title="Our Location" size="sm" />
              <a
                href="https://www.google.com/maps/search/?api=1&query=Swami+Samarth+Math+Sangli+Maharashtra"
                target="_blank"
                rel="noreferrer"
                className="block relative rounded-xl overflow-hidden border border-[#E2BA6F] h-44 bg-[#F3EFE2] group"
              >
                <svg
                  viewBox="0 0 320 200"
                  className="absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  <rect width="320" height="200" fill="#EFECE1" />
                  <path d="M0 45 L320 85 M0 135 L320 95 M60 0 L125 200 M210 0 L175 200" stroke="#FFFFFF" strokeWidth="9" />
                  <path d="M0 45 L320 85 M0 135 L320 95 M60 0 L125 200 M210 0 L175 200" stroke="#E0D9C5" strokeWidth="1.5" />
                  <path d="M20 175 L295 25" stroke="#F7D58B" strokeWidth="6" />
                  <rect x="25" y="15" width="58" height="32" rx="4" fill="#DCE8D2" />
                  <rect x="225" y="125" width="66" height="44" rx="4" fill="#DCE8D2" />
                  <rect x="115" y="140" width="48" height="28" rx="4" fill="#E3E6EC" />
                </svg>
                <div className="relative z-10 h-full flex flex-col items-center justify-center p-3">
                  <div className="bg-white/95 border border-[#E2BA6F] rounded-xl px-3 py-1.5 shadow-md flex items-center gap-2 group-hover:scale-105 transition-transform">
                    <MapPin className="w-5 h-5 text-[#B71C1C] fill-[#B71C1C]/20 shrink-0" />
                    <div className="text-left leading-tight">
                      <span className="block text-xs font-bold text-[#650000]">
                        Swami Samarth Math
                      </span>
                      <span className="block text-[10px] text-[#6E4736]">Sangli, Maharashtra</span>
                    </div>
                  </div>
                </div>
                <span className="absolute bottom-2 left-2.5 text-[10px] font-semibold text-[#5C6B73] bg-white/85 px-1.5 py-0.5 rounded">
                  Sangli Map
                </span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Swami+Samarth+Math+Sangli+Maharashtra"
                target="_blank"
                rel="noreferrer"
                className="btn-cream w-full py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom 4-Pillar Strip matching Image 8 */}
        <div className="devotional-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2BA6F]">
          {pillars.map((p) => (
            <div key={p.label} className="flex items-center gap-3 px-3 py-2">
              <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] border border-[#DDA845] flex items-center justify-center shrink-0">
                {p.icon}
              </div>
              <p className="font-devotional font-bold text-xs sm:text-sm text-[#650000] whitespace-pre-line leading-snug">
                {p.label}
              </p>
            </div>
          ))}
        </div>
      </section>
    </PublicLayoutShell>
  );
}
