"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  Star,
  Sparkles,
  History,
  Image as ImageIcon,
  Clock,
  MapPin,
  ArrowRight,
  Search,
  Bell,
} from "lucide-react";
import { PublicSidebar } from "@/components/public/PublicSidebar";
import { OrnamentalSectionTitle } from "@/components/shared/Ornamentals";
import { useToast } from "@/components/shared/ToastProvider";

export interface PublicEventItem {
  id: string;
  title: string;
  marathiTitle: string | null;
  slug: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string | null;
  location: string;
  imageUrl: string | null;
  registrationEnabled: boolean;
  _count?: { registrations: number };
}

export function EventsPageClient({
  events,
  galleryPhotos,
  initialFilter = "upcoming",
}: {
  events: PublicEventItem[];
  galleryPhotos: Array<{ id: string; title: string; fileUrl: string }>;
  initialFilter?: string;
}) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState("");
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const now = useMemo(() => new Date(), []);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const dt = new Date(ev.eventDate);
      if (filter === "upcoming" && dt < now) return false;
      if (filter === "past" && dt >= now) return false;
      if (
        filter !== "all" &&
        filter !== "upcoming" &&
        filter !== "past" &&
        ev.category !== filter
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          ev.title.toLowerCase().includes(q) ||
          (ev.marathiTitle || "").toLowerCase().includes(q) ||
          ev.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, filter, query, now]);

  const pastEvents = useMemo(
    () => events.filter((ev) => new Date(ev.eventDate) < now).slice(0, 4),
    [events, now]
  );

  const sidebarItems = [
    {
      id: "upcoming",
      label: "Upcoming Events",
      href: "#events-list",
      active: filter === "upcoming",
      icon: <Calendar className="w-4 h-4" />,
      onClick: () => setFilter("upcoming"),
    },
    {
      id: "ANNUAL_FESTIVAL",
      label: "Annual Festivals",
      href: "#events-list",
      active: filter === "ANNUAL_FESTIVAL",
      icon: <Star className="w-4 h-4" />,
      onClick: () => setFilter("ANNUAL_FESTIVAL"),
    },
    {
      id: "SPECIAL_POOJA",
      label: "Special Poojas",
      href: "#events-list",
      active: filter === "SPECIAL_POOJA",
      icon: <Sparkles className="w-4 h-4" />,
      onClick: () => setFilter("SPECIAL_POOJA"),
    },
    {
      id: "past",
      label: "Past Events",
      href: "#events-list",
      active: filter === "past",
      icon: <History className="w-4 h-4" />,
      onClick: () => setFilter("past"),
    },
    {
      id: "all",
      label: "All Events",
      href: "#events-list",
      active: filter === "all",
      icon: <Bell className="w-4 h-4" />,
      onClick: () => setFilter("all"),
    },
    {
      id: "gallery",
      label: "Event Gallery",
      href: "/gallery?category=UTSAV_EVENTS",
      icon: <ImageIcon className="w-4 h-4" />,
    },
  ];

  const handleStayUpdated = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) showToast(data.error || "Unable to subscribe", "error");
      else {
        showToast(data.message || "Subscribed!", "success");
        setNewsletterEmail("");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar matching Image 5 */}
        <div className="lg:col-span-3">
          <PublicSidebar
            title="Events Menu"
            headerStyle="maroon"
            items={sidebarItems}
            quoteMarathi="भक्तीमध्येच सर्व सुख आहे..."
          />
        </div>

        {/* Center Main Content */}
        <div id="events-list" className="lg:col-span-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <OrnamentalSectionTitle
              align="left"
              title={
                filter === "past"
                  ? "Past Events"
                  : filter === "ANNUAL_FESTIVAL"
                    ? "Annual Festivals"
                    : filter === "SPECIAL_POOJA"
                      ? "Special Poojas"
                      : "Upcoming Events"
              }
              subtitle="Be a part of our spiritual and cultural events"
            />
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search utsav, pooja, or festival..."
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-4 py-2.5 text-sm text-[#3B1A12] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
            />
          </div>

          {filteredEvents.length === 0 ? (
            <div className="devotional-card p-8 text-center text-sm text-[#6E4736]">
              No matching events found in this filter. Try viewing All Events.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(showAllEvents ? filteredEvents : filteredEvents.slice(0, 4)).map((ev) => {
                  const dt = new Date(ev.eventDate);
                  return (
                    <article
                      key={ev.id}
                      className="devotional-card devotional-card-hover overflow-hidden flex flex-col"
                    >
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={ev.imageUrl || "/images/palkhi-utsav.jpg"}
                          alt={ev.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2.5 left-2.5 rounded-xl overflow-hidden shadow-md border border-[#F4B400]/70 text-center w-12">
                          <div className="bg-[#7D0808] text-[#FFF4DF] text-sm font-bold py-0.5 leading-tight">
                            {dt.getDate()}
                          </div>
                          <div className="bg-[#FFF9EE] text-[#650000] text-[10px] font-semibold py-0.5 uppercase leading-tight">
                            {dt.toLocaleDateString("en-IN", { month: "short" })}
                            <br />
                            {dt.getFullYear()}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col">
                        {ev.marathiTitle && (
                          <p className="font-marathi text-sm font-bold text-[#650000]">
                            {ev.marathiTitle}
                          </p>
                        )}
                        <h3 className="font-devotional font-bold text-base text-[#4A1C12]">
                          {ev.title}
                        </h3>
                        <p className="text-xs text-[#6E4736] mt-1.5 line-clamp-2 flex-1">
                          {ev.description}
                        </p>
                        <div className="mt-3 pt-2.5 border-t border-[#E6C78A] space-y-1 text-[11px] text-[#6E4736]">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#8B0000]" />
                            <span>{ev.startTime}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#8B0000]" />
                            <span>{ev.location}</span>
                          </div>
                        </div>
                        <Link
                          href={`/events/${ev.slug}`}
                          className="btn-maroon mt-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Know More</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
              {filteredEvents.length > 4 && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllEvents((v) => !v)}
                    className="btn-cream px-5 py-2 rounded-full text-xs font-semibold"
                  >
                    {showAllEvents
                      ? "Show Fewer Events"
                      : `Show All ${filteredEvents.length} Events`}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Event Gallery Strip matching Image 5 */}
          <div className="pt-2 space-y-3">
            <OrnamentalSectionTitle title="Event Gallery" />
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {galleryPhotos.map((p) => (
                <Link
                  key={p.id}
                  href="/gallery?category=UTSAV_EVENTS"
                  className="devotional-card devotional-card-hover p-1 overflow-hidden block"
                >
                  <img
                    src={p.fileUrl}
                    alt={p.title}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Recent Events + Stay Updated matching Image 5 */}
        <div className="lg:col-span-3 space-y-5">
          <div className="devotional-card p-4 space-y-3">
            <h3 className="font-devotional font-bold text-lg text-[#650000] text-center">
              Recent Events
            </h3>
            <div className="space-y-3">
              {pastEvents.slice(0, 2).map((pe) => (
                <Link
                  key={pe.id}
                  href={`/events/${pe.slug}`}
                  className="block rounded-xl overflow-hidden bg-[#FFFDF8] border border-[#E2BA6F] hover:border-[#8B0000] transition-colors"
                >
                  <img
                    src={pe.imageUrl || "/images/bhajan-gathering.jpg"}
                    alt={pe.title}
                    className="w-full h-28 object-cover"
                  />
                  <div className="p-2.5 text-center">
                    <p className="font-semibold text-xs text-[#650000]">{pe.title}</p>
                    <p className="text-[11px] text-[#7A3B1E] mt-0.5">
                      {new Date(pe.eventDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="btn-maroon w-full py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <span>View All Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="devotional-card p-5 text-center">
            <h3 className="font-devotional font-bold text-lg text-[#650000]">Stay Updated</h3>
            <p className="text-xs text-[#6E4736] mt-1">
              Get latest events, utsav and notifications directly in your inbox.
            </p>
            <form onSubmit={handleStayUpdated} className="mt-3 space-y-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs text-[#3B1A12] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="btn-maroon w-full py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>{subscribing ? "Subscribing..." : "Subscribe"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
