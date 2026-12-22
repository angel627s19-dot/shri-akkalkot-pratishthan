"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What are the daily Darshan and Aarti timings at Sangli Math?",
    a: "Morning Darshan runs from 05:30 AM to 12:00 PM (with Kakad Aarti at 05:30 AM and Madhyan Aarti at 12:00 PM), and Evening Darshan runs from 04:00 PM to 09:00 PM (Dhoop Aarti at 07:00 PM, Shej Aarti at 09:00 PM).",
  },
  {
    q: "How can devotees participate in Annadan Seva or Pooja Seva?",
    a: "You can visit our Seva or Donations pages online to register as a Sevadhari or sponsor daily Mahaprasad & Paduka Abhishek.",
  },
  {
    q: "Are online donations verified with official receipts?",
    a: "Yes. Every online contribution through Razorpay is verified server-side with HMAC signature verification and generates an official downloadable PDF receipt.",
  },
  {
    q: "Is prior registration needed for Thursday Darshan?",
    a: "No prior booking is needed for regular Darshan. Only special Utsav events or Sankalp Abhishek slots benefit from advance registration.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div id="faq" className="devotional-card p-6 space-y-3">
      <h3 className="font-devotional font-bold text-xl text-[#650000]">
        Frequently Asked Questions
      </h3>
      <div className="space-y-2">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="rounded-xl border border-[#E2BA6F] bg-[#FFFDF8] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                aria-expanded={open}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-sm font-semibold text-[#650000]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div className="px-4 pb-3 text-xs sm:text-sm text-[#4A2518] border-t border-[#F0D7A6] pt-2 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
