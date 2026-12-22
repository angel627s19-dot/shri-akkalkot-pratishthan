import React from "react";

export function AdminSubBanner({
  title,
  subtitle,
  icon,
  marathiQuote = "सेवा हीच खरी भक्ती आहे...",
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  marathiQuote?: string;
}) {
  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#650000] via-[#8F0A0A] to-[#B7560A] border border-[#E5B85B]/75 shadow-md px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-[#FFF4DF] min-h-[96px]">
      {/* Seamless Right-Side Swami Samarth & Temple Glow matching Reference Images 9-15 */}
      <img
        src="/images/hero-swami-temple.jpg"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute right-0 top-0 h-full w-[42%] object-cover object-[center_20%] brightness-110 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(101,0,0,1) 0%, rgba(128,8,8,0.96) 54%, rgba(128,12,8,0.55) 75%, rgba(92,10,4,0.10) 100%)",
        }}
      />

      <div className="flex items-center gap-4 min-w-0 z-10">
        <div className="w-12 h-12 rounded-xl bg-[#4A0000]/75 border border-[#F4B400]/55 flex items-center justify-center text-[#F4B400] shrink-0 shadow-sm">
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="font-devotional text-xl sm:text-2xl font-bold text-[#FFF8EB] truncate">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#FCE4B3] truncate">{subtitle}</p>
        </div>
      </div>

      <div className="hidden md:flex items-center pr-36 lg:pr-44 z-10 shrink-0">
        <div className="text-center">
          <p className="font-marathi text-xs font-semibold text-[#FFD77A]">|| श्री स्वामी समर्थ ||</p>
          <p className="font-marathi text-xs sm:text-sm text-[#FFF4DF] font-medium">
            “{marathiQuote}”
          </p>
        </div>
      </div>
    </div>
  );
}
