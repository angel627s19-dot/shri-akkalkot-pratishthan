import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("reports.view", req.headers);
  if (auth.error) return auth.error;

  const months = Math.min(12, Math.max(1, Number(req.nextUrl.searchParams.get("months") || 6)));
  const reportType = req.nextUrl.searchParams.get("reportType") || "WEBSITE_ANALYTICS";
  const fromParam = req.nextUrl.searchParams.get("from");
  const toParam = req.nextUrl.searchParams.get("to");
  const now = new Date();
  let rangeStart = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
  let rangeEnd: Date | undefined;

  if (fromParam) {
    const parsedFrom = new Date(`${fromParam}T00:00:00.000Z`);
    if (!Number.isNaN(parsedFrom.getTime())) rangeStart = parsedFrom;
  }
  if (toParam) {
    const parsedTo = new Date(`${toParam}T23:59:59.999Z`);
    if (!Number.isNaN(parsedTo.getTime())) rangeEnd = parsedTo;
  }

  const viewedWhere = rangeEnd ? { gte: rangeStart, lte: rangeEnd } : { gte: rangeStart };
  const dateRangeFilter =
    fromParam || toParam
      ? rangeEnd
        ? { gte: rangeStart, lte: rangeEnd }
        : { gte: rangeStart }
      : undefined;

  const [
    totalEvents,
    donationAgg,
    totalUsers,
    totalVolunteers,
    viewsInRange,
    topPagesRaw,
    recentAudits,
  ] = await Promise.all([
    prisma.event.count({
      where: {
        deletedAt: null,
        ...(dateRangeFilter ? { eventDate: dateRangeFilter } : {}),
      },
    }),
    prisma.donation.aggregate({
      where: {
        deletedAt: null,
        status: "SUCCESS",
        ...(dateRangeFilter ? { donatedAt: dateRangeFilter } : {}),
      },
      _sum: { amountPaise: true },
      _count: { id: true },
    }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.volunteer.count({ where: { deletedAt: null } }),
    prisma.pageViewLog.findMany({
      where: { viewedAt: viewedWhere },
      select: { path: true, pageTitle: true, visitorKey: true, isNewVisitor: true, viewedAt: true },
      orderBy: { viewedAt: "asc" },
    }),
    prisma.pageViewLog.groupBy({
      by: ["path"],
      where: { viewedAt: viewedWhere },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 8,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { actor: { select: { name: true } } },
    }),
  ]);

  const monthBuckets = new Map<string, { label: string; visitors: Set<string>; pageViews: number }>();
  if (fromParam || toParam) {
    const startMonth = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
    const endRef = rangeEnd || now;
    const endMonth = new Date(endRef.getFullYear(), endRef.getMonth(), 1);
    const cursor = new Date(startMonth);
    let guard = 0;
    while (cursor <= endMonth && guard < 24) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
      monthBuckets.set(key, {
        label: cursor.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
        visitors: new Set<string>(),
        pageViews: 0,
      });
      cursor.setMonth(cursor.getMonth() + 1);
      guard += 1;
    }
  } else {
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthBuckets.set(key, {
        label: d.toLocaleDateString("en-IN", { month: "short" }),
        visitors: new Set<string>(),
        pageViews: 0,
      });
    }
  }

  const allVisitors = new Set<string>();
  let newHits = 0;
  for (const v of viewsInRange) {
    allVisitors.add(v.visitorKey);
    if (v.isNewVisitor) newHits += 1;
    const key = `${v.viewedAt.getFullYear()}-${String(v.viewedAt.getMonth() + 1).padStart(2, "0")}`;
    const b = monthBuckets.get(key);
    if (b) {
      b.pageViews += 1;
      b.visitors.add(v.visitorKey);
    }
  }

  const visitorSeries = Array.from(monthBuckets.values()).map((b) => ({
    month: b.label,
    visitors: b.visitors.size,
    pageViews: b.pageViews,
  }));

  const uniqueVisitorCount = allVisitors.size;
  const totalViewsCount = viewsInRange.length;
  const newVisitorsPct =
    totalViewsCount > 0 ? Math.round((newHits / totalViewsCount) * 100) : 0;
  const returningVisitorsPct = totalViewsCount > 0 ? Math.max(0, 100 - newVisitorsPct) : 0;

  const pageNameMap: Record<string, string> = {
    "/": "Home",
    "/events": "Events & Utsav",
    "/gallery": "Gallery",
    "/donate": "Donations",
    "/math-information": "Math Information",
    "/darshan-aarti": "Darshan & Aarti",
    "/seva": "Seva",
    "/sevabhav": "Sevabhav",
    "/contact": "Contact Us",
    "/swami-samarth": "Shri Swami Samarth",
  };

  return NextResponse.json({
    reportType,
    kpis: {
      totalEvents,
      totalDonationsPaise: donationAgg._sum.amountPaise ?? 0,
      totalUsers,
      totalVolunteers,
      websiteVisitors: uniqueVisitorCount,
      totalPageViews: viewsInRange.length,
    },
    visitorSeries,
    topPages: topPagesRaw.slice(0, 5).map((p) => ({
      path: p.path,
      title: pageNameMap[p.path] || p.path,
      views: p._count.id,
    })),
    visitorSplit: {
      total: uniqueVisitorCount,
      newPct: newVisitorsPct,
      returningPct: returningVisitorsPct,
    },
    recentActivities: recentAudits.map((a) => ({
      id: a.id,
      title: a.action.replace(/_/g, " "),
      summary: a.summary,
      createdAt: a.createdAt,
    })),
  });
}
