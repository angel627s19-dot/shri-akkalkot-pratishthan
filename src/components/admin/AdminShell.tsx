"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileText,
  Calendar,
  HandHeart,
  Users,
  Images,
  UserCog,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Bell,
  ChevronDown,
  ExternalLink,
  CheckCheck,
  X,
} from "lucide-react";
import { LotusGlyph } from "@/components/shared/Ornamentals";
import { useToast } from "@/components/shared/ToastProvider";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  roleDisplayName: string;
  roleName: string;
  permissions: string[];
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export function AdminShell({
  user,
  orgName,
  logoUrl,
  children,
}: {
  user: AdminUser;
  orgName: string;
  logoUrl: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notifications");
      if (res.ok) {
        const data = (await res.json()) as {
          notifications: NotificationItem[];
          unreadCount: number;
        };
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch {
      // ignore transient poll error
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    showToast("Logged out successfully", "info");
    router.push("/login");
    router.refresh();
  };

  const hasPerm = (perm?: string) => {
    if (!perm) return true;
    if (user.roleName === "SUPER_ADMIN") return true;
    return user.permissions.includes(perm);
  };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: <Home className="w-4 h-4" />, perm: "dashboard.view" },
    { label: "Manage Pages", href: "/admin/pages", icon: <FileText className="w-4 h-4" />, perm: "pages.manage" },
    { label: "Events & Utsav", href: "/admin/events", icon: <Calendar className="w-4 h-4" />, perm: "events.manage" },
    { label: "Donations", href: "/admin/donations", icon: <HandHeart className="w-4 h-4" />, perm: "donations.view" },
    { label: "Sevabhav", href: "/admin/sevabhav", icon: <Users className="w-4 h-4" />, perm: "volunteers.manage" },
    { label: "Gallery", href: "/admin/gallery", icon: <Images className="w-4 h-4" />, perm: "gallery.manage" },
    { label: "Users", href: "/admin/users", icon: <UserCog className="w-4 h-4" />, perm: "users.manage" },
    { label: "Reports", href: "/admin/reports", icon: <BarChart3 className="w-4 h-4" />, perm: "reports.view" },
    { label: "Settings", href: "/admin/settings", icon: <Settings className="w-4 h-4" />, perm: "settings.manage" },
  ].filter((item) => hasPerm(item.perm));

  const isNavActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const breadcrumbLabel =
    navItems.find((i) => isNavActive(i.href))?.label || "Admin Panel";

  const sidebarContent = (
    <div className="flex flex-col h-full text-[#FFF4DF]">
      {/* Brand Block */}
      <div className="p-3 text-center border-b border-[#F4B400]/25">
        <Link href="/admin" className="inline-flex flex-col items-center gap-1">
          <div className="w-12 h-12 rounded-2xl bg-[#4D0000] border border-[#F4B400]/50 p-1.5 shadow-md">
            <img src={logoUrl} alt={orgName} className="w-full h-full object-contain" />
          </div>
          {!collapsed && (
            <>
              <span className="font-devotional font-bold text-sm text-[#FFF8EB] leading-tight mt-0.5">
                {orgName}
              </span>
              <span className="text-[10px] text-[#FFD77A]">Swami Samarth Math, Sangli</span>
            </>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 px-2.5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = isNavActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-[#F49D1A] to-[#D97706] text-white font-semibold shadow-md"
                  : "text-[#FCE4B3] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#FCE4B3] hover:bg-white/10 hover:text-white transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </nav>

      {/* Bottom Devotional Box matching Images 9-15 */}
      {!collapsed && (
        <div className="p-2.5">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#690707] to-[#4A0000] border border-[#F4B400]/45 p-2.5 text-center">
            <img
              src="/images/temple-emblem.svg"
              alt=""
              aria-hidden="true"
              className="w-12 h-12 mx-auto opacity-20 -mb-2 pointer-events-none"
            />
            <p className="relative z-10 font-marathi text-xs font-semibold text-[#FFD77A]">
              || श्री स्वामी समर्थ ||
            </p>
            <p className="relative z-10 font-marathi text-[10.5px] text-[#FCE4B3]/90 mt-1 leading-relaxed">
              “भक्ती, सेवा आणि सद्वर्तनाचा मार्ग हाच आमचा ध्येय आहे...”
            </p>
            <div className="relative z-10 mt-1.5 flex justify-center">
              <LotusGlyph className="w-5 h-3.5" variant="gold" />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FDF2DC] overflow-x-hidden w-full max-w-full">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 admin-sidebar-bg border-r border-[#F4B400]/30 transition-all duration-200 ${
          collapsed ? "w-20" : "w-60"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 admin-sidebar-bg h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute top-3 right-3 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar matching Images 9-15 */}
        <header className="sticky top-0 z-30 relative overflow-hidden bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E5C17B] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <img
            src="/images/temple-exterior.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.08]"
          />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileOpen(true);
                else setCollapsed((c) => !c);
              }}
              aria-label="Toggle sidebar"
              className="p-2 rounded-lg border border-[#E2BA6F] bg-[#FFF4DF] text-[#650000] hover:bg-[#FBE8C8]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-devotional font-bold text-base sm:text-lg text-[#650000] truncate">
                  Welcome, {user.name} 🙏
                </span>
              </div>
              <p className="text-[11px] text-[#7A3B1E] truncate">
                {orgName} Admin Panel • <span className="font-semibold">{breadcrumbLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#650000] bg-[#FFF4DF] hover:bg-[#FBE8C8] border border-[#E2BA6F] px-3 py-1.5 rounded-full"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Website</span>
            </Link>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-full bg-[#FFF4DF] border border-[#E2BA6F] text-[#650000] hover:bg-[#FBE8C8]"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B71C1C] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#FFFDF8] border border-[#DFB668] shadow-xl overflow-hidden z-50">
                  <div className="admin-header-strip px-4 py-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold">Notifications ({unreadCount})</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] text-[#FFD77A] hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F0D7A6]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#6E4736] text-center">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.linkUrl || "/admin"}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-2.5 hover:bg-[#FFF4DF] ${
                            !n.isRead ? "bg-[#FFF8EB]" : ""
                          }`}
                        >
                          <p className="text-xs font-bold text-[#650000]">{n.title}</p>
                          <p className="text-[11px] text-[#6E4736] mt-0.5">{n.message}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full bg-[#FFF4DF] border border-[#E2BA6F] pl-1 pr-3 py-1 hover:bg-[#FBE8C8]"
              >
                <span className="w-7 h-7 rounded-full bg-[#7D0808] text-[#FFF4DF] text-xs font-bold flex items-center justify-center">
                  {initials || "AD"}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-[#650000]">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7A3B1E]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#FFFDF8] border border-[#DFB668] shadow-xl py-1.5 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-[#F0D7A6]">
                    <p className="font-bold text-[#650000]">{user.name}</p>
                    <p className="text-[11px] text-[#7A3B1E]">{user.roleDisplayName}</p>
                  </div>
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-4 py-2 text-[#4A1C12] hover:bg-[#FFF4DF]"
                  >
                    Settings &amp; Security
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-[#8B0000] font-semibold hover:bg-[#FFF4DF]"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Admin Body */}
        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Admin Footer Strip matching Images 9-15 */}
        <footer className="bg-gradient-to-r from-[#580000] via-[#7A0505] to-[#580000] text-[#FFF4DF] px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] border-t border-[#F4B400]/40">
          <span className="inline-flex items-center gap-2 text-center sm:text-left">
            <LotusGlyph className="w-4 h-3 shrink-0" variant="gold" />
            <span>© {new Date().getFullYear()} {orgName} Swami Samarth Math, Sangli. All Rights Reserved.</span>
          </span>
          <span className="font-marathi text-[#FFD77A] whitespace-nowrap shrink-0">|| श्री स्वामी समर्थ ||</span>
          <span className="whitespace-nowrap shrink-0">Designed with devotion ❤️</span>
        </footer>
      </div>
    </div>
  );
}
