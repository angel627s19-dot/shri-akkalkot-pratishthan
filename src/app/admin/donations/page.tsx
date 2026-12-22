"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  HandHeart,
  Users,
  Heart,
  Calendar,
  Search,
  Eye,
  Download,
  FileSpreadsheet,
  FileText,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { DONATION_CATEGORY_LABELS, formatDateTime, formatINRFromPaise } from "@/lib/format";

interface DonationRow {
  id: string;
  receiptNumber: string;
  category: string;
  amountPaise: number;
  paymentMode: string;
  status: string;
  transactionId: string | null;
  utrNumber: string | null;
  isAnonymous: boolean;
  donatedAt: string;
  receiptToken: string;
  donor: {
    fullName: string;
    email: string;
    phone: string;
    address: string | null;
  };
}

interface DonationsResponse {
  stats: {
    totalDonationsPaise: number;
    totalDonors: number;
    thisMonthPaise: number;
    avgDonationPaise: number;
    monthGrowthPct?: number | null;
  };
  donations: DonationRow[];
  recentDonations: DonationRow[];
  analyticsBreakdown: Array<{
    mode: string;
    amountPaise: number;
    count: number;
    percentage: number;
  }>;
  analyticsTotalPaise?: number;
  totalCount: number;
  page: number;
  totalPages: number;
}

const CHART_COLORS = ["#7D0808", "#F4B400", "#D97706", "#B88940"];

