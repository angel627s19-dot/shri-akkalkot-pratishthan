import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("settings.manage", req.headers);
  if (auth.error) return auth.error;

  const now = new Date();
  const [pages, events, volunteers, albums, media, donationsCount, usersCount, settings, seo] =
    await Promise.all([
      prisma.page.findMany({ where: { deletedAt: null } }),
      prisma.event.findMany({ where: { deletedAt: null } }),
      prisma.volunteer.findMany({ where: { deletedAt: null } }),
      prisma.galleryAlbum.findMany({ where: { deletedAt: null } }),
      prisma.galleryMedia.findMany({ where: { deletedAt: null } }),
      prisma.donation.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.websiteSetting.findUnique({
        where: { id: "default" },
        select: {
          siteTitle: true,
          orgName: true,
          contactEmail: true,
          contactPhone: true,
          address: true,
          primaryColor: true,
          secondaryColor: true,
          darshanTimingsJson: true,
          aartiScheduleJson: true,
        },
      }),
      prisma.sEOSetting.findUnique({ where: { id: "default" } }),
    ]);

  await prisma.websiteSetting.update({
    where: { id: "default" },
    data: { lastBackupAt: now },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "DATABASE_BACKUP_GENERATED",
    entityType: "System",
    summary: `Generated sanitized JSON backup snapshot`,
  });

  const payload = {
    exportedAt: now.toISOString(),
    exportedBy: auth.user.email,
    summary: { pages: pages.length, events: events.length, volunteers: volunteers.length, donationsCount, usersCount },
    settings,
    seo,
    pages,
    events,
    volunteers,
    albums,
    media,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="sap-sangli-backup-${now.toISOString().slice(0, 10)}.json"`,
    },
  });
}
