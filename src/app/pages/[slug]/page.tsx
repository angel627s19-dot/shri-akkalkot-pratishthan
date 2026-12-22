import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";

export const dynamic = "force-dynamic";

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await prisma.page.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!page || page.deletedAt || page.status !== "PUBLISHED") {
    notFound();
  }

  return (
    <PublicLayoutShell>
      <PublicHero
        title={page.title}
        marathiSubtitle={page.category?.name || "श्री अक्कलकोट प्रतिष्ठान"}
        marathiQuote="भिऊ नकोस, मी तुझ्या पाठीशी आहे..."
        breadcrumbLabel={page.title}
        bannerImage={page.bannerImage || "/images/hero-swami-temple.jpg"}
      />

      <section className="max-w-[1040px] mx-auto px-4 sm:px-8 py-8">
        <article className="devotional-card p-6 sm:p-10 space-y-6">
          {page.featuredImage && (
            <img
              src={page.featuredImage}
              alt={page.title}
              className="w-full max-h-[380px] object-cover rounded-2xl border border-[#E2BA6F]"
            />
          )}
          <div
            className="prose prose-sm sm:prose-base max-w-none text-[#3B1A12] prose-headings:font-devotional prose-headings:text-[#650000] prose-strong:text-[#650000] leading-relaxed space-y-3"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </article>
      </section>

      <NewsletterWaveBanner />
    </PublicLayoutShell>
  );
}
