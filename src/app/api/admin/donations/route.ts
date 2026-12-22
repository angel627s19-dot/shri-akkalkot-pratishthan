import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { createReceiptAccessToken } from "@/lib/crypto";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("donations.view", req.headers);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") || "").trim();
  const range = sp.get("range") || "all";
  const analyticsRange = sp.get("analyticsRange") || "month";
  const paymentMode = sp.get("paymentMode") || "ALL";
  const status = sp.get("status") || "ALL";
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize") || 8)));

  const now = new Date();
  let dateFilter: { gte?: Date } | undefined;
  if (range === "month") {
    dateFilter = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
  } else if (range === "7d") {
    dateFilter = { gte: new Date(now.getTime() - 7 * 86400_000) };
  } else if (range === "30d") {
    dateFilter = { gte: new Date(now.getTime() - 30 * 86400_000) };
  }

  const where = {
    deletedAt: null,
    ...(dateFilter ? { donatedAt: dateFilter } : {}),
    ...(paymentMode !== "ALL" ? { paymentMode } : {}),
    ...(status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { receiptNumber: { contains: q } },
            { transactionId: { contains: q } },
            { utrNumber: { contains: q } },
            { donor: { fullName: { contains: q } } },
            { donor: { email: { contains: q } } },
            { donor: { phone: { contains: q } } },
          ],
        }
      : {}),
  };

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalCount,
    donations,
    allSuccessAgg,
    monthSuccessAgg,
    prevMonthSuccessAgg,
    uniqueDonorCount,
    recentDonations,
    modeBreakdownRaw,
  ] = await Promise.all([
    prisma.donation.count({ where }),
    prisma.donation.findMany({
      where,
      orderBy: { donatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { donor: true, paymentTransactions: { take: 1, orderBy: { createdAt: "desc" } } },
    }),
    prisma.donation.aggregate({
      where: { deletedAt: null, status: "SUCCESS" },
      _sum: { amountPaise: true },
      _avg: { amountPaise: true },
      _count: { id: true },
    }),
    prisma.donation.aggregate({
      where: { deletedAt: null, status: "SUCCESS", donatedAt: { gte: monthStart } },
      _sum: { amountPaise: true },
    }),
    prisma.donation.aggregate({
      where: {
        deletedAt: null,
        status: "SUCCESS",
        donatedAt: { gte: prevMonthStart, lt: monthStart },
      },
      _sum: { amountPaise: true },
    }),
    prisma.donor.count(),
    prisma.donation.findMany({
      where: { deletedAt: null, status: "SUCCESS" },
      orderBy: { donatedAt: "desc" },
      take: 4,
      include: { donor: true },
    }),
    prisma.donation.groupBy({
      by: ["paymentMode"],
      where: {
        deletedAt: null,
        status: "SUCCESS",
        ...(analyticsRange === "month" ? { donatedAt: { gte: monthStart } } : {}),
      },
      _sum: { amountPaise: true },
      _count: { id: true },
    }),
  ]);

  const totalPaise = allSuccessAgg._sum.amountPaise ?? 0;
  const thisMonthPaise = monthSuccessAgg._sum.amountPaise ?? 0;
  const prevMonthPaise = prevMonthSuccessAgg._sum.amountPaise ?? 0;
  const monthGrowthPct =
    prevMonthPaise > 0
      ? Math.round(((thisMonthPaise - prevMonthPaise) / prevMonthPaise) * 100)
      : null;

  const analyticsTotalPaise = modeBreakdownRaw.reduce((s, r) => s + (r._sum.amountPaise ?? 0), 0);
  const analyticsBreakdown = modeBreakdownRaw.map((row) => {
    const sum = row._sum.amountPaise ?? 0;
    return {
      mode: row.paymentMode,
      amountPaise: sum,
      count: row._count.id,
      percentage: analyticsTotalPaise > 0 ? Math.round((sum / analyticsTotalPaise) * 100) : 0,
    };
  });

  return NextResponse.json({
    stats: {
      totalDonationsPaise: totalPaise,
      totalDonors: uniqueDonorCount,
      thisMonthPaise,
      avgDonationPaise: Math.round(allSuccessAgg._avg.amountPaise ?? 0),
      monthGrowthPct,
    },
    donations: donations.map((d) => ({
      ...d,
      receiptToken: createReceiptAccessToken(d.receiptNumber),
    })),
    recentDonations,
    analyticsBreakdown,
    analyticsTotalPaise,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  });
}