export default function AdminDonationsPage() {
  const [data, setData] = useState<DonationsResponse | null>(null);
  const [q, setQ] = useState("");
  const [range, setRange] = useState("all");
  const [analyticsRange, setAnalyticsRange] = useState<"month" | "all">("month");
  const [paymentMode, setPaymentMode] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<DonationRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        range,
        analyticsRange,
        paymentMode,
        page: String(page),
        pageSize: "8",
      });
      const res = await fetch(`/api/admin/donations?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as DonationsResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [q, range, paymentMode, page]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = data?.stats;

  const kpis = [
    {
      label: "Total Donations",
      value: stats ? formatINRFromPaise(stats.totalDonationsPaise) : "—",
      icon: <HandHeart className="w-6 h-6 text-[#8B0000]" />,
    },
    {
      label: "Total Donors",
      value: stats ? String(stats.totalDonors) : "—",
      icon: <Users className="w-6 h-6 text-[#8B0000]" />,
    },
    {
      label: "This Month",
      value: stats ? formatINRFromPaise(stats.thisMonthPaise) : "—",
      icon: <Heart className="w-6 h-6 text-[#8B0000] fill-[#8B0000]" />,
    },
    {
      label: "Avg. Donation",
      value: stats ? formatINRFromPaise(stats.avgDonationPaise) : "—",
      icon: <Calendar className="w-6 h-6 text-[#8B0000]" />,
    },
  ];

  const initials = (name: string) =>
    name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Donations Management"
        subtitle="Manage verified donations, donor records, and official PDF receipts"
        icon={<HandHeart className="w-6 h-6" />}
      />

      {/* 4 KPI Cards matching Image 10 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="devotional-card p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center shrink-0">
              {k.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-[#7A3B1E]">{k.label}</p>
              <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid matching Image 10 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 9 Columns: Donations List */}
        <div className="xl:col-span-9 space-y-4">
          <div className="devotional-card overflow-hidden">
            <div className="admin-header-strip px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-bold text-sm inline-flex items-center gap-2">
                <HandHeart className="w-4 h-4 text-[#F4B400]" />
                <span>Donations List</span>
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#8B0000] absolute left-3 top-2.5" />
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name, email, or UTR..."
                    className="rounded-full bg-[#FFFDF8] text-[#3B1A12] pl-8 pr-3 py-1.5 text-xs w-52 sm:w-64 focus:outline-none"
                  />
                </div>
                <select
                  value={paymentMode}
                  onChange={(e) => {
                    setPaymentMode(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg bg-[#FFFDF8] text-[#3B1A12] px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="ALL">All Modes</option>
                  <option value="UPI">UPI</option>
                  <option value="RAZORPAY">Razorpay</option>
                  <option value="CARD">Card</option>
                  <option value="NET_BANKING">Net Banking</option>
                </select>
                <select
                  value={range}
                  onChange={(e) => {
                    setRange(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg bg-[#FFFDF8] text-[#3B1A12] px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="all">All Time</option>
                  <option value="month">This Month</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="7d">Last 7 Days</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FBE8C8] text-[#650000] font-bold">
                  <tr>
                    <th className="px-2.5 py-2.5">#</th>
                    <th className="px-2.5 py-2.5">Donor Name</th>
                    <th className="px-2.5 py-2.5">Email</th>
                    <th className="px-2.5 py-2.5">Amount</th>
                    <th className="px-2.5 py-2.5">Mode</th>
                    <th className="px-2.5 py-2.5">Date</th>
                    <th className="px-2.5 py-2.5">Status</th>
                    <th className="px-2.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6C78A]">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#6E4736]">
                        Loading donation records...
                      </td>
                    </tr>
                  ) : (data?.donations || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#6E4736]">
                        No matching donations found.
                      </td>
                    </tr>
                  ) : (
                    data!.donations.map((d, idx) => (
                      <tr key={d.id} className="hover:bg-[#FFFDF8]">
                        <td className="px-2.5 py-2.5 font-semibold">
                          {(page - 1) * 8 + idx + 1}
                        </td>
                        <td className="px-2.5 py-2.5 font-semibold text-[#4A1C12] whitespace-nowrap">
                          {d.isAnonymous ? "Anonymous Devotee" : d.donor.fullName}
                        </td>
                        <td className="px-2.5 py-2.5 text-[#6E4736] max-w-[140px] truncate">
                          {d.isAnonymous ? "Protected" : d.donor.email}
                        </td>
                        <td className="px-2.5 py-2.5 font-bold text-[#650000] whitespace-nowrap">
                          {formatINRFromPaise(d.amountPaise)}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">{d.paymentMode}</td>
                        <td className="px-2.5 py-2.5 text-[#6E4736] text-[11px]">
                          {formatDateTime(d.donatedAt)}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              d.status === "SUCCESS"
                                ? "bg-emerald-100 text-emerald-800"
                                : d.status === "PENDING"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{d.status}</span>
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelected(d)}
                              title="View details"
                              className="p-1.5 rounded-lg bg-[#7D0808] text-white hover:bg-[#5B0000]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <a
                              href={`/api/donations/receipt/${d.receiptNumber}?token=${d.receiptToken}`}
                              title="Download PDF receipt"
                              className="p-1.5 rounded-lg bg-[#FFF4DF] border border-[#E2BA6F] text-[#650000] hover:bg-[#FBE8C8]"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            {data && (
              <div className="px-4 py-3 border-t border-[#E6C78A] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E4736]">
                <span>
                  Showing {data.donations.length} of {data.totalCount} donations
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded-md border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-7 h-7 rounded-md font-bold border ${
                        page === p
                          ? "bg-[#7D0808] text-white border-[#7D0808]"
                          : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    className="w-7 h-7 rounded-md border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Export Buttons matching Image 10 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="/api/admin/donations/export?format=pdf"
              className="btn-maroon py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Reports</span>
            </a>
            <a
              href="/api/admin/donations/export?format=xlsx"
              className="btn-cream py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Export to Excel</span>
            </a>
            <a
              href="/api/admin/donations/export?format=pdf"
              className="btn-cream py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-[#B71C1C]" />
              <span>Export to PDF</span>
            </a>
          </div>
        </div>

        {/* Right 3 Columns: Recent Donations & Donation Analytics */}
        <div className="xl:col-span-3 space-y-5">
          <div className="devotional-card overflow-hidden">
            <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between text-xs font-bold">
              <span>Recent Donations</span>
              <button
                type="button"
                onClick={() => {
                  setRange("all");
                  setPaymentMode("ALL");
                  setQ("");
                }}
                className="text-[#FFD77A] hover:underline"
              >
                View All →
              </button>
            </div>
            <div className="p-4 space-y-3">
              {(data?.recentDonations || []).map((rd) => (
                <div key={rd.id} className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#EBD3A3]/70 last:border-none">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-[#F4B400]/30 border border-[#D99506] text-[#650000] text-xs font-bold flex items-center justify-center shrink-0">
                      {rd.isAnonymous ? "AD" : initials(rd.donor.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#4A1C12] truncate">
                        {rd.isAnonymous ? "Anonymous Devotee" : rd.donor.fullName}
                      </p>
                      <p className="text-[11px] text-[#6E4736] truncate">
                        {formatDateTime(rd.donatedAt)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#650000] shrink-0">
                    {formatINRFromPaise(rd.amountPaise)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="devotional-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-devotional font-bold text-base text-[#650000]">
                Donation Analytics
              </h3>
              <select
                aria-label="Analytics range"
                value={analyticsRange}
                onChange={(e) => {
                  const next = e.target.value === "all" ? "all" : "month";
                  setAnalyticsRange(next);
                  const params = new URLSearchParams({
                    q,
                    range,
                    analyticsRange: next,
                    paymentMode,
                    page: String(page),
                    pageSize: "8",
                  });
                  fetch(`/api/admin/donations?${params.toString()}`, { cache: "no-store" })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((json) => {
                      if (json) setData(json);
                    })
                    .catch(() => undefined);
                }}
                className="rounded-lg bg-[#FFF8EA] border border-[#E2BA6F] px-2 py-1 text-[11px] font-semibold text-[#650000]"
              >
                <option value="month">This Month</option>
                <option value="all">All Time</option>
              </select>
            </div>

            <div className="relative h-40 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.analyticsBreakdown || []}
                    dataKey="amountPaise"
                    nameKey="mode"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {(data?.analyticsBreakdown || []).map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatINRFromPaise(Number(value || 0))}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-bold text-[#650000]">
                  {stats
                    ? formatINRFromPaise(
                        data?.analyticsTotalPaise ??
                          (analyticsRange === "all" ? stats.totalDonationsPaise : stats.thisMonthPaise),
                      )
                    : "—"}
                </span>
                <span className="text-[10px] text-[#7A3B1E]">
                  {analyticsRange === "all" ? "All Time" : "This Month"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs pt-1 border-t border-[#E6C78A]/60">
              {(data?.analyticsBreakdown || []).map((item, idx) => (
                <div key={item.mode} className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[#4A1C12] truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <span className="truncate">{item.mode}</span>
                  </span>
                  <strong className="text-[#650000] shrink-0">{item.percentage}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Donation Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="devotional-card max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                Donation Receipt — {selected.receiptNumber}
              </h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-xs sm:text-sm">
              <p>
                <strong>Donor:</strong>{" "}
                {selected.isAnonymous ? "Anonymous Devotee" : selected.donor.fullName}
              </p>
              <p>
                <strong>Contact:</strong>{" "}
                {selected.isAnonymous
                  ? "Protected"
                  : `${selected.donor.email} • ${selected.donor.phone}`}
              </p>
              <p>
                <strong>Category:</strong>{" "}
                {DONATION_CATEGORY_LABELS[selected.category] || selected.category}
              </p>
              <p>
                <strong>Amount:</strong> {formatINRFromPaise(selected.amountPaise)}
              </p>
              <p>
                <strong>Payment Mode:</strong> {selected.paymentMode}
              </p>
              <p>
                <strong>Transaction / UTR:</strong>{" "}
                {selected.transactionId || selected.utrNumber || "N/A"}
              </p>
              <p>
                <strong>Date:</strong> {formatDateTime(selected.donatedAt)}
              </p>
              <div className="pt-3">
                <a
                  href={`/api/donations/receipt/${selected.receiptNumber}?token=${selected.receiptToken}`}
                  className="btn-maroon w-full py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#F4B400]" />
                  <span>Download Official Receipt (PDF)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
