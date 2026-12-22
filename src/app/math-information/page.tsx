import React from "react";
import Link from "next/link";
import {
  Info,
  BookOpen,
  Target,
  Building2,
  Users,
  Phone,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle, LotusGlyph } from "@/components/shared/Ornamentals";

export const dynamic = "force-dynamic";

export default async function MathInformationPage() {
  const [settings, photos, cmsPages] = await Promise.all([
    getSiteSettingsSafe(),
    prisma.galleryMedia.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.page.findMany({
      where: {
        slug: { in: ["about-us", "math-history", "trust-management"] },
        status: "PUBLISHED",
        deletedAt: null,
      },
      select: { slug: true, excerpt: true, featuredImage: true },
    }),
  ]);

  const pageMap = new Map(cmsPages.map((p) => [p.slug, p]));
  const aboutPage = pageMap.get("about-us");
  const historyPage = pageMap.get("math-history");
  const trustPage = pageMap.get("trust-management");

  const sidebarItems = [
    { id: "about", label: "About the Math", href: "#about", active: true, icon: <Info className="w-4 h-4" /> },
    { id: "history", label: "Our History", href: "#history", icon: <BookOpen className="w-4 h-4" /> },
    { id: "mission", label: "Our Mission & Vision", href: "#mission", icon: <Target className="w-4 h-4" /> },
    { id: "facilities", label: "Facilities", href: "#facilities", icon: <Building2 className="w-4 h-4" /> },
    { id: "trust", label: "Trust & Management", href: "#trust", icon: <Users className="w-4 h-4" /> },
    { id: "contact", label: "Contact Details", href: "/contact", icon: <Phone className="w-4 h-4" /> },
  ];

  const facilities = [
    "Spiritual Hall",
    "Annadan Seva",
    "Library",
    "Clean & Peaceful Campus",
  ];

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Math Information"
        marathiSubtitle="मठाची माहिती"
        marathiQuote="अक्कलकोटचा हा मठ, भक्तांच्या श्रद्धेचा आधार आहे..."
        breadcrumbLabel="Math Information"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left Sidebar (matching reference Image 4) */}
          <div className="lg:col-span-3">
            <PublicSidebar
              title="Math Information"
              items={sidebarItems}
              quoteMarathi="गुरु कृपे शिवाय काहीच नाही..."
            />
          </div>

          {/* Main Content matching reference Image 4 */}
          <div className="lg:col-span-9 space-y-6">
            {/* About the Math + Temple Exterior Image */}
            <div id="about" className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <OrnamentalSectionTitle
                  align="left"
                  title="About the Math"
                  marathiSubtitle="श्री स्वामी समर्थांचा प्रेरणा स्थळ"
                />
                <p className="text-sm text-[#4A2518] leading-relaxed">
                  <strong>{settings.orgName}, Swami Samarth Math, Sangli</strong>{" "}
                  {aboutPage?.excerpt ||
                    "is a sacred place of devotion, where the divine blessings of Shri Swami Samarth are always felt. The Math is dedicated to spiritual upliftment, social service and spreading the teachings of Shri Swami Samarth."}
                </p>
              </div>
              <div className="md:col-span-5">
                <div className="devotional-card p-1.5 overflow-hidden">
                  <img
                    src={aboutPage?.featuredImage || "/images/temple-exterior.jpg"}
                    alt="Shri Akkalkot Pratishthan Swami Samarth Math, Sangli"
                    className="w-full h-44 sm:h-48 object-cover rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* 3-Card Row: Our History, Our Mission & Vision, Facilities */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div id="history" className="devotional-card devotional-card-hover p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <LotusGlyph className="w-5 h-3.5" variant="maroon" />
                    <h3 className="font-devotional font-bold text-lg text-[#650000]">
                      Our History
                    </h3>
                  </div>
                  <div className="flex items-start gap-3">
                    <img
                      src={historyPage?.featuredImage || "/images/swami-murti-darshan.jpg"}
                      alt="Sacred Tradition"
                      className="w-20 h-24 object-cover rounded-lg border border-[#E2BA6F] shrink-0 sepia-[.25]"
                    />
                    <p className="text-xs text-[#4A2518] leading-relaxed">
                      {historyPage?.excerpt ||
                        "The Math has a rich history of devotion and service, continuing the sacred tradition of Shri Swami Samarth in Sangli."}
                    </p>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <Link
                    href="/pages/math-history"
                    className="btn-maroon px-5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Know More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div id="mission" className="devotional-card devotional-card-hover p-4 flex flex-col justify-between text-center">
                <div>
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Target className="w-5 h-5 text-[#8B0000]" />
                    <h3 className="font-devotional font-bold text-lg text-[#650000]">
                      Our Mission &amp; Vision
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A2518] leading-relaxed px-2">
                    To spread the message of love, devotion and service through spirituality and
                    selfless work across Sangli and Maharashtra.
                  </p>
                </div>
                <div className="mt-4">
                  <Link
                    href="/swami-samarth#teachings"
                    className="btn-maroon px-5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Know More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div id="facilities" className="devotional-card devotional-card-hover p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Building2 className="w-5 h-5 text-[#8B0000]" />
                    <h3 className="font-devotional font-bold text-lg text-[#650000]">Facilities</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A2518] px-2">
                    {facilities.map((fac) => (
                      <li key={fac} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
                        <span>{fac}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-center mt-4">
                  <Link
                    href="/seva"
                    className="btn-maroon px-5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Know More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Trust & Management + Quick Info */}
            <div id="trust" className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-7 devotional-card p-5 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center shrink-0">
                    <Users className="w-6 h-6 text-[#8B0000]" />
                  </div>
                  <div>
                    <h3 className="font-devotional font-bold text-xl text-[#650000]">
                      Trust &amp; Management
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4A2518] mt-1.5 leading-relaxed">
                      {trustPage?.excerpt ||
                        `Managed by ${settings.orgName}, our Math is guided by a dedicated team committed to keeping the divine mission alive for future generations with full transparency and devotional discipline.`}
                    </p>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <Link
                    href="/pages/trust-management"
                    className="btn-maroon px-6 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Know More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5 devotional-card overflow-hidden">
                <div className="admin-header-strip px-4 py-2.5 flex items-center justify-center gap-2">
                  <Info className="w-4 h-4 text-[#F4B400]" />
                  <h3 className="font-devotional font-bold text-base">Quick Info</h3>
                </div>
                <div className="p-4 space-y-2.5 text-xs sm:text-sm text-[#4A2518]">
                  <div className="flex justify-between gap-2 border-b border-[#E6C78A] pb-1.5">
                    <span className="font-semibold text-[#650000]">Math Location</span>
                    <span>Sangli, Maharashtra</span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#E6C78A] pb-1.5">
                    <span className="font-semibold text-[#650000]">Established</span>
                    <span>With Divine Blessings</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-[#650000]">Main Deity</span>
                    <span>Shri Swami Samarth</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Math Gallery Row */}
            <div className="space-y-4">
              <OrnamentalSectionTitle title="Math Gallery" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {photos.map((p) => (
                  <Link
                    key={p.id}
                    href="/gallery"
                    className="devotional-card devotional-card-hover p-1 overflow-hidden block"
                  >
                    <img
                      src={p.fileUrl}
                      alt={p.title}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                  </Link>
                ))}
                <Link
                  href="/gallery"
                  className="relative devotional-card devotional-card-hover p-1 overflow-hidden flex items-center justify-center text-center group"
                >
                  <img
                    src="/images/temple-exterior.jpg"
                    alt="More Gallery Photos"
                    className="w-full h-24 object-cover rounded-lg brightness-50 group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute z-10 btn-maroon px-3 py-1.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1 shadow-lg">
                    <span>View More Photos</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayoutShell>
  );
}
