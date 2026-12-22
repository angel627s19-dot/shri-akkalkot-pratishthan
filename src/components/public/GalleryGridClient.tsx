"use client";

import React, { useState } from "react";
import { Search, X, ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";

export interface GalleryItemView {
  id: string;
  title: string;
  description: string | null;
  mediaType: string;
  category: string;
  fileUrl: string;
  thumbnailUrl?: string | null;
}

export function GalleryGridClient({
  items,
  compact = false,
}: {
  items: GalleryItemView[];
  compact?: boolean;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openItem = (index: number) => setLightboxIdx(index);
  const close = () => setLightboxIdx(null);
  const prev = () =>
    setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
  const next = () => setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));

  const current = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <>
      <div
        className={`grid gap-4 ${
          compact
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        }`}
      >
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openItem(idx)}
            className="devotional-card devotional-card-hover p-2 text-left group relative overflow-hidden"
          >
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#FBE8C8]">
              <img
                src={item.mediaType === "VIDEO" ? item.thumbnailUrl || "/images/aarti-lamp.jpg" : item.fileUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center">
                {item.mediaType === "VIDEO" ? (
                  <PlayCircle className="w-4 h-4 text-[#F4B400]" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
              </span>
            </div>
            <p className="text-center font-semibold text-xs sm:text-sm text-[#4A1C12] py-2 truncate px-1">
              {item.title}
            </p>
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {current && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={close}
        >
          <div
            className="relative max-w-4xl w-full bg-[#240604] border-2 border-[#E2BA6F] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-[#8B0000]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-black flex items-center justify-center max-h-[75vh]">
              {current.mediaType === "VIDEO" ? (
                <iframe
                  src={current.fileUrl}
                  title={current.title}
                  className="w-full aspect-video"
                  allowFullScreen
                />
              ) : (
                <img
                  src={current.fileUrl}
                  alt={current.title}
                  className="max-h-[72vh] w-auto object-contain mx-auto"
                />
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous media"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-[#8B0000]"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next media"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-[#8B0000]"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#5B0000] to-[#3B0000] text-[#FFF4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-devotional font-bold text-lg text-[#FFD77A]">{current.title}</h3>
                {current.description && (
                  <p className="text-xs sm:text-sm text-[#FCE4B3] mt-0.5">{current.description}</p>
                )}
              </div>
              <span className="text-xs text-[#F4B400] shrink-0">
                {(lightboxIdx ?? 0) + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
