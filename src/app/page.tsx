import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Sun,
  Moon,
  Flame,
  Users,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettingsSafe } from "@/lib/settings";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";
import { HeroLotusDivider, LotusGlyph, OrnamentalSectionTitle, NamaskarHandsGlyph } from "@/components/shared/Ornamentals";
import { GalleryGridClient } from "@/components/public/GalleryGridClient";
import { ContactFormClient } from "@/components/public/ContactFormClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettingsSafe();
  const now = new Date();

  const [upcomingEvents, featuredGallery] = await Promise.all([
    prisma.event.findMany({
      where: { deletedAt: null, isPublished: true, eventDate: { gte: now } },
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.galleryMedia.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
  ]);

  const highlights = [
    {
      title: "Sacred Paduka Darshan",
      desc: "Experience serene daily Darshan of Shri Swami Samarth Maharaj Paduka & Murti.",
      icon: <Sparkles className="w-6 h-6 text-[#8B0000]" />,
    },
    {
      title: "Daily Annadan Seva",
      desc: "Sattvic Mahaprasad served daily with warmth to visiting devotees and pilgrims.",
      icon: <HeartHandshake className="w-6 h-6 text-[#8B0000]" />,
    },
    {
      title: "Vedic Aarti & Parayan",
      desc: "Four daily Aartis from Kakad to Shej Aarti along with Thursday Guru Charitra.",
      icon: <Flame className="w-6 h-6 text-[#8B0000]" />,
    },
    {
      title: "Sevabhav Community",
      desc: "Youth education support, blood donation camps, and compassionate social welfare.",
      icon: <Users className="w-6 h-6 text-[#8B0000]" />,
    },
  ];

  const testimonials = [
    {
      name: "Suresh & Madhuri Deshpande",
      city: "Sangli",
      quote:
        "Stepping into Swami Samarth Math during Kakad Aarti fills our family with indescribable peace and renewed strength.",
    },
    {
      name: "Dr. Ashwini Kulkarni",
      city: "Miraj",
      quote:
        "The discipline of the Sevadharis, purity of Annadan Mahaprasad, and soulful Thursday Bhajan make this Math a true sanctuary.",
    },
    {
      name: "Pravin Joshi",
      city: "Kolhapur",
      quote:
        "Whenever life feels uncertain, Swami Maharaj's assurance 'Bhivu Nakos' echoes right here in the Sangli sanctum.",
    },
  ];

  return (
    <PublicLayoutShell>
      {/* 1. Large Devotional Hero Banner */}
      <section className="relative overflow-hidden bg-[#320604]">
        {/* Mobile Devotional Image Header (keeps Swami Samarth Maharaj uncropped above text) */}
        <div className="relative h-52 sm:h-64 md:hidden overflow-hidden">
          <img
            src="/images/hero-swami-temple.jpg"
            alt="Shri Swami Samarth Maharaj at Sangli Math"
            className="w-full h-full object-cover object-[76%_18%] brightness-110 saturate-115"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(42,4,3,0.12) 0%, rgba(50,6,4,0.35) 55%, rgba(50,6,4,1) 100%)",
            }}
          />
        </div>

        <div className="relative md:min-h-[460px] lg:min-h-[500px] flex items-center">
          <img
            src="/images/hero-swami-temple.jpg"
            alt="Shri Swami Samarth Maharaj at Sangli Math"
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-[72%_22%] brightness-110 saturate-115"
          />
          <div
            className="hidden md:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(42,4,3,0.92) 0%, rgba(72,10,6,0.78) 45%, rgba(88,18,8,0.28) 74%, rgba(55,8,4,0.16) 100%)",
            }}
          />
          <div className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-8 pt-2 pb-16 md:py-14 md:pb-20">
            <div className="max-w-2xl md:max-w-[54%] lg:max-w-2xl">
              <p className="font-marathi text-sm sm:text-lg font-semibold text-[#FFD97D]">
                || श्री स्वामी समर्थ ||
              </p>
              <h1 className="font-devotional text-[28px] sm:text-4xl lg:text-[54px] font-bold text-[#FFF8EB] leading-[1.15] mt-1.5 sm:mt-2 drop-shadow-md">
                {settings.orgName}
              </h1>
              <p className="font-devotional text-base sm:text-2xl text-[#FFE199] font-semibold mt-1 sm:mt-1.5">
                Swami Samarth Math, Sangli
              </p>
              <p className="font-marathi text-sm sm:text-lg text-[#FCE4B3] mt-1.5 sm:mt-2">
                || सेवा • भक्ती • संस्कार ||
              </p>
              <HeroLotusDivider />
              <p className="font-marathi text-xs sm:text-base text-[#FFF4DF]/95 leading-relaxed max-w-xl">
                “भिऊ नकोस, मी तुझ्या पाठीशी आहे...” — Experience divine grace, daily Paduka Darshan,
                Vedic Aarti, Annadan Mahaprasad, and selfless Sevabhav in the heart of Sangli.
              </p>
              <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
                <Link
                  href="/darshan-aarti"
                  className="btn-gold px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Darshan & Aarti Timings</span>
                </Link>
                <Link
                  href="/donate"
                  className="btn-maroon px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  <LotusGlyph className="w-4 h-3.5 shrink-0" variant="gold" />
                  <span>Offer Donation</span>
                </Link>
                <Link
                  href="/sevabhav"
                  className="px-5 py-2.5 rounded-full bg-[#FFF4DF]/15 hover:bg-[#FFF4DF]/25 border border-[#FFD77A]/60 text-[#FFF8EB] text-xs sm:text-sm font-medium transition-colors text-center"
                >
                  Become a Volunteer
                </Link>
              </div>
            </div>
          </div>

          <svg
            viewBox="0 0 1440 86"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-11 sm:h-16 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0,44 C260,86 520,10 820,42 C1080,70 1290,26 1440,46 L1440,86 L0,86 Z"
              fill="#F4B400"
              opacity="0.7"
            />
            <path
              d="M0,50 C260,92 520,16 820,48 C1080,76 1290,32 1440,52 L1440,86 L0,86 Z"
              fill="#FFF6E6"
            />
          </svg>
        </div>
      </section>

      {/* 2. Swami Samarth Introduction & About the Math */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-6 space-y-4">
            <OrnamentalSectionTitle
              align="left"
              title="About the Math"
              marathiSubtitle="श्री स्वामी समर्थांचे प्रेरणा स्थळ"
            />
            <p className="text-sm sm:text-base text-[#4A2518] leading-relaxed">
              <strong>{settings.orgName}, Swami Samarth Math, Sangli</strong> is a sacred center of
              devotion, prayer, and selfless community service. Rooted in the timeless Dattatreya
              tradition of Akkalkot Maharaj, the Math welcomes devotees from across Maharashtra for
              peaceful Darshan, Vedic Pooja, and spiritual contemplation.
            </p>
            <p className="text-sm text-[#6E4736] leading-relaxed">
              Through daily Kakad &amp; Shej Aarti, Guru Charitra Parayan, Annadan Mahaprasad, and
              charitable Sevabhav initiatives, the Pratishthan nurtures faith, compassion, and cultural
              values for future generations.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/swami-samarth"
                className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Shri Swami Samarth</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/math-information"
                className="btn-cream px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Math Information</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="devotional-card p-2 overflow-hidden">
              <img
                src="/images/temple-exterior.jpg"
                alt="Swami Samarth Math Sangli Temple"
                className="w-full h-48 sm:h-60 object-cover rounded-xl"
              />
              <p className="text-center text-xs font-semibold text-[#650000] py-2">
                Swami Samarth Math, Sangli
              </p>
            </div>
            <div className="devotional-card p-2 overflow-hidden mt-4">
              <img
                src="/images/swami-paduka.jpg"
                alt="Sacred Paduka Altar"
                className="w-full h-48 sm:h-60 object-cover rounded-xl"
              />
              <p className="text-center text-xs font-semibold text-[#650000] py-2">
                Sacred Paduka Sanctum
              </p>
            </div>
          </div>
        </div>

        {/* Temple Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {highlights.map((h) => (
            <div key={h.title} className="devotional-card devotional-card-hover p-5">
              <div className="w-12 h-12 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center mb-3">
                {h.icon}
              </div>
              <h3 className="font-devotional font-bold text-lg text-[#650000]">{h.title}</h3>
              <p className="text-xs sm:text-sm text-[#6E4736] mt-1.5 leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Darshan Timings & Aarti Schedule */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="devotional-card p-6 sm:p-8">
          <OrnamentalSectionTitle
            title="Darshan Timings & Daily Aarti"
            marathiSubtitle="श्री स्वामी समर्थांच्या दर्शनासाठी निश्चित वेळा"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mt-6">
            {settings.darshanTimings.map((slot, idx) => (
              <div
                key={slot.id}
                className="rounded-xl bg-[#FFFDF7] border border-[#E5C17B] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4 shadow-sm"
              >
                <div className="flex items-start lg:items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FBE8C8] border border-[#DDA845] flex items-center justify-center shrink-0">
                    {idx === 0 ? (
                      <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-[#D97706]" />
                    ) : (
                      <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-[#8B0000]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-devotional font-bold text-base sm:text-lg text-[#650000]">
                      {slot.title}
                    </h3>
                    <p className="font-marathi text-xs text-[#8C4D27]">{slot.marathiTitle}</p>
                    <p className="text-xs text-[#6E4736] mt-0.5">{slot.notes}</p>
                  </div>
                </div>
                <span className="font-bold text-xs sm:text-sm lg:text-base text-[#650000] bg-[#FBEBD0] px-3 sm:px-3.5 py-2 rounded-lg border border-[#E2BA6F] text-center lg:shrink-0 w-full lg:w-auto">
                  {slot.timeRange}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            {settings.aartiSchedule.map((aarti) => (
              <div
                key={aarti.id}
                className="rounded-xl bg-[#FDF2DB] border border-[#E3BE78] p-4 text-center devotional-card-hover"
              >
                <Flame className="w-6 h-6 text-[#D97706] mx-auto mb-1.5" />
                <h4 className="font-devotional font-bold text-base text-[#650000]">{aarti.name}</h4>
                <p className="font-marathi text-xs text-[#7A3B1E]">{aarti.marathiName}</p>
                <p className="font-bold text-sm text-[#8B0000] mt-1.5">{aarti.time}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            <Link
              href="/darshan-aarti"
              className="btn-maroon px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>View Complete Darshan & Pooja Schedule</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Upcoming Events (Database Driven & Toggleable via Settings) */}
      {settings.showRecentEvents && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <OrnamentalSectionTitle
              align="left"
              title="Upcoming Events & Utsav"
              marathiSubtitle="भक्तांच्या सेवेसाठी आयोजित विशेष कार्यक्रम"
            />
            <Link
              href="/events"
              className="btn-maroon px-5 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((ev) => {
              const dt = new Date(ev.eventDate);
              return (
                <article
                  key={ev.id}
                  className="devotional-card devotional-card-hover overflow-hidden flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={ev.imageUrl || "/images/palkhi-utsav.jpg"}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 rounded-xl overflow-hidden shadow-md border border-[#F4B400]/60 text-center w-14">
                      <div className="bg-[#7D0808] text-[#FFF4DF] text-base font-bold py-0.5 leading-tight">
                        {dt.getDate()}
                      </div>
                      <div className="bg-[#FFF9EE] text-[#650000] text-[10px] font-semibold py-0.5 uppercase leading-tight">
                        {dt.toLocaleDateString("en-IN", { month: "short" })} {dt.getFullYear()}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    {ev.marathiTitle && (
                      <p className="font-marathi text-base font-bold text-[#650000]">
                        {ev.marathiTitle}
                      </p>
                    )}
                    <h3 className="font-devotional font-bold text-lg text-[#4A1C12] mt-0.5">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#6E4736] mt-2 line-clamp-2 flex-1">
                      {ev.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[#E6C78A] flex items-center justify-between text-xs text-[#6E4736]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#8B0000]" />
                        {ev.startTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8B0000]" />
                        Sangli Math
                      </span>
                    </div>
                    <Link
                      href={`/events/${ev.slug}`}
                      className="btn-maroon mt-4 py-2 rounded-full text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Know More & Register</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Seva Activities */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <OrnamentalSectionTitle
          title="Our Seva Activities"
          marathiSubtitle="स्वामींच्या सेवेत सहभागी व्हा"
          subtitle="At Shri Akkalkot Pratishthan Swami Samarth Math, Sangli, we believe in spreading devotion, compassion, and selfless service."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {settings.sevaItems.map((seva) => (
            <div key={seva.slug} className="devotional-card devotional-card-hover p-3.5 flex flex-col">
              <img
                src={seva.imageUrl}
                alt={seva.title}
                className="w-full h-40 object-cover rounded-xl mb-3 border border-[#E5C17B]"
              />
              <h3 className="font-devotional font-bold text-lg text-[#650000] text-center">
                {seva.title}
              </h3>
              <p className="text-xs text-[#6E4736] text-center mt-1 flex-1">
                {seva.shortDescription}
              </p>
              <Link
                href={`/seva/${seva.slug}`}
                className="btn-maroon mt-3 py-2 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>Know More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Featured Gallery (Toggleable via Admin Settings) */}
      {settings.showHomepageGallery && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <OrnamentalSectionTitle
              align="left"
              title="Featured Math Gallery"
              marathiSubtitle="श्री स्वामी समर्थांच्या कृपेचे सुंदर क्षण"
            />
            <Link
              href="/gallery"
              className="btn-maroon px-5 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <span>Explore Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <GalleryGridClient items={featuredGallery} compact />
        </section>
      )}

      {/* 7. Donation & Volunteer Registration CTA Cards */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#E5B85B] shadow-lg bg-[#5A0202] min-h-[210px] flex items-center">
            <img
              src="/images/donation-kalash.jpg"
              alt="Temple Donation"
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
            <div className="relative z-10 ml-auto w-full sm:w-[56%] p-6 text-center sm:text-left">
              <h3 className="font-devotional text-2xl font-bold text-[#FFF8EB]">
                Make a Donation
              </h3>
              <p className="text-xs sm:text-sm text-[#FCE4B3] mt-1.5 leading-relaxed">
                Your sacred contribution supports daily Annadan Mahaprasad, Mandir maintenance, and
                devotional activities.
              </p>
              <Link
                href="/donate"
                className="btn-gold mt-4 px-6 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
              >
                <span>Donate Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden devotional-card p-6 flex flex-col sm:flex-row items-center justify-between gap-5 min-h-[210px]">
            <div className="flex items-start gap-4 relative z-10 pr-12">
              <div className="w-14 h-14 rounded-2xl bg-[#F6DFB2] border border-[#DDA845] flex items-center justify-center shrink-0">
                <Users className="w-8 h-8 text-[#8B0000]" />
              </div>
              <div>
                <h3 className="font-devotional text-2xl font-bold text-[#650000]">
                  Become a Volunteer
                </h3>
                <p className="text-xs sm:text-sm text-[#6E4736] mt-1.5 leading-relaxed max-w-sm">
                  Join our Sevabhav family and offer your time, devotion, and skills in Mandir Seva,
                  Annadan, and social welfare drives.
                </p>
                <Link
                  href="/sevabhav"
                  className="btn-gold mt-4 px-6 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
                >
                  <span>Register Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-1 right-3 opacity-90">
              <NamaskarHandsGlyph className="w-24 h-24" />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Devotee Experiences / Testimonials */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <OrnamentalSectionTitle
          title="Devotee Experiences"
          marathiSubtitle="भक्तांचे अनुभव व श्रद्धा"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {testimonials.map((t) => (
            <div key={t.name} className="devotional-card p-6 flex flex-col justify-between">
              <div>
                <BookOpen className="w-5 h-5 text-[#D97706] mb-3" />
                <p className="text-sm text-[#4A2518] italic leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E6C78A] flex items-center justify-between">
                <span className="font-devotional font-bold text-sm text-[#650000]">{t.name}</span>
                <span className="text-xs text-[#7A3B1E]">{t.city}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Contact & Location Snapshot */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-6">
        <div className="devotional-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <OrnamentalSectionTitle
              align="left"
              title="Visit Sangli Math"
              marathiSubtitle="आम्ही सदैव आपल्या सोबत आहोत"
            />
            <div className="space-y-3 text-sm text-[#4A2518]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#8B0000] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#8B0000] shrink-0" />
                <span>
                  {settings.contactPhone}
                  {settings.secondaryPhone ? ` • ${settings.secondaryPhone}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#8B0000] shrink-0" />
                <span>{settings.contactEmail}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#8B0000] shrink-0" />
                <span>Registered Public Religious &amp; Charitable Trust</span>
              </div>
            </div>
            <Link
              href="/contact"
              className="btn-cream px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>View Full Map & FAQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <ContactFormClient compact />
          </div>
        </div>
      </section>

      {/* 10. Newsletter Subscription */}
      <NewsletterWaveBanner />
    </PublicLayoutShell>
  );
}
