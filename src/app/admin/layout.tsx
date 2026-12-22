import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser, userCanAccessAdmin } from "@/lib/auth";
import { getSiteSettingsSafe } from "@/lib/settings";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }
  if (!userCanAccessAdmin(user)) {
    redirect("/my-donations");
  }

  const settings = await getSiteSettingsSafe();

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        roleDisplayName: user.role.displayName,
        roleName: user.role.name,
        permissions: user.permissions,
      }}
      orgName={settings.orgName}
      logoUrl={settings.logoUrl || "/images/temple-emblem.svg"}
    >
      {children}
    </AdminShell>
  );
}
