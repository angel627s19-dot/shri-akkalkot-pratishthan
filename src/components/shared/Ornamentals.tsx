import React from "react";

export function LotusGlyph({ className = "w-6 h-5", variant = "maroon" }: { className?: string; variant?: "maroon" | "gold" }) {
  const fill = variant === "gold" ? "#F4B400" : "#8B1E1E";
  const accent = variant === "gold" ? "#FFE082" : "#D97706";
  return (
    <svg viewBox="0 0 64 44" fill="none" className={className} aria-hidden="true">
      <path d="M32 4C36 12 38 22 32 34C26 22 28 12 32 4Z" fill={fill} />
      <path d="M18 11C25 16 28 24 29 34C20 29 17 20 18 11Z" fill={fill} opacity="0.9" />
      <path d="M46 11C39 16 36 24 35 34C44 29 47 20 46 11Z" fill={fill} opacity="0.9" />
      <path d="M6 21C15 22 22 27 26 35C16 34 9 29 6 21Z" fill={accent} opacity="0.85" />
      <path d="M58 21C49 22 42 27 38 35C48 34 55 29 58 21Z" fill={accent} opacity="0.85" />
      <path d="M14 38C24 41 40 41 50 38C40 36 24 36 14 38Z" fill={accent} />
    </svg>
  );
}

export function OrnamentalSectionTitle({
  title,
  marathiSubtitle,
  subtitle,
  align = "center",
  size = "default",
}: {
  title: string;
  marathiSubtitle?: string;
  subtitle?: string;
  align?: "center" | "left";
  size?: "default" | "sm";
}) {
  const isSmall = size === "sm";
  return (
    <div className={align === "center" ? "text-center" : "text-left"}>
      <div
        className={`flex items-center ${isSmall ? "gap-2" : "gap-3"} ${
          align === "center" ? "justify-center" : "justify-start"
        }`}
      >
        <span className={`hidden sm:inline-block h-[1px] ${isSmall ? "w-5" : "w-10"} bg-gradient-to-r from-transparent to-[#C9963B]`} />
        <LotusGlyph className={`${isSmall ? "w-5 h-3.5" : "w-7 h-5"} shrink-0`} variant="maroon" />
        <h2
          className={`font-devotional font-bold text-[#650000] tracking-tight ${
            isSmall ? "text-lg sm:text-xl whitespace-nowrap" : "text-2xl sm:text-3xl"
          }`}
        >
          {title}
        </h2>
        <LotusGlyph className={`${isSmall ? "w-5 h-3.5" : "w-7 h-5"} shrink-0`} variant="maroon" />
        <span className={`hidden sm:inline-block h-[1px] ${isSmall ? "w-5" : "w-10"} bg-gradient-to-l from-transparent to-[#C9963B]`} />
      </div>
      {marathiSubtitle && (
        <p className="font-marathi text-sm sm:text-base font-medium text-[#7A3B1E] mt-1">
          || {marathiSubtitle} ||
        </p>
      )}
      {subtitle && <p className="text-sm text-[#6E4736] mt-1.5 max-w-2xl mx-auto">{subtitle}</p>}
    </div>
  );
}

export function HeroLotusDivider() {
  return (
    <div className="flex items-center gap-2.5 my-2.5">
      <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#F4B400]" />
      <LotusGlyph className="w-6 h-4" variant="gold" />
      <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#F4B400]" />
    </div>
  );
}

export function YoutubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

export function NamaskarHandsGlyph({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="handGrad" x1="16" y1="8" x2="48" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A65E1E" />
          <stop offset="60%" stopColor="#6B2B0E" />
          <stop offset="100%" stopColor="#3B0D06" />
        </linearGradient>
        <radialGradient id="handGlow" cx="32" cy="24" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4B400" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F4B400" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="28" r="24" fill="url(#handGlow)" />
      <path
        d="M32 10C29.5 14 27 23 25 32L20 42L27 48L31 38V14L32 10Z"
        fill="url(#handGrad)"
      />
      <path
        d="M32 10C34.5 14 37 23 39 32L44 42L37 48L33 38V14L32 10Z"
        fill="url(#handGrad)"
      />
      <path d="M23 48L29 44L32 47L35 44L41 48L37 56H27L23 48Z" fill="#5A1A0A" />
    </svg>
  );
}

export function GlowingDiyaGlyph({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="diyaHalo" cx="40" cy="30" r="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF59D" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#F4B400" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F4B400" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="flameGrad" x1="40" y1="14" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FFD54F" />
          <stop offset="100%" stopColor="#FF6F00" />
        </linearGradient>
        <linearGradient id="bowlGrad" x1="16" y1="44" x2="64" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="50%" stopColor="#D48806" />
          <stop offset="100%" stopColor="#7C3E00" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="32" r="30" fill="url(#diyaHalo)" />
      <path d="M40 13C45 23 48 31 40 42C32 31 35 23 40 13Z" fill="url(#flameGrad)" />
      <path d="M16 46C22 57 32 61 40 61C48 61 58 57 64 46C55 49 48 50 40 50C32 50 25 49 16 46Z" fill="url(#bowlGrad)" />
      <ellipse cx="40" cy="46" rx="22" ry="4.5" fill="#9E5206" stroke="#FFD54F" strokeWidth="1.2" />
      <path d="M29 61H51L47 66H33L29 61Z" fill="#8E4704" />
    </svg>
  );
}
