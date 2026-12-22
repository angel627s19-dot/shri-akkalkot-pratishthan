import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const filter = sp.get("filter") || "all";
  const q = (sp.get("q") || "").trim();
  const now = new Date();

  const where = {
    deletedAt: null,
    isPublished: true,
    ...(filter === "upcoming" ? { eventDate: { gte: now } } : {}),
    ...(filter === "past" ? { eventDate: { lt: now } } : {}),
    ...(filter !== "all" && filter !== "upcoming" && filter !== "past"
      ? { category: filter }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { location: { contains: q } },
          ],
        }
      : {}),
  };

  const events = await prisma.event.findMany({
    where,
    orderBy: { eventDate: filter === "past" ? "desc" : "asc" },
    include: {
      _count: { select: { registrations: true } },
    },
  });

  return NextResponse.json({ events });
}
