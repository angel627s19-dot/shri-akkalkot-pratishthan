"use client";

import React, { useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { GlowingDiyaGlyph } from "@/components/shared/Ornamentals";
import { useToast } from "@/components/shared/ToastProvider";

export function NewsletterWaveBanner({
  quoteText = "भक्ती, सेवा आणि सद्भावनेच्या या मार्गावर आपण सदैव सोबत रहा...",
  subtitle = "Get the latest updates on events, festivals and temple activities.",
}: {
  quoteText?: string;
  subtitle?: string;
}) {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        showToast(data.error || "Unable to subscribe", "error");
      } else {
        showToast(data.message || "Subscribed successfully!", "success");
        setEmail("");
      }
    } catch {
      showToast("Network error while subscribing", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 my-8">
      <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-[#4A0000] via-[#7E0606] to-[#5B0000] border-2 border-[#E2AC44]/80 shadow-xl px-6 sm:px-10 py-6">
        <svg
          viewBox="0 0 1200 70"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M0,16 C280,55 620,2 960,38 C1090,50 1160,30 1200,20 L1200,0 L0,0 Z" fill="#F4B400" />
          <path d="M0,58 C340,26 700,72 1040,34 C1120,25 1170,38 1200,46 L1200,70 L0,70 Z" fill="#F4B400" />
        </svg>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#3A0000]/90 to-[#5C0800]/90 border border-[#F4B400]/55 flex items-center justify-center shrink-0 shadow-inner">
              <GlowingDiyaGlyph className="w-14 h-14" />
            </div>
            <div>
              <p className="font-marathi text-base sm:text-lg font-semibold text-[#FFD56B]">
                || श्री स्वामी समर्थ ||
              </p>
              <p className="font-marathi text-xs sm:text-sm text-[#FFF4DF]/95 mt-0.5 leading-relaxed">
                {quoteText}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-[#FFF4DF] mb-2">
              <Mail className="w-4 h-4 text-[#F4B400]" />
              <span className="font-devotional font-bold text-base">Stay Connected</span>
            </div>
            <p className="text-xs text-[#FCE4B3] mb-2.5">{subtitle}</p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-lg bg-[#FFFDF8] text-[#3B1A12] placeholder:text-[#9C7A5B] px-3.5 py-2.5 text-sm border border-[#DFB668] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-gold px-6 py-2.5 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Subscribe</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
