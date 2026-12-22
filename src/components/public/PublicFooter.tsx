import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LotusGlyph, YoutubeIcon, InstagramIcon, FacebookIcon } from "@/components/shared/Ornamentals";

interface FooterLink {
  id: string;
  label: string;
  href: string;
}

interface PublicFooterProps {
  orgName: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl?: string;
  quickLinks: FooterLink[];
  usefulLinks: FooterLink[];
}

export function PublicFooter({
  orgName,
  address,
  contactEmail,
  contactPhone,
  logoUrl = "/images/temple-emblem.svg",
  quickLinks,
  usefulLinks,
}: PublicFooterProps) {
  return (
    <footer className="relative mt-10 text-[#FFF4DF]">
      {/* Sweeping Gold & Maroon Wave Transition */}
      <div className="relative h-10 sm:h-14 overflow-hidden -mb-1">
        <svg
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M0,30 C320,-10 680,68 1040,26 C1240,4 1360,16 1440,28 L1440,70 L0,70 Z"
            fill="#F4B400"
          />
          <path
            d="M0,36 C320,-4 680,74 1040,32 C1240,10 1360,22 1440,34 L1440,70 L0,70 Z"
            fill="#650000"
          />
        </svg>
      </div>

      <div className="bg-gradient-to-b from-[#650000] via-[#530000] to-[#3B0000] pt-8 pb-6">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-[#F4B400]/30">
            {/* Org Column */}
            <div className="lg:col-span-4 flex items-start gap-3.5">
              <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#4A0000] border border-[#F4B400]/45 p-2 flex items-center justify-center">
                <img src={logoUrl} alt={orgName} className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="font-devotional font-bold text-lg text-[#FFF8EB] leading-snug">
                  {orgName}
                </h3>
                <p className="text-sm text-[#FCE4B3] font-medium">Swami Samarth Math, Sangli</p>
                <p className="font-marathi text-xs text-[#F4B400] mt-1.5">
                  — || श्री स्वामी समर्थ || —
                </p>
                <p className="text-xs text-[#FFF4DF]/80 mt-2 leading-relaxed">
                  {address}
                  <br />
                  {contactPhone} • {contactEmail}
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="font-devotional font-bold text-base text-[#FFD77A] mb-3">
                Quick Links
              </h4>
              <ul className="space-y-2 text-sm">
                {quickLinks.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      className="text-[#FFF4DF]/90 hover:text-[#F4B400] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Useful Links */}
            <div className="lg:col-span-3">
              <h4 className="font-devotional font-bold text-base text-[#FFD77A] mb-3">
                Useful Links
              </h4>
              <ul className="space-y-2 text-sm">
                {usefulLinks.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      className="text-[#FFF4DF]/90 hover:text-[#F4B400] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Follow Us & Donate CTA */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-4">
              <div>
                <h4 className="font-devotional font-bold text-base text-[#FFD77A] mb-3">
                  Follow Us
                </h4>
                <div className="flex items-center gap-3">
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 rounded-full bg-[#FFF4DF] text-[#650000] flex items-center justify-center hover:bg-[#F4B400] transition-colors"
                  >
                    <YoutubeIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-full bg-[#FFF4DF] text-[#650000] flex items-center justify-center hover:bg-[#F4B400] transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-full bg-[#FFF4DF] text-[#650000] flex items-center justify-center hover:bg-[#F4B400] transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div>
                <Link
                  href="/donate"
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#4A0000]/90 hover:bg-[#7A0909] border border-[#F4B400] text-[#FFF8EB] text-sm font-semibold shadow-md transition-all"
                >
                  <LotusGlyph className="w-4 h-3.5" variant="gold" />
                  <span>Donate Now</span>
                  <ArrowRight className="w-4 h-4 text-[#F4B400]" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FCE4B3]/90">
            <p>© {new Date().getFullYear()} {orgName}, Swami Samarth Math, Sangli. All Rights Reserved.</p>
            <div className="flex items-center gap-2">
              <LotusGlyph className="w-6 h-4" variant="gold" />
              <span className="font-marathi text-[#FFD77A]">|| श्री स्वामी समर्थ ||</span>
              <LotusGlyph className="w-6 h-4" variant="gold" />
            </div>
            <p>Designed with devotion ❤️ for Sangli Math</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
