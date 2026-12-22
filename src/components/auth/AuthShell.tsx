import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LotusGlyph } from "@/components/shared/Ornamentals";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FDF2DC]">
      {/* Left Split Artwork Column: Temple & Swami Samarth */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#3B0404] flex-col justify-between p-10 text-[#FFF4DF]">
        <img
          src="/images/temple-exterior.jpg"
          alt="Swami Samarth Math Sangli"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(75,5,5,0.62) 0%, rgba(45,4,3,0.32) 45%, rgba(58,5,4,0.88) 100%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFE082] hover:text-white bg-[#4A0000]/75 px-3.5 py-2 rounded-full border border-[#F4B400]/40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Website</span>
          </Link>
          <span className="font-marathi text-base font-semibold text-[#FFD77A]">
            || श्री स्वामी समर्थ ||
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-md space-y-4">
          <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#F4B400] shadow-xl">
            <img
              src="/images/swami-murti-darshan.jpg"
              alt="Shri Swami Samarth Maharaj"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="font-devotional text-4xl font-bold text-[#FFF8EB] leading-tight">
            Shri Akkalkot Pratishthan
          </h1>
          <p className="text-lg text-[#FFD77A] font-medium">Swami Samarth Math, Sangli</p>
          <p className="font-marathi text-base text-[#FCE4B3] leading-relaxed">
            “भिऊ नकोस, मी तुझ्या पाठीशी आहे...” — Sacred digital sanctuary for devotees,
            Sevadharis, and Math administration.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#FCE4B3]/85 border-t border-[#F4B400]/30 pt-4">
          <span>© {new Date().getFullYear()} Shri Akkalkot Pratishthan, Sangli</span>
          <LotusGlyph className="w-5 h-3.5" variant="gold" />
        </div>
      </div>

      {/* Right Split Form Panel matching Image 11 */}
      <div className="lg:col-span-6 relative flex flex-col justify-between min-h-screen overflow-hidden">
        <img
          src="/images/devotee-sunrise.jpg"
          alt="Sunrise Prayer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,244,223,0.90) 0%, rgba(253,234,198,0.58) 55%, rgba(112,18,6,0.65) 88%, rgba(84,4,4,0.95) 100%)",
          }}
        />

        <div className="relative z-10 pt-5 px-6 flex items-center justify-between lg:justify-center">
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#650000]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="font-marathi text-sm sm:text-base font-bold text-[#650000]">
            || श्री स्वामी समर्थ ||
          </span>
          <span className="lg:hidden w-10" />
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md relative pt-9">
            {/* Protruding Golden Temple Arch Emblem */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-20 h-20 rounded-full bg-gradient-to-b from-[#7D0808] to-[#4A0000] border-[3px] border-[#F4B400] shadow-lg p-2.5 flex items-center justify-center">
              <img
                src="/images/temple-emblem.svg"
                alt="Shri Akkalkot Pratishthan"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FBEBD0] border-2 border-[#DFB668] shadow-2xl px-6 sm:px-8 pt-14 pb-7">
              <div className="text-center">
                <h2 className="font-devotional text-2xl font-bold text-[#650000]">
                  Shri Akkalkot Pratishthan
                </h2>
                <p className="text-xs font-medium text-[#7A3B1E] mt-0.5">
                  Swami Samarth Math, Sangli
                </p>

                <div className="flex items-center gap-3 my-4">
                  <span className="h-[1px] flex-1 bg-[#DFB668]" />
                  <span className="font-devotional font-bold text-base text-[#650000]">{title}</span>
                  <span className="h-[1px] flex-1 bg-[#DFB668]" />
                </div>
                {subtitle && <p className="text-xs text-[#6E4736] -mt-2 mb-4">{subtitle}</p>}
              </div>

              {children}

              <div className="flex items-center justify-center gap-2 mt-5 pt-3 border-t border-[#E6C78A]/70">
                <span className="h-[1px] w-8 bg-[#C9963B]" />
                <span className="font-marathi text-xs font-semibold text-[#8B0000]">
                  || श्री स्वामी समर्थ ||
                </span>
                <span className="h-[1px] w-8 bg-[#C9963B]" />
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 py-3 px-6 text-center text-[11px] text-[#FFF4DF]">
          © {new Date().getFullYear()} Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli
        </div>
      </div>
    </div>
  );
}
