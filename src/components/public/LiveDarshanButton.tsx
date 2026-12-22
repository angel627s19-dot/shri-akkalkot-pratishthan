"use client";

import React, { useState } from "react";
import { Play, X, Radio, Flame } from "lucide-react";
import type { AartiScheduleItem } from "@/lib/settings";

export function LiveDarshanButton({ aartiSchedule }: { aartiSchedule: AartiScheduleItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative w-full rounded-2xl overflow-hidden border-2 border-[#DFA94B] shadow-md min-h-[160px] flex flex-col items-center justify-end text-center p-4 bg-[#F7DFB3] group"
      >
        <img
          src="/images/temple-exterior.jpg"
          alt="Live Darshan"
          className="absolute inset-0 w-full h-full object-cover opacity-35 sepia group-hover:scale-105 transition-transform"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, rgba(255,239,204,0.35) 0%, rgba(235,186,104,0.75) 100%)",
          }}
        />
        <div className="relative z-10 w-full rounded-xl bg-gradient-to-b from-[#7D0808] to-[#560000] border border-[#F4B400]/60 px-3 py-2.5 shadow-lg flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-[#FFF4DF] text-[#8B0000] flex items-center justify-center shadow mb-1">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
          <span className="font-devotional font-bold text-xs text-[#FFF8EB]">Live Darshan</span>
          <span className="text-[10px] text-[#FFD77A]">Online Sanctum Feed</span>
        </div>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="devotional-card max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[#F4B400]" />
                <h3 className="font-devotional font-bold text-lg">
                  Online Darshan — Sangli Math
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative rounded-xl overflow-hidden border border-[#E2BA6F]">
                <img
                  src="/images/swami-murti-darshan.jpg"
                  alt="Shri Swami Samarth Sanctum Darshan"
                  className="w-full h-64 object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-[#FFF4DF]">
                  <p className="font-marathi text-sm text-[#FFD77A]">|| श्री स्वामी समर्थ ||</p>
                  <p className="text-xs mt-0.5">
                    Live streaming camera integration is scheduled during upcoming Utsav broadcasts.
                    Offer silent prayer before the sanctum Murti below.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {aartiSchedule.map((a) => (
                  <div key={a.id} className="rounded-lg bg-[#FFFDF8] border border-[#E6C78A] p-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#650000]">
                      <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                      {a.name}
                    </span>
                    <span className="text-[#4A1C12] font-bold">{a.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
