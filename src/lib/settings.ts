import { prisma } from "@/lib/prisma";

export interface DarshanTimingItem {
  id: string;
  title: string;
  marathiTitle: string;
  timeRange: string;
  notes: string;
}

export interface AartiScheduleItem {
  id: string;
  name: string;
  marathiName: string;
  time: string;
  description: string;
}

export interface SevaItemConfig {
  slug: string;
  title: string;
  marathiTitle: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  howToParticipate: string;
  suggestedDonation: number;
  imageUrl: string;
}

export interface PublicMenuNode {
  id: string;
  label: string;
  href: string;
  openInNewTab: boolean;
  children: Array<{
    id: string;
    label: string;
    href: string;
    openInNewTab: boolean;
  }>;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSiteSettingsSafe() {
  let setting: Awaited<ReturnType<typeof prisma.websiteSetting.findUnique>> = null;
  let seo: Awaited<ReturnType<typeof prisma.sEOSetting.findUnique>> = null;

  if (process.env.DATABASE_URL) {
    try {
      [setting, seo] = await Promise.all([
        prisma.websiteSetting.findUnique({ where: { id: "default" } }),
        prisma.sEOSetting.findUnique({ where: { id: "default" } }),
      ]);
    } catch {
      // Allow static prerender / build to fall back cleanly when DB is not yet initialized
    }
  }

  const darshanTimings = safeJsonParse<DarshanTimingItem[]>(setting?.darshanTimingsJson, []);
  const aartiSchedule = safeJsonParse<AartiScheduleItem[]>(setting?.aartiScheduleJson, []);
  const sevaItems = safeJsonParse<SevaItemConfig[]>(setting?.sevaItemsJson, []);
  const volunteerRoles = safeJsonParse<string[]>(setting?.volunteerRolesJson, [
    "Sevadhari",
    "Annadan Lead",
    "Pooja & Decor Sevadhari",
    "Blood Camp Coordinator",
    "Vidya Sahayya Mentor",
    "Palkhi Crowd Sevadhari",
  ]);

  return {
    id: setting?.id ?? "default",
    siteTitle: setting?.siteTitle ?? "Shri Akkalkot Pratishthan",
    tagline: setting?.tagline ?? "सेवा हीच खरी भक्ती आहे...",
    orgName: setting?.orgName ?? "Shri Akkalkot Pratishthan",
    description:
      setting?.description ??
      "Official website of Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.",
    contactEmail: setting?.contactEmail ?? "info@akkalkotpratishthan.org",
    contactPhone: setting?.contactPhone ?? "+91 94212 34567",
    secondaryPhone: setting?.secondaryPhone ?? "+91 0233 123 4567",
    address: setting?.address ?? "Swami Samarth Math, Sangli, Maharashtra - 416416",
    logoUrl: setting?.logoUrl ?? "/images/temple-emblem.svg",
    faviconUrl: setting?.faviconUrl ?? "/images/temple-emblem.svg",
    primaryColor: setting?.primaryColor ?? "#B71C1C",
    secondaryColor: setting?.secondaryColor ?? "#F4B400",
    themeStyle: setting?.themeStyle ?? "Traditional",
    themeMode: setting?.themeMode ?? "Light Mode",
    layoutStyle: setting?.layoutStyle ?? "Modern",
    fontFamily: setting?.fontFamily ?? "Playfair + Poppins",
    headerStyle: setting?.headerStyle ?? "Style 1",
    footerStyle: setting?.footerStyle ?? "Style 1",
    enableOnlineDonations: setting?.enableOnlineDonations ?? true,
    enableVolunteerRegistration: setting?.enableVolunteerRegistration ?? true,
    enableEventRegistration: setting?.enableEventRegistration ?? true,
    showRecentEvents: setting?.showRecentEvents ?? true,
    showHomepageGallery: setting?.showHomepageGallery ?? true,
    allowAnonymousDonations: setting?.allowAnonymousDonations ?? true,
    darshanTimings,
    aartiSchedule,
    sevaItems,
    volunteerRoles,
    smtpHost: setting?.smtpHost ?? "",
    smtpPort: setting?.smtpPort ?? 587,
    smtpUser: setting?.smtpUser ?? "",
    smtpPasswordConfigured: Boolean(setting?.smtpPasswordEncrypted || process.env.SMTP_PASS),
    smtpEncryption: setting?.smtpEncryption ?? "TLS",
    enableEmailNotifications: setting?.enableEmailNotifications ?? true,
    autoSendDonationReceipt: setting?.autoSendDonationReceipt ?? true,
    twoFactorPolicy: setting?.twoFactorPolicy ?? false,
    sessionTimeoutMinutes: setting?.sessionTimeoutMinutes ?? 30,
    allowedIps: setting?.allowedIps ?? "",
    maintenanceMode: setting?.maintenanceMode ?? false,
    lastBackupAt: setting?.lastBackupAt?.toISOString() ?? null,
    seo: {
      metaTitle: seo?.metaTitle ?? "Shri Akkalkot Pratishthan | Swami Samarth Math, Sangli",
      metaDescription:
        seo?.metaDescription ??
        "Explore the divine legacy of Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.",
      keywords: seo?.keywords ?? "Akkalkot, Swami Samarth, Math, Sangli",
      analyticsId: seo?.analyticsId ?? "",
      enableSitemap: seo?.enableSitemap ?? true,
    },
  };
}

export async function getPublicNavigationMenus() {
  if (!process.env.DATABASE_URL) {
    return { headerMenu: [] as PublicMenuNode[], footerQuick: [], footerUseful: [] };
  }

  let rows: Awaited<ReturnType<typeof prisma.menu.findMany>> = [];
  let customPages: Awaited<ReturnType<typeof prisma.page.findMany>> = [];

  try {
    [rows, customPages] = await Promise.all([
      prisma.menu.findMany({
        where: { isVisible: true },
        orderBy: [{ sortOrder: "asc" }],
      }),
      prisma.page.findMany({
        where: { status: "PUBLISHED", showInMenu: true, deletedAt: null },
        orderBy: { menuOrder: "asc" },
      }),
    ]);
  } catch {
    return { headerMenu: [] as PublicMenuNode[], footerQuick: [], footerUseful: [] };
  }

  const headerParents = rows.filter((m) => m.location === "HEADER" && !m.parentId);
  const headerMenu: PublicMenuNode[] = headerParents.map((parent) => ({
    id: parent.id,
    label: parent.label,
    href: parent.href,
    openInNewTab: parent.openInNewTab,
    children: rows
      .filter((c) => c.parentId === parent.id)
      .map((c) => ({
        id: c.id,
        label: c.label,
        href: c.href,
        openInNewTab: c.openInNewTab,
      })),
  }));

  // Also include published CMS pages flagged showInMenu that aren't already in HEADER
  const existingHrefs = new Set(headerMenu.map((m) => m.href));

  for (const p of customPages) {
    const href = p.slug === "about-us" ? "/about" : `/pages/${p.slug}`;
    if (!existingHrefs.has(href) && p.slug !== "about-us") {
      headerMenu.push({
        id: `page-${p.id}`,
        label: p.title,
        href,
        openInNewTab: false,
        children: [],
      });
    }
  }

  const footerQuick = rows.filter((m) => m.location === "FOOTER_QUICK");
  const footerUseful = rows.filter((m) => m.location === "FOOTER_USEFUL");

  return { headerMenu, footerQuick, footerUseful };
}
