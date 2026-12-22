"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Images,
  Building2,
  Calendar,
  Flame,
  HeartHandshake,
  Users,
  Star,
  Search,
  ChevronLeft,
  ChevronRight,
  Video,
  FolderOpen,
} from "lucide-react";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle } from "@/components/shared/Ornamentals";
import { GalleryGridClient, type GalleryItemView } from "@/components/public/GalleryGridClient";

interface AlbumItem {
  id: string;
  title: string;
  category: string;
  coverImageUrl: string | null;
  _count: { media: number };
}

const CATEGORIES = [
  { key: "ALL", label: "All" },
  { key: "MANDIR_DARSHAN", label: "Mandir Darshan" },
  { key: "UTSAV_EVENTS", label: "Utsav & Events" },
  { key: "AARTI_POOJA", label: "Aarti & Pooja" },
  { key: "SEVABHAV", label: "Sevabhav" },
  { key: "MATH_ACTIVITIES", label: "Math Activities" },
  { key: "SPECIAL_MOMENTS", label: "Special Moments" },
];

export function GalleryPageClient({
  initialItems,
  initialTotalPages,
  initialAlbums,
  initialCategory = "ALL",
}: {
  initialItems: GalleryItemView[];
  initialTotalPages: number;
  initialAlbums: AlbumItem[];
  initialCategory?: string;
}) {
  const [items, setItems] = useState<GalleryItemView[]>(initialItems);
  const [albums] = useState<AlbumItem[]>(initialAlbums);
  const [category, setCategory] = useState(initialCategory);
  const [mediaType, setMediaType] = useState<"ALL" | "IMAGE" | "VIDEO" | "ALBUMS">("ALL");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  const loadGallery = useCallback(
    async (nextCategory: string, nextType: string, nextQ: string, nextPage: number) => {
      if (nextType === "ALBUMS") return;
      setLoading(true);
      try {
        const params = new URLSearchParams({
          category: nextCategory,
          mediaType: nextType,
          q: nextQ,
          page: String(nextPage),
          pageSize: "8",
        });
        const res = await fetch(`/api/public/gallery?${params.toString()}`);
        if (res.ok) {
          const data = (await res.json()) as {
            items: GalleryItemView[];
            totalPages: number;
          };
          setItems(data.items);
          setTotalPages(data.totalPages);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadGallery(category, mediaType, q, page);
  }, [category, mediaType, q, page, loadGallery]);

  const sidebarItems = [
    {
      id: "ALL",
      label: "All Photos",
      href: "#gallery-grid",
      active: category === "ALL" && mediaType !== "ALBUMS",
      icon: <Images className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("ALL");
        setPage(1);
      },
    },
    {
      id: "MANDIR_DARSHAN",
      label: "Mandir Darshan",
      href: "#gallery-grid",
      active: category === "MANDIR_DARSHAN",
      icon: <Building2 className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("MANDIR_DARSHAN");
        setPage(1);
      },
    },
    {
      id: "UTSAV_EVENTS",
      label: "Utsav & Events",
      href: "#gallery-grid",
      active: category === "UTSAV_EVENTS",
      icon: <Calendar className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("UTSAV_EVENTS");
        setPage(1);
      },
    },
    {
      id: "AARTI_POOJA",
      label: "Aarti & Pooja",
      href: "#gallery-grid",
      active: category === "AARTI_POOJA",
      icon: <Flame className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("AARTI_POOJA");
        setPage(1);
      },
    },
    {
      id: "SEVABHAV",
      label: "Sevabhav",
      href: "#gallery-grid",
      active: category === "SEVABHAV",
      icon: <HeartHandshake className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("SEVABHAV");
        setPage(1);
      },
    },
    {
      id: "MATH_ACTIVITIES",
      label: "Math Activities",
      href: "#gallery-grid",
      active: category === "MATH_ACTIVITIES",
      icon: <Users className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("MATH_ACTIVITIES");
        setPage(1);
      },
    },
    {
      id: "SPECIAL_MOMENTS",
      label: "Special Moments",
      href: "#gallery-grid",
      active: category === "SPECIAL_MOMENTS",
      icon: <Star className="w-4 h-4" />,
      onClick: () => {
        setMediaType("ALL");
        setCategory("SPECIAL_MOMENTS");
        setPage(1);
      },
    },
  ];

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left Sidebar matching Image 2 */}
        <div className="lg:col-span-3">
          <PublicSidebar
            title="Gallery Menu"
            headerStyle="maroon"
            items={sidebarItems}
            quoteMarathi="स्वामींचे दर्शन, हीच खरी संपत्ती..."
          />
        </div>

        {/* Main Gallery Area matching Image 2 */}
        <div id="gallery-grid" className="lg:col-span-9 space-y-5">
          <OrnamentalSectionTitle
            title="Our Gallery"
            marathiSubtitle="श्री स्वामी समर्थांच्या कृपेचे सुंदर क्षण"
          />

          {/* Category Pills matching Image 2 */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((c) => {
              const active = category === c.key && mediaType !== "ALBUMS";
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => {
                    setMediaType("ALL");
                    setCategory(c.key);
                    setPage(1);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all border ${
                    active
                      ? "bg-[#650000] text-[#FFF4DF] border-[#650000] shadow-sm"
                      : "bg-[#FFF9EE] text-[#4A1C12] border-[#E2BA6F] hover:bg-[#FBE8C8]"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          {/* Search & Media Type Bar (Photos / Videos / Albums) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search gallery photos..."
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: "All Media", icon: <Images className="w-3.5 h-3.5" /> },
                  { id: "IMAGE", label: "Photos", icon: <Images className="w-3.5 h-3.5" /> },
                  { id: "VIDEO", label: "Videos", icon: <Video className="w-3.5 h-3.5" /> },
                  { id: "ALBUMS", label: "Albums", icon: <FolderOpen className="w-3.5 h-3.5" /> },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaType(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
                    mediaType === tab.id
                      ? "bg-[#8B0000] text-white border-[#8B0000]"
                      : "bg-[#FFF8EB] text-[#650000] border-[#E2BA6F]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Albums View or Media Grid */}
          {mediaType === "ALBUMS" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {albums.map((alb) => (
                <button
                  key={alb.id}
                  type="button"
                  onClick={() => {
                    setMediaType("ALL");
                    setCategory(alb.category);
                    setPage(1);
                  }}
                  className="devotional-card devotional-card-hover p-3 text-left"
                >
                  <img
                    src={alb.coverImageUrl || "/images/temple-exterior.jpg"}
                    alt={alb.title}
                    className="w-full h-44 object-cover rounded-xl mb-2.5"
                  />
                  <h3 className="font-devotional font-bold text-base text-[#650000]">
                    {alb.title}
                  </h3>
                  <p className="text-xs text-[#6E4736] mt-0.5">{alb._count.media} media item(s)</p>
                </button>
              ))}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="devotional-card h-48 animate-pulse bg-[#F5E0BA]/60" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="devotional-card p-10 text-center text-sm text-[#6E4736]">
              No gallery items found matching your filter.
            </div>
          ) : (
            <GalleryGridClient items={items} />
          )}

          {/* Pagination matching Image 2 */}
          {mediaType !== "ALBUMS" && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-8 h-8 rounded-full border border-[#E2BA6F] bg-[#FFF8EB] text-[#650000] flex items-center justify-center disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-full text-xs font-bold border transition-colors ${
                    page === p
                      ? "bg-[#650000] text-[#FFF4DF] border-[#650000]"
                      : "bg-[#FFF8EB] text-[#650000] border-[#E2BA6F] hover:bg-[#FBE8C8]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="w-8 h-8 rounded-full border border-[#E2BA6F] bg-[#FFF8EB] text-[#650000] flex items-center justify-center disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
