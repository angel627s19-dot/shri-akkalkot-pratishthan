import React from "react";
import { BookOpen, Sparkles, Heart, Compass, Quote, Image as ImageIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";
import { OrnamentalSectionTitle } from "@/components/shared/Ornamentals";
import { GalleryGridClient } from "@/components/public/GalleryGridClient";

export const dynamic = "force-dynamic";

export default async function SwamiSamarthPage() {
  const photos = await prisma.galleryMedia.findMany({
    where: { deletedAt: null },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 4,
  });

  const sidebarItems = [
    { id: "about", label: "About Shri Swami Samarth", href: "#about", active: true, icon: <BookOpen className="w-4 h-4" /> },
    { id: "life", label: "Life & History", href: "#life", icon: <Compass className="w-4 h-4" /> },
    { id: "teachings", label: "Teachings", href: "#teachings", icon: <Sparkles className="w-4 h-4" /> },
    { id: "significance", label: "Spiritual Significance", href: "#significance", icon: <Heart className="w-4 h-4" /> },
    { id: "miracles", label: "Miracles & Experiences", href: "#miracles", icon: <Sparkles className="w-4 h-4" /> },
    { id: "quotes", label: "Sacred Quotes", href: "#quotes", icon: <Quote className="w-4 h-4" /> },
    { id: "gallery", label: "Photo Gallery", href: "#gallery", icon: <ImageIcon className="w-4 h-4" /> },
  ];

  const teachings = [
    {
      title: "Unwavering Faith (Shraddha)",
      desc: "Surrender anxiety at the feet of the Guru; sincere faith transforms hardship into spiritual strength.",
    },
    {
      title: "Selfless Service (Seva)",
      desc: "Serving hungry, distressed, and elderly souls with humility is the highest worship of God.",
    },
    {
      title: "Truth & Dharma",
      desc: "Live honestly, earn righteously, and never let pride or greed cloud your devotion.",
    },
    {
      title: "Naam Smarana",
      desc: "Chanting ‘Shri Swami Samarth’ with a pure heart steadies the mind through every storm.",
    },
  ];

  const quotes = [
    { mr: "भिऊ नकोस, मी तुझ्या पाठीशी आहे.", en: "Fear not, I am always standing behind you." },
    { mr: "अशक्य ही शक्य करतील स्वामी.", en: "Swami makes even the impossible possible." },
    { mr: "निःशंक होई रे मना, निर्भय होई रे.", en: "O mind, cast away doubt and become fearless." },
    { mr: "जसे कर्म तसे फळ.", en: "Righteous actions naturally bring blessed grace." },
  ];

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Shri Swami Samarth"
        marathiSubtitle="श्री स्वामी समर्थ महाराज"
        marathiQuote="भिऊ नकोस, मी तुझ्या पाठीशी आहे..."
        breadcrumbLabel="Shri Swami Samarth"
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-3">
            <PublicSidebar
              title="Swami Samarth"
              items={sidebarItems}
              quoteMarathi="अशक्य ही शक्य करतील स्वामी..."
            />
          </div>

          <div className="lg:col-span-9 space-y-8">
            {/* About */}
            <div id="about" className="devotional-card p-6 sm:p-7">
              <OrnamentalSectionTitle
                align="left"
                title="About Shri Swami Samarth"
                marathiSubtitle="अवधूत चिंतन श्री गुरुदेव दत्त"
              />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mt-5">
                <div className="md:col-span-7 space-y-3 text-sm sm:text-base text-[#4A2518] leading-relaxed">
                  <p>
                    <strong>Shri Swami Samarth Maharaj</strong> (revered also as Akkalkot Swami
                    Samarth) is widely worshipped as the fourth major incarnation of Lord Dattatreya
                    and the spiritual successor in the lineage of Shri Narasimha Saraswati.
                  </p>
                  <p>
                    Arriving in Akkalkot, Maharashtra in the 19th century, Swami Maharaj guided
                    countless seekers, rulers, scholars, and ordinary villagers alike — teaching
                    compassion beyond caste, wealth, or status.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <div className="rounded-xl overflow-hidden border-2 border-[#DFA94B] shadow-md">
                    <img
                      src="/images/swami-murti-darshan.jpg"
                      alt="Shri Swami Samarth Maharaj Sanctum"
                      className="w-full h-56 object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Life & History */}
            <div id="life" className="devotional-card p-6 sm:p-7">
              <OrnamentalSectionTitle
                align="left"
                title="Life & Sacred Lineage"
                marathiSubtitle="दिव्य अवतार व लीला"
              />
              <div className="mt-4 space-y-3 text-sm text-[#4A2518] leading-relaxed">
                <p>
                  According to the sacred chronicles (<em>Shri Swami Charitra Saramrut</em>),
                  Swami Maharaj emerged from deep tapasya in the Kardali forest near Srisailam,
                  travelled across sacred rivers and regions including Kashi, Haridwar, and
                  Girnar, before making Akkalkot his principal spiritual abode in 1856.
                </p>
                <p>
                  Until Maha Samadhi in 1878, Akkalkot became a beacon of living grace where
                  Swami Maharaj corrected arrogance, healed broken families, initiated disciples
                  such as Shri Gajanan Maharaj’s contemporaries, Shri Shankar Maharaj, and Shri
                  Balappa Maharaj, and instilled fearless devotion across Maharashtra.
                </p>
              </div>
            </div>

            {/* Teachings & Spiritual Significance */}
            <div id="teachings" className="space-y-4">
              <OrnamentalSectionTitle
                align="left"
                title="Core Teachings & Significance"
                marathiSubtitle="स्वामींचा उपदेश व आध्यात्मिक महत्त्व"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {teachings.map((t) => (
                  <div key={t.title} className="devotional-card p-5">
                    <h3 className="font-devotional font-bold text-lg text-[#650000]">{t.title}</h3>
                    <p className="text-sm text-[#6E4736] mt-1.5 leading-relaxed">{t.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Miracles & Devotee Experiences */}
            <div id="miracles" className="devotional-card p-6 sm:p-7">
              <OrnamentalSectionTitle
                align="left"
                title="Divine Leelas & Experiences"
                marathiSubtitle="भक्तांवर अखंड कृपा"
              />
              <p className="text-sm text-[#4A2518] mt-3 leading-relaxed">
                Across generations, devotees reading <em>Guru Charitra</em> and chanting{" "}
                <em>Shri Swami Samarth</em> have experienced timely protection during illness,
                clarity in moments of despair, and profound inner peace. Swami Maharaj frequently
                demonstrated that true miracles lie not in spectacle, but in awakening humility,
                integrity, and love within the devotee’s heart.
              </p>
            </div>

            {/* Sacred Quotes */}
            <div id="quotes" className="space-y-4">
              <OrnamentalSectionTitle
                align="left"
                title="Sacred Vachans & Quotes"
                marathiSubtitle="अमृत वचने"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {quotes.map((q) => (
                  <div
                    key={q.mr}
                    className="rounded-xl bg-gradient-to-br from-[#7D0808] to-[#520000] p-5 border border-[#F4B400]/60 text-[#FFF4DF] shadow-md"
                  >
                    <p className="font-marathi text-base sm:text-lg font-semibold text-[#FFD77A]">
                      “{q.mr}”
                    </p>
                    <p className="text-xs sm:text-sm text-[#FCE4B3] mt-1.5">{q.en}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Photo Gallery */}
            <div id="gallery" className="space-y-4">
              <OrnamentalSectionTitle
                align="left"
                title="Sacred Photo Gallery"
                marathiSubtitle="दिव्य दर्शन छायाचित्रे"
              />
              <GalleryGridClient items={photos} compact />
            </div>
          </div>
        </div>
      </section>

      <NewsletterWaveBanner />
    </PublicLayoutShell>
  );
}
