"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, UserCheck, LogIn } from "lucide-react";
import type { PublicMenuNode } from "@/lib/settings";
import { LotusGlyph, YoutubeIcon, InstagramIcon, FacebookIcon } from "@/components/shared/Ornamentals";

interface PublicHeaderProps {
  orgName: string;
  subTitle?: string;
  tagline?: string;
  logoUrl?: string;
  headerStyle?: string;
  menus: PublicMenuNode[];
  user?: { name: string; role: string } | null;
}

export function PublicHeader({
  orgName,
  subTitle = "Swami Samarth Math, Sangli",
  tagline = "भिऊ नकोस, मी तुझ्या पाठीशी आहे...",
  logoUrl = "/images/temple-emblem.svg",
  headerStyle = "Style 1",
  menus,
  user,
}: PublicHeaderProps) {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Slim Maroon Announcement Bar */}
      <div className="bg-gradient-to-r from-[#580000] via-[#7A0505] to-[#580000] text-[#FFF4DF] border-b border-[#F4B400]/30">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between text-xs sm:text-[13px]">
          <span className="font-marathi font-semibold tracking-wide text-[#FFF4DF] shrink-0">
            || श्री स्वामी समर्थ ||
          </span>
          <span className="font-marathi font-medium text-[#FFD56B] text-center truncate px-2">
            “{tagline}”
          </span>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={user ? (user.role === "DEVOTEE" ? "/my-donations" : "/admin") : "/login"}
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#FFE8B3] hover:text-white pr-2 border-r border-[#F4B400]/30 transition-colors"
            >
              {user ? <UserCheck className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
              <span>{user ? (user.role === "DEVOTEE" ? user.name : "Admin Panel") : "Login"}</span>
            </Link>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="text-[#FFF4DF]/90 hover:text-[#F4B400] transition-colors"
            >
              <YoutubeIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="text-[#FFF4DF]/90 hover:text-[#F4B400] transition-colors"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="text-[#FFF4DF]/90 hover:text-[#F4B400] transition-colors"
            >
              <FacebookIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Warm Ivory Navigation Bar */}
      <div
        ref={navRef}
        className={`backdrop-blur-md border-b border-[#E5C17B] transition-shadow ${
          headerStyle === "Style 2" ? "bg-[#FBEAD0]/95" : "bg-[#FFF9EE]/95"
        } ${scrolled ? "shadow-md" : "shadow-sm"}`}
      >
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-[68px] flex items-center justify-between gap-2 sm:gap-3">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-gradient-to-b from-[#7A0909] to-[#4F0000] p-1.5 border-2 border-[#E5AF3E] shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
              <img src={logoUrl} alt={orgName} className="w-full h-full object-contain" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block font-devotional font-bold text-[#650000] text-[13px] sm:text-base tracking-tight truncate">
                {orgName}
              </span>
              <span className="block text-[10.5px] sm:text-xs font-medium text-[#7B4022] truncate">
                {subTitle}
              </span>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {menus.map((item) => {
              const active = isActive(item.href);
              const hasChildren = item.children && item.children.length > 0;
              const isOpen = openDropdown === item.id;

              return (
                <div
                  key={item.id}
                  className="relative shrink-0"
                  onMouseEnter={() => hasChildren && setOpenDropdown(item.id)}
                  onMouseLeave={() => hasChildren && setOpenDropdown(null)}
                >
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      className={`px-2 py-2 rounded-lg text-[12px] xl:text-[13px] font-medium whitespace-nowrap inline-flex items-center gap-1 transition-colors ${
                        active
                          ? "text-[#8B0000] font-semibold bg-[#FBEBD0]"
                          : "text-[#4A1C12] hover:text-[#8B0000] hover:bg-[#FFF1D6]"
                      }`}
                    >
                      <span>{item.label}</span>
                    </Link>
                    {hasChildren && (
                      <button
                        type="button"
                        aria-label={`Toggle ${item.label} menu`}
                        aria-expanded={isOpen}
                        onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                        className="p-1 -ml-1.5 text-[#7A3B1E] hover:text-[#8B0000]"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </div>

                  {hasChildren && isOpen && (
                    <div className="absolute left-0 top-full pt-1.5 w-56 z-50">
                      <div className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] shadow-xl py-1.5 overflow-hidden">
                        {item.children.map((child) => (
                          <Link
                            key={child.id}
                            href={child.href}
                            target={child.openInNewTab ? "_blank" : undefined}
                            onClick={() => setOpenDropdown(null)}
                            className="block px-4 py-2 text-[13px] text-[#4A1C12] hover:bg-[#8B0000] hover:text-[#FFF4DF] transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/donate"
              className="btn-maroon px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2"
            >
              <LotusGlyph className="w-3.5 h-3 sm:w-4 sm:h-3.5" variant="gold" />
              <span>Donate</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#E2BA6F] bg-[#FFF4DF] text-[#650000] hover:bg-[#FBE8C8]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5C17B] bg-[#FFF8EB] px-4 py-4 max-h-[75vh] overflow-y-auto">
            <div className="flex flex-col gap-1">
              {menus.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const expanded = mobileExpanded === item.id;
                return (
                  <div key={item.id} className="border-b border-[#EBD3A3]/60 pb-1">
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`py-2 px-2 text-sm font-medium flex-1 ${
                          isActive(item.href) ? "text-[#8B0000] font-semibold" : "text-[#4A1C12]"
                        }`}
                      >
                        {item.label}
                      </Link>
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={() => setMobileExpanded(expanded ? null : item.id)}
                          aria-label={`Expand ${item.label}`}
                          className="p-2 text-[#7A3B1E]"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                          />
                        </button>
                      )}
                    </div>
                    {hasChildren && expanded && (
                      <div className="pl-4 pb-2 flex flex-col gap-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.id}
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className="py-1.5 px-2 text-xs text-[#6E4736] hover:text-[#8B0000] rounded"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="pt-3 flex items-center gap-2">
                <Link
                  href={user ? (user.role === "DEVOTEE" ? "/my-donations" : "/admin") : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="btn-cream flex-1 py-2 rounded-lg text-center text-sm font-semibold"
                >
                  {user ? (user.role === "DEVOTEE" ? "My Donations" : "Admin Dashboard") : "Sign In / Register"}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
