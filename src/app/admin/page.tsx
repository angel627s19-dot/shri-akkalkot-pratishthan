"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Heart,
  Users,
  Images,
  ArrowRight,
  PlusCircle,
  UserCheck,
  Eye,
  Clock,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatINRFromPaise, formatDateShort } from "@/lib/format";

interface OverviewData {
  metrics: {
    totalEvents: number;
    totalDonationsPaise: number;
    totalDonationCount: number;
    totalVolunteers: number;
    totalGalleryPhotos: number;
    totalUsers: number;
    websiteVisitors: number;
    totalPageViews: number;
  };
  chartSeries: Array<{ date: string; visitors: number; pageViews: number }>;
  recentActivities: Array<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    timestamp: string;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    slug: string;
    eventDate: string;
    imageUrl: string | null;
    startTime: string;
  }>;
}

export default function AdminDashboardPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (selectedDays: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/overview?days=${selectedDays}`);
      if (res.ok) {
        setData((await res.json()) as OverviewData);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(days);
  }, [days, load]);

  const m = data?.metrics;

  const kpis = [
    {
      label: "Total Events",
      value: m ? String(m.totalEvents) : "—",
      sub: "Published & scheduled",
      icon: <Calendar className="w-7 h-7 text-[#8B0000]" />,
    },
    {
      label: "Total Donations",
      value: m ? formatINRFromPaise(m.totalDonationsPaise) : "—",
      sub: m ? `${m.totalDonationCount} verified gifts` : "",
      icon: <Heart className="w-7 h-7 text-[#8B0000] fill-[#8B0000]" />,
    },
    {
      label: "Total Volunteers",
      value: m ? String(m.totalVolunteers) : "—",
      sub: m ? `${m.totalUsers} registered users` : "",
      icon: <Users className="w-7 h-7 text-[#8B0000]" />,
    },
    {
      label: "Gallery Photos",
      value: m ? m.totalGalleryPhotos.toLocaleString("en-IN") : "—",
      sub: m ? `${m.websiteVisitors} unique visitors` : "",
      icon: <Images className="w-7 h-7 text-[#8B0000]" />,
    },
  ];

  const quickActions = [
    { label: "Add Event", href: "/admin/events?new=1", icon: <Calendar className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Add Gallery", href: "/admin/gallery", icon: <Images className="w-6 h-6 text-[#8B0000]" /> },
    { label: "View Donors", href: "/admin/donations", icon: <Heart className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Manage Users", href: "/admin/users", icon: <UserCheck className="w-6 h-6 text-[#8B0000]" /> },
  ];

  const featuredUpcoming = data?.upcomingEvents?.[0];

  return (
    <div className="space-y-5">
      {/* Main Hero Banner matching Image 11 */}
      <div className="relative rounded-2xl overflow-hidden border border-[#E2BA6F] shadow-md min-h-[160px] flex items-center bg-[#420404]">
        <img
          src="/images/hero-swami-temple.jpg"
          alt="Shri Swami Samarth Maharaj"
          className="absolute inset-0 w-full h-full object-cover object-[center_24%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(60,4,4,0.88) 0%, rgba(88,8,6,0.72) 45%, rgba(55,4,4,0.18) 100%)",
          }}
        />
        <div className="relative z-10 px-6 sm:px-8 py-6 text-[#FFF4DF] max-w-xl">
          <p className="font-marathi text-sm font-semibold text-[#FFD77A]">
            || श्री स्वामी समर्थ ||
          </p>
          <h1 className="font-devotional text-2xl sm:text-3xl font-bold text-[#FFF8EB] mt-1">
            Shri Akkalkot Pratishthan
          </h1>
          <p className="text-sm sm:text-base text-[#FCE4B3]">Swami Samarth Math, Sangli</p>
          <p className="text-xs text-[#FFD77A] mt-2 tracking-widest uppercase">
            Seva • Bhakti • Sanskar
          </p>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((card) => (
          <div
            key={card.label}
            className="devotional-card p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center shrink-0">
              {card.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#7A3B1E]">{card.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="font-devotional text-2xl font-bold text-[#4A1C12]">
                  {card.value}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" />
                  Live
                </span>
              </div>
              <p className="text-[11px] text-[#6E4736] truncate">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Website Overview Chart & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Eye className="w-4 h-4 text-[#F4B400]" />
              <span>Website Overview</span>
            </div>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="rounded-lg bg-[#4A0000] text-[#FFF4DF] border border-[#F4B400]/40 text-xs px-2.5 py-1"
            >
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
          </div>
          <div className="p-4">
            <div className="flex items-center justify-center gap-6 text-xs font-semibold mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#7D0808]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7D0808]" />
                Visitors
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#D99506]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4B400]" />
                Page Views
              </span>
            </div>
            <div className="h-60 w-full">
              {loading ? (
                <div className="h-full rounded-xl bg-[#FBE8C8]/50 animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.chartSeries || []}>
                    <defs>
                      <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F4B400" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#F4B400" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="visGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B0000" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#8B0000" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EBD3A3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6E4736" }} minTickGap={16} />
                    <YAxis tick={{ fontSize: 11, fill: "#6E4736" }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFDF8",
                        borderColor: "#DFB668",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      name="Page Views"
                      stroke="#E59A00"
                      strokeWidth={2}
                      fill="url(#pvGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      name="Visitors"
                      stroke="#8B0000"
                      strokeWidth={2.5}
                      fill="url(#visGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-5 devotional-card overflow-hidden flex flex-col">
          <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Clock className="w-4 h-4 text-[#F4B400]" />
              <span>Recent Activities</span>
            </div>
            <Link href="/admin/reports" className="text-xs text-[#FFD77A] hover:underline inline-flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-4 space-y-3 flex-1">
            {(data?.recentActivities || []).length === 0 ? (
              <p className="text-xs text-[#6E4736] py-6 text-center">No recent activity recorded yet.</p>
            ) : (
              data?.recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 pb-2.5 border-b border-[#EBD3A3]/70 last:border-none">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#8B0000] mt-1.5 shrink-0 ring-4 ring-[#FBE8C8]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#650000]">{act.title}</p>
                    <p className="text-xs text-[#4A2518] truncate">{act.subtitle}</p>
                    <p className="text-[11px] text-[#7A3B1E] mt-0.5">
                      {new Date(act.timestamp).toLocaleString("en-IN", {
                        month: "short",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Quick Actions & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 devotional-card p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#650000]">
            <PlusCircle className="w-4 h-4 text-[#D97706]" />
            <span>Quick Actions</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((qa) => (
              <Link
                key={qa.label}
                href={qa.href}
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] hover:border-[#8B0000] hover:bg-[#FFF4DF] p-3 flex flex-col items-center justify-center text-center gap-2 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FBE8C8] flex items-center justify-center">
                  {qa.icon}
                </div>
                <span className="text-xs font-semibold text-[#650000]">{qa.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 devotional-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[#650000]">
              <Calendar className="w-4 h-4 text-[#8B0000]" />
              <span>Upcoming Events</span>
            </div>
            <Link href="/admin/events" className="text-xs font-semibold text-[#8B0000] hover:underline inline-flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {featuredUpcoming ? (
            <div className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] p-3 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={featuredUpcoming.imageUrl || "/images/palkhi-utsav.jpg"}
                alt={featuredUpcoming.title}
                className="w-full sm:w-40 h-24 object-cover rounded-lg border border-[#E2BA6F] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-devotional font-bold text-lg text-[#650000] truncate">
                  {featuredUpcoming.title}
                </h3>
                <p className="text-xs text-[#6E4736] mt-1 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{formatDateShort(featuredUpcoming.eventDate)} • {featuredUpcoming.startTime}</span>
                </p>
              </div>
              <Link
                href={`/events/${featuredUpcoming.slug}`}
                target="_blank"
                className="btn-maroon px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <p className="text-xs text-[#6E4736] py-4">No upcoming events scheduled.</p>
          )}
        </div>
      </div>
    </div>
  );
}
