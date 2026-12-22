import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("dashboard.view", req.headers);
  if (auth.error) return auth.error;

  const days = Math.min(90, Math.max(7, Number(req.nextUrl.searchParams.get("days") || 30)));
  const now = new Date();
  const rangeStart = new Date(now.getTime() - days * 86400_000);

  const [
    totalEvents,
    donationAgg,
    totalVolunteers,
    totalGalleryPhotos,
    totalUsers,
    pageViews,
    recentDonations,
    upcomingEvents,
    recentAudits,
  ] = await Promise.all([
    prisma.event.count({ where: { deletedAt: null } }),
    prisma.donation.aggregate({
      where: { status: "SUCCESS", deletedAt: null },
      _sum: { amountPaise: true },
      _count: { id: true },
    }),
    prisma.volunteer.count({ where: { deletedAt: null } }),
    prisma.galleryMedia.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.pageViewLog.findMany({
      where: { viewedAt: { gte: rangeStart } },
      select: { visitorKey: true, viewedAt: true },
      orderBy: { viewedAt: "asc" },
    }),
    prisma.donation.findMany({
      where: { deletedAt: null, status: "SUCCESS" },
      orderBy: { donatedAt: "desc" },
      take: 5,
      include: { donor: { select: { fullName: true } } },
    }),
    prisma.event.findMany({
      where: { deletedAt: null, isPublished: true, eventDate: { gte: now } },
      orderBy: { eventDate: "asc" },
      take: 4,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { actor: { select: { name: true } } },
    }),
  ]);

  // Group pageViews by date bucket
  const dayBuckets = new Map<string, { visitors: Set<string>; pageViews: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    dayBuckets.set(key, { visitors: new Set<string>(), pageViews: 0 });
  }

  const allVisitorKeys = new Set<string>();
  for (const pv of pageViews) {
    allVisitorKeys.add(pv.visitorKey);
    const key = pv.viewedAt.toISOString().slice(0, 10);
    const bucket = dayBuckets.get(key);
    if (bucket) {
      bucket.pageViews += 1;
      bucket.visitors.add(pv.visitorKey);
    }
  }

  const chartSeries = Array.from(dayBuckets.entries()).map(([iso, val]) => ({
    date: new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
    visitors: val.visitors.size,
    pageViews: val.pageViews,
  }));

  // Build recent activities combining donations, events, volunteers, audits
  const recentActivities = [
    ...recentDonations.slice(0, 2).map((d) => ({
      id: `don-${d.id}`,
      type: "DONATION",
      title: "New Donation Received",
      subtitle: `${d.isAnonymous ? "Anonymous Devotee" : d.donor.fullName} • ₹${Math.round(d.amountPaise / 100).toLocaleString("en-IN")}`,
      timestamp: d.donatedAt,
    })),
    ...recentAudits.slice(0, 4).map((a) => ({
      id: `aud-${a.id}`,
      type: a.entityType.toUpperCase(),
      title: a.action.replace(/_/g, " "),
      subtitle: a.summary,
      timestamp: a.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  return NextResponse.json({
    metrics: {
      totalEvents,
      totalDonationsPaise: donationAgg._sum.amountPaise ?? 0,
      totalDonationCount: donationAgg._count.id,
      totalVolunteers,
      totalGalleryPhotos,
      totalUsers,
      websiteVisitors: allVisitorKeys.size,
      totalPageViews: pageViews.length,
    },
    chartSeries,
    recentActivities,
    recentDonations,
    upcomingEvents,
  });
}
