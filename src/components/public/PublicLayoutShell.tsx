import React from "react";
import Link from "next/link";
import { getPublicNavigationMenus, getSiteSettingsSafe } from "@/lib/settings";
import { getSessionUser } from "@/lib/auth";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { LotusGlyph } from "@/components/shared/Ornamentals";

export async function PublicLayoutShell({ children }: { children: React.ReactNode }) {
  const [settings, menus, user] = await Promise.all([
    getSiteSettingsSafe(),
    getPublicNavigationMenus(),
    getSessionUser(),
  ]);

  const isAdmin = Boolean(user && user.role.name !== "DEVOTEE");

  if (settings.maintenanceMode && !isAdmin) {
    return (
      <div className="min-h-screen devotional-body-bg flex items-center justify-center p-6">
        <div className="devotional-card max-w-lg w-full p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#650000] p-3 border-2 border-[#F4B400] mb-4">
            <img src={settings.logoUrl || "/images/temple-emblem.svg"} alt={settings.orgName} />
          </div>
          <p className="font-marathi text-base font-semibold text-[#8B0000]">|| श्री स्वामी समर्थ ||</p>
          <h1 className="font-devotional text-2xl font-bold text-[#650000] mt-2">
            Scheduled Website Seva & Maintenance
          </h1>
          <p className="text-sm text-[#6E4736] mt-3 leading-relaxed">
            Our temple digital portal is undergoing brief devotional maintenance. Daily Darshan & Aarti at{" "}
            <strong>{settings.address}</strong> continue as scheduled.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/login" className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2">
              <LotusGlyph className="w-4 h-3.5" variant="gold" />
              <span>Admin Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {settings.maintenanceMode && isAdmin && (
        <div className="bg-[#F4B400] text-[#4A0000] text-xs font-semibold text-center py-1 px-4">
          Maintenance Mode is active — visible only to Administrators.{" "}
          <Link href="/admin/settings" className="underline ml-1">
            Manage in Settings
          </Link>
        </div>
      )}
      <PublicHeader
        orgName={settings.orgName}
        tagline={settings.tagline}
        logoUrl={settings.logoUrl || "/images/temple-emblem.svg"}
        headerStyle={settings.headerStyle}
        menus={menus.headerMenu}
        user={user ? { name: user.name, role: user.role.name } : null}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter
        orgName={settings.orgName}
        address={settings.address}
        contactEmail={settings.contactEmail}
        contactPhone={settings.contactPhone}
        logoUrl={settings.logoUrl || "/images/temple-emblem.svg"}
        quickLinks={menus.footerQuick}
        usefulLinks={menus.footerUseful}
      />
    </div>
  );
}
