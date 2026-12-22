import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { getSiteSettingsSafe } from "@/lib/settings";
import { encryptSecret } from "@/lib/crypto";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("settings.manage", req.headers);
  if (auth.error) return auth.error;

  const settings = await getSiteSettingsSafe();
  const dbUrl = process.env.DATABASE_URL || "";
  const dbEngine = dbUrl.startsWith("postgres") ? "PostgreSQL (Prisma)" : "SQLite (Prisma ORM)";

  return NextResponse.json({
    settings,
    systemInfo: {
      cmsVersion: "v1.0.0",
      runtimeVersion: `Node.js ${process.version}`,
      framework: "Next.js App Router",
      databaseEngine: dbEngine,
      uptimeSeconds: Math.floor(process.uptime()),
      lastBackupAt: settings.lastBackupAt,
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      cloudinaryConfigured: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
      ),
    },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminPermission("settings.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const updateData: Record<string, unknown> = {};

    const directFields = [
      "siteTitle",
      "tagline",
      "orgName",
      "description",
      "contactEmail",
      "contactPhone",
      "secondaryPhone",
      "address",
      "logoUrl",
      "faviconUrl",
      "primaryColor",
      "secondaryColor",
      "themeStyle",
      "themeMode",
      "layoutStyle",
      "fontFamily",
      "headerStyle",
      "footerStyle",
      "enableOnlineDonations",
      "enableVolunteerRegistration",
      "enableEventRegistration",
      "showRecentEvents",
      "showHomepageGallery",
      "allowAnonymousDonations",
      "smtpHost",
      "smtpUser",
      "smtpEncryption",
      "enableEmailNotifications",
      "autoSendDonationReceipt",
      "twoFactorPolicy",
      "allowedIps",
      "maintenanceMode",
    ];

    for (const f of directFields) {
      if (body[f] !== undefined) {
        updateData[f] = body[f];
      }
    }

    if (body.smtpPort !== undefined) {
      updateData.smtpPort = Number(body.smtpPort) || 587;
    }
    if (body.sessionTimeoutMinutes !== undefined) {
      updateData.sessionTimeoutMinutes = Math.max(5, Number(body.sessionTimeoutMinutes) || 30);
    }

    // Only overwrite encrypted password when admin explicitly submits a new non-empty password
    if (typeof body.smtpPassword === "string" && body.smtpPassword.trim().length > 0) {
      updateData.smtpPasswordEncrypted = encryptSecret(body.smtpPassword.trim());
    }

    if (body.darshanTimings !== undefined) {
      updateData.darshanTimingsJson = JSON.stringify(body.darshanTimings);
    }
    if (body.aartiSchedule !== undefined) {
      updateData.aartiScheduleJson = JSON.stringify(body.aartiSchedule);
    }
    if (body.sevaItems !== undefined) {
      updateData.sevaItemsJson = JSON.stringify(body.sevaItems);
    }
    if (body.volunteerRoles !== undefined) {
      updateData.volunteerRolesJson = JSON.stringify(body.volunteerRoles);
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.websiteSetting.upsert({
        where: { id: "default" },
        update: updateData,
        create: { id: "default", ...updateData },
      });
    }

    if (body.seo && typeof body.seo === "object") {
      const seo = body.seo as Record<string, unknown>;
      await prisma.sEOSetting.upsert({
        where: { id: "default" },
        update: {
          ...(seo.metaTitle !== undefined ? { metaTitle: String(seo.metaTitle) } : {}),
          ...(seo.metaDescription !== undefined ? { metaDescription: String(seo.metaDescription) } : {}),
          ...(seo.keywords !== undefined ? { keywords: String(seo.keywords) } : {}),
          ...(seo.analyticsId !== undefined ? { analyticsId: String(seo.analyticsId) } : {}),
          ...(seo.enableSitemap !== undefined ? { enableSitemap: Boolean(seo.enableSitemap) } : {}),
        },
        create: {
          id: "default",
          metaTitle: String(seo.metaTitle || "Shri Akkalkot Pratishthan"),
          metaDescription: String(seo.metaDescription || ""),
          keywords: String(seo.keywords || ""),
          analyticsId: String(seo.analyticsId || ""),
          enableSitemap: seo.enableSitemap !== undefined ? Boolean(seo.enableSitemap) : true,
        },
      });
    }

    await logAudit({
      actorUserId: auth.user.id,
      action: "SETTINGS_UPDATED",
      entityType: "WebsiteSetting",
      entityId: "default",
      summary: `Updated website settings (${Object.keys(updateData).concat(body.seo ? ["seo"] : []).join(", ")})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    revalidatePath("/", "layout");
    const latest = await getSiteSettingsSafe();
    return NextResponse.json({ ok: true, settings: latest });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
