"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  HandHeart,
  Users,
  Eye,
  Star,
  Clock,
  FileSpreadsheet,
  FileText,
  Printer,
  PieChart as PieIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { formatDateTime, formatINRFromPaise } from "@/lib/format";

interface ReportsResponse {
  kpis: {
    totalEvents: number;
    totalDonationsPaise: number;
    totalUsers: number;
    totalVolunteers: number;
    websiteVisitors: number;
    totalPageViews: number;
  };
  visitorSeries: Array<{ month: string; visitors: number; pageViews: number }>;
  topPages: Array<{ path: string; title: string; views: number }>;
  visitorSplit: { total: number; newPct: number; returningPct: number };
  recentActivities: Array<{ id: string; title: string; summary: string; createdAt: string }>;
}

export default function AdminReportsPage() {
  const [months, setMonths] = useState(6);
  const [reportType, setReportType] = useState("WEBSITE_ANALYTICS");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState<ReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        months: String(months),
        reportType,
      });
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as ReportsResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [months, reportType]);

  useEffect(() => {
    load();
  }, [load]);

  const k = data?.kpis;
  const kpis = [
    { label: "Total Events", value: k ? String(k.totalEvents) : "—", icon: <Calendar className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Total Donations", value: k ? formatINRFromPaise(k.totalDonationsPaise) : "—", icon: <HandHeart className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Total Users", value: k ? k.totalUsers.toLocaleString("en-IN") : "—", icon: <Users className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Website Visitors", value: k ? k.websiteVisitors.toLocaleString("en-IN") : "—", icon: <Eye className="w-6 h-6 text-[#8B0000]" /> },
  ];

  const splitChart = [
    { name: "New Visitors", value: data?.visitorSplit.newPct ?? 65 },
    { name: "Returning Visitors", value: data?.visitorSplit.returningPct ?? 35 },
  ];

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Reports Management"
        subtitle="View detailed reports and live analytics of your website"
        icon={<BarChart3 className="w-6 h-6" />}
      />

      {/* 4 KPI Cards matching Image 13 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((card) => (
          <div key={card.label} className="devotional-card p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center">
              {card.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-[#7A3B1E]">{card.label}</p>
              <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle 3-Column Row matching Image 13 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Visitor Analytics */}
        <div className="lg:col-span-5 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#F4B400]" />
              <span>Visitor Analytics</span>
            </span>
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="rounded-md bg-[#4A0000] text-[#FFF4DF] border border-[#F4B400]/40 px-2 py-1 text-[11px]"
            >
              <option value={3}>Last 3 Months</option>
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>
          </div>
          <div className="p-4">
            <div className="h-56 w-full">
              {loading ? (
                <div className="h-full rounded-xl bg-[#FBE8C8]/50 animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.visitorSeries || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EBD3A3" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6E4736" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#6E4736" }} allowDecimals={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      name="Page Views"
                      stroke="#E59A00"
                      fill="#F4B400"
                      fillOpacity={0.25}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      name="Visitors"
                      stroke="#8B0000"
                      fill="#8B0000"
                      fillOpacity={0.22}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Top Pages */}
        <div className="lg:col-span-4 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <Star className="w-4 h-4 text-[#F4B400]" />
              <span>Top Pages</span>
            </span>
            <Link href="/admin/pages" className="text-[#FFD77A] hover:underline">
              Manage Pages →
            </Link>
          </div>
          <div className="p-4 space-y-2.5">
            {(data?.topPages || []).map((tp, idx) => (
              <div
                key={tp.path}
                className="flex items-center justify-between gap-2 pb-2 border-b border-[#EBD3A3]/70 last:border-none text-xs sm:text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-bold text-[#8B0000] w-4">{idx + 1}</span>
                  <span className="font-medium text-[#4A1C12] truncate">{tp.title}</span>
                </div>
                <span className="font-semibold text-[#650000] shrink-0">
                  {tp.views.toLocaleString("en-IN")} views
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Report */}
        <div className="lg:col-span-3 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-xs font-bold">
            <Calendar className="w-4 h-4 text-[#F4B400]" />
            <span>Generate Report</span>
          </div>
          <div className="p-4 space-y-3 text-xs">
            <div>
              <label className="block font-bold text-[#650000] mb-1">Report Type *</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              >
                <option value="WEBSITE_ANALYTICS">Website Analytics</option>
                <option value="DONATIONS">Donations Summary</option>
                <option value="EVENTS">Events &amp; Registrations</option>
                <option value="VOLUNTEERS">Sevabhav Volunteers</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#650000] mb-1">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#650000] mb-1">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={load}
              className="btn-maroon w-full py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Generate Report</span>
            </button>

            <p className="text-center font-bold text-[#650000] pt-1">Export Options</p>
            <div className="space-y-2">
              <a
                href={`/api/admin/reports/export?reportType=${reportType}&format=xlsx${fromDate ? `&from=${encodeURIComponent(fromDate)}` : ""}${toDate ? `&to=${encodeURIComponent(toDate)}` : ""}`}
                className="btn-cream w-full py-2 rounded-xl font-semibold inline-flex items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Export to Excel</span>
              </a>
              <a
                href={`/api/admin/reports/export?reportType=${reportType}&format=pdf${fromDate ? `&from=${encodeURIComponent(fromDate)}` : ""}${toDate ? `&to=${encodeURIComponent(toDate)}` : ""}`}
                className="btn-cream w-full py-2 rounded-xl font-semibold inline-flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-[#B71C1C]" />
                <span>Export to PDF</span>
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-cream w-full py-2 rounded-xl font-semibold inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4 text-[#1D4ED8]" />
                <span>Print Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Row matching Image 13 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F4B400]" />
              <span>Recent Activities</span>
            </span>
          </div>
          <div className="p-4 space-y-3">
            {(data?.recentActivities || []).map((act) => (
              <div key={act.id} className="flex items-start gap-3 pb-2.5 border-b border-[#EBD3A3]/70 last:border-none">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8B0000] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#650000]">{act.title}</p>
                  <p className="text-xs text-[#4A2518] truncate">{act.summary}</p>
                  <p className="text-[11px] text-[#7A3B1E]">{formatDateTime(act.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-xs font-bold">
            <PieIcon className="w-4 h-4 text-[#F4B400]" />
            <span>Report Overview</span>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
            <div className="sm:col-span-6 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={splitChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    <Cell fill="#7D0808" />
                    <Cell fill="#F4B400" />
                  </Pie>
                  <Tooltip formatter={(val) => `${val}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="sm:col-span-6 space-y-3 text-sm">
              <p className="text-xs text-[#7A3B1E]">
                Total Unique Visitors:{" "}
                <strong className="text-[#650000] text-base">
                  {(data?.visitorSplit.total ?? 0).toLocaleString("en-IN")}
                </strong>
              </p>
              <div className="flex items-center justify-between border-b border-[#E6C78A] pb-2">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#7D0808]" />
                  <span>New Visitors</span>
                </span>
                <strong className="text-[#650000]">{data?.visitorSplit.newPct ?? 0}%</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#F4B400]" />
                  <span>Returning Visitors</span>
                </span>
                <strong className="text-[#650000]">{data?.visitorSplit.returningPct ?? 0}%</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
