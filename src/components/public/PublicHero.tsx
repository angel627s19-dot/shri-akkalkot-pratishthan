import React from "react";
import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { HeroLotusDivider } from "@/components/shared/Ornamentals";

interface PublicHeroProps {
  title: string;
  marathiSubtitle: string;
  marathiQuote: string;
  breadcrumbLabel: string;
  bannerImage?: string;
  actions?: React.ReactNode;
}

export function PublicHero({
  title,
  marathiSubtitle,
  marathiQuote,
  breadcrumbLabel,
  bannerImage = "/images/hero-swami-temple.jpg",
  actions,
}: PublicHeroProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Mobile Devotional Image Header (keeps Swami Samarth Maharaj visible above text) */}
      <div className="relative h-44 sm:h-52 md:hidden overflow-hidden bg-[#320604]">
        <img
          src={bannerImage}
          alt="Shri Swami Samarth Maharaj, Sangli Math"
          className="w-full h-full object-cover object-[76%_18%] brightness-110 saturate-115"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(42,4,3,0.10) 0%, rgba(50,6,4,0.35) 55%, rgba(50,6,4,1) 100%)",
          }}
        />
      </div>

      <div className="relative md:min-h-[340px] lg:min-h-[390px] flex items-center bg-[#320604]">
        <img
          src={bannerImage}
          alt="Shri Swami Samarth Maharaj, Sangli Math"
          className="hidden md:block absolute inset-0 w-full h-full object-cover object-[72%_25%] brightness-110 saturate-115"
        />
        {/* Warm devotional gradient overlay keeping hanging brass lamps & Swami Samarth radiant */}
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(44,6,3,0.78) 0%, rgba(62,10,5,0.46) 36%, rgba(65,12,6,0.08) 64%, rgba(45,6,3,0.05) 100%)",
          }}
        />

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-8 pt-2 pb-14 md:py-12 md:pb-16">
          <div className="max-w-xl md:max-w-[54%] lg:max-w-xl">
            <p className="font-marathi text-sm sm:text-base font-medium text-[#FFD97D] tracking-wide mb-1">
              || श्री स्वामी समर्थ ||
            </p>
            <h1 className="font-devotional text-[28px] sm:text-4xl lg:text-5xl font-bold text-[#FFF8EB] drop-shadow-md leading-tight">
              {title}
            </h1>
            <p className="font-marathi text-sm sm:text-xl text-[#FCE4B3] font-medium mt-1.5 sm:mt-2">
              || {marathiSubtitle} ||
            </p>
            <HeroLotusDivider />
            <p className="font-marathi text-xs sm:text-base text-[#FFE7B3]/95 italic leading-relaxed max-w-md">
              “{marathiQuote}”
            </p>
            {actions && <div className="mt-4 sm:mt-5 flex flex-wrap gap-2.5 sm:gap-3">{actions}</div>}
          </div>
        </div>

        {/* Flowing Cream & Antique Gold Wave Transition */}
        <svg
          viewBox="0 0 1440 86"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-10 sm:h-14 pointer-events-none"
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

      {/* Breadcrumb Bar */}
      <div className="bg-[#FFF6E6] border-b border-[#EAD09B]/60">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#6E4736]">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[#8B0000] font-medium">
            <Home className="w-3.5 h-3.5 text-[#8B0000]" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#B88940]" />
          <span className="text-[#650000] font-semibold">{breadcrumbLabel}</span>
        </div>
      </div>
    </section>
  );
}
