import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const seo = await prisma.sEOSetting.findUnique({ where: { id: "default" } });
  if (seo && !seo.enableSitemap) {
    return new NextResponse("Sitemap disabled", { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "/",
    "/swami-samarth",
    "/math-information",
    "/darshan-aarti",
    "/events",
    "/gallery",
    "/seva",
    "/sevabhav",
    "/donate",
    "/contact",
  ];

  const [pages, events] = await Promise.all([
    prisma.page.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.event.findMany({ where: { isPublished: true, deletedAt: null }, select: { slug: true, updatedAt: true } }),
  ]);

  const urls = [
    ...staticRoutes.map((route) => ({ loc: `${baseUrl}${route}`, lastmod: new Date().toISOString() })),
    ...pages.map((p) => ({ loc: `${baseUrl}/pages/${p.slug}`, lastmod: p.updatedAt.toISOString() })),
    ...events.map((e) => ({ loc: `${baseUrl}/events/${e.slug}`, lastmod: e.updatedAt.toISOString() })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml" },
  });
}
