"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Settings,
  Palette,
  Mail,
  Search as SearchIcon,
  Shield,
  Info,
  Sliders,
  Wrench,
  Save,
  Upload,
  Send,
  Database,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  Lock,
  Loader2,
  MessageSquare,
  X,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { useToast } from "@/components/shared/ToastProvider";

interface DarshanItem {
  id: string;
  title: string;
  marathiTitle: string;
  timeRange: string;
  notes: string;
}

interface AartiItem {
  id: string;
  name: string;
  marathiName: string;
  time: string;
  description: string;
}

interface SevaItemConfig {
  slug: string;
  title: string;
  marathiTitle: string;
  shortDesc: string;
  fullDesc: string;
  badgeText: string;
  benefits: string[];
}

interface ContactMsg {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  adminReply?: string | null;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"core" | "timings" | "messages">("core");
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  const [siteTitle, setSiteTitle] = useState("Shri Akkalkot Pratishthan");
  const [tagline, setTagline] = useState("सेवा हीच खरी भक्ती आहे...");
  const [orgName, setOrgName] = useState("Shri Akkalkot Pratishthan");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");

  const [primaryColor, setPrimaryColor] = useState("#B71C1C");
  const [secondaryColor, setSecondaryColor] = useState("#F4B400");
  const [themeStyle, setThemeStyle] = useState("Traditional");
  const [themeMode, setThemeMode] = useState("Light Mode");
  const [layoutStyle, setLayoutStyle] = useState("Modern");
  const [fontFamily, setFontFamily] = useState("Playfair + Poppins");
  const [headerStyle, setHeaderStyle] = useState("Style 1");
  const [footerStyle, setFooterStyle] = useState("Style 1");
  const [logoUrl, setLogoUrl] = useState("/images/temple-emblem.svg");
  const [faviconUrl, setFaviconUrl] = useState("/images/temple-emblem.svg");

  const [enableOnlineDonations, setEnableOnlineDonations] = useState(true);
  const [enableVolunteerRegistration, setEnableVolunteerRegistration] = useState(true);
  const [enableEventRegistration, setEnableEventRegistration] = useState(true);
  const [showRecentEvents, setShowRecentEvents] = useState(true);
  const [showHomepageGallery, setShowHomepageGallery] = useState(true);
  const [allowAnonymousDonations, setAllowAnonymousDonations] = useState(true);

  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [smtpPasswordConfigured, setSmtpPasswordConfigured] = useState(false);
  const [smtpEncryption, setSmtpEncryption] = useState("TLS");
  const [enableEmailNotifications, setEnableEmailNotifications] = useState(true);
  const [autoSendDonationReceipt, setAutoSendDonationReceipt] = useState(true);

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [analyticsId, setAnalyticsId] = useState("");
  const [enableSitemap, setEnableSitemap] = useState(true);

  const [twoFactorPolicy, setTwoFactorPolicy] = useState(false);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(30);
  const [allowedIps, setAllowedIps] = useState("");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const [darshanTimings, setDarshanTimings] = useState<DarshanItem[]>([]);
  const [aartiSchedule, setAartiSchedule] = useState<AartiItem[]>([]);
  const [sevaItems, setSevaItems] = useState<SevaItemConfig[]>([]);
  const [replyTarget, setReplyTarget] = useState<ContactMsg | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const [systemInfo, setSystemInfo] = useState<{
    cmsVersion: string;
    runtimeVersion: string;
    databaseEngine: string;
    uptimeSeconds: number;
    lastBackupAt: string | null;
    razorpayConfigured: boolean;
    cloudinaryConfigured: boolean;
  } | null>(null);

  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [pwdModal, setPwdModal] = useState(false);
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, mRes] = await Promise.all([
        fetch("/api/admin/settings"),
        fetch("/api/admin/contact-messages"),
      ]);
      if (sRes.ok) {
        const data = (await sRes.json()) as {
          settings: Record<string, unknown> & {
            darshanTimings: DarshanItem[];
            aartiSchedule: AartiItem[];
            sevaItems?: SevaItemConfig[];
            seo: {
              metaTitle: string;
              metaDescription: string;
              keywords: string;
              analyticsId: string;
              enableSitemap: boolean;
            };
          };
          systemInfo: typeof systemInfo;
        };
        const s = data.settings;
        setSiteTitle(String(s.siteTitle || ""));
        setTagline(String(s.tagline || ""));
        setOrgName(String(s.orgName || ""));
        setDescription(String(s.description || ""));
        setContactEmail(String(s.contactEmail || ""));
        setContactPhone(String(s.contactPhone || ""));
        setAddress(String(s.address || ""));
        setPrimaryColor(String(s.primaryColor || "#B71C1C"));
        setSecondaryColor(String(s.secondaryColor || "#F4B400"));
        setThemeStyle(String(s.themeStyle || "Traditional"));
        setThemeMode(String(s.themeMode || "Light Mode"));
        setLayoutStyle(String(s.layoutStyle || "Modern"));
        setFontFamily(String(s.fontFamily || "Playfair + Poppins"));
        setHeaderStyle(String(s.headerStyle || "Style 1"));
        setFooterStyle(String(s.footerStyle || "Style 1"));
        setLogoUrl(String(s.logoUrl || "/images/temple-emblem.svg"));
        setFaviconUrl(String(s.faviconUrl || "/images/temple-emblem.svg"));
        setEnableOnlineDonations(Boolean(s.enableOnlineDonations));
        setEnableVolunteerRegistration(Boolean(s.enableVolunteerRegistration));
        setEnableEventRegistration(Boolean(s.enableEventRegistration));
        setShowRecentEvents(Boolean(s.showRecentEvents));
        setShowHomepageGallery(Boolean(s.showHomepageGallery));
        setAllowAnonymousDonations(Boolean(s.allowAnonymousDonations));
        setSmtpHost(String(s.smtpHost || ""));
        setSmtpPort(Number(s.smtpPort || 587));
        setSmtpUser(String(s.smtpUser || ""));
        setSmtpPasswordConfigured(Boolean(s.smtpPasswordConfigured));
        setSmtpEncryption(String(s.smtpEncryption || "TLS"));
        setEnableEmailNotifications(Boolean(s.enableEmailNotifications));
        setAutoSendDonationReceipt(Boolean(s.autoSendDonationReceipt));
        setMetaTitle(s.seo.metaTitle);
        setMetaDescription(s.seo.metaDescription);
        setKeywords(s.seo.keywords);
        setAnalyticsId(s.seo.analyticsId);
        setEnableSitemap(s.seo.enableSitemap);
        setTwoFactorPolicy(Boolean(s.twoFactorPolicy));
        setSessionTimeoutMinutes(Number(s.sessionTimeoutMinutes || 30));
        setAllowedIps(String(s.allowedIps || ""));
        setMaintenanceMode(Boolean(s.maintenanceMode));
        setDarshanTimings(s.darshanTimings || []);
        setAartiSchedule(s.aartiSchedule || []);
        setSevaItems(s.sevaItems || []);
        setSystemInfo(data.systemInfo);
      }
      if (mRes.ok) {
        const mData = (await mRes.json()) as { messages: ContactMsg[] };
        setMessages(mData.messages);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const savePayload = async (section: string, payload: Record<string, unknown>) => {
    setSavingSection(section);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        showToast("Failed to save settings", "error");
      } else {
        showToast(`${section} saved and persisted!`, "success");
        loadSettings();
      }
    } finally {
      setSavingSection(null);
    }
  };

  const handleTestEmail = async () => {
    setSavingSection("test-email");
    try {
      const res = await fetch("/api/admin/settings/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: contactEmail }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) showToast(data.error || "Test email failed", "error");
      else showToast(data.message || "Test email sent!", "success");
    } finally {
      setSavingSection(null);
    }
  };

  const handleSystemTool = async (action: "CLEAR_CACHE" | "CLEANUP_DATA") => {
    const res = await fetch("/api/admin/settings/system-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = (await res.json()) as { message?: string };
    if (res.ok) showToast(d.message || "Completed!", "success");
  };

  const handleBackupDownload = async () => {
    const res = await fetch("/api/admin/settings/backup", { method: "POST" });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sap-sangli-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Database backup downloaded!", "success");
      loadSettings();
    }
  };

  const handleUploadBrandAsset = async (file: File, target: "logoUrl" | "faviconUrl") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "branding");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = (await res.json()) as { url?: string; error?: string };
    if (res.ok && d.url) {
      if (target === "logoUrl") setLogoUrl(d.url);
      else setFaviconUrl(d.url);
      showToast("Asset uploaded — click Save Appearance to persist!", "success");
    } else {
      showToast(d.error || "Upload failed", "error");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    if (res.ok) {
      showToast(d.message || "Password updated", "success");
      setPwdModal(false);
      setCurPwd("");
      setNewPwd("");
    } else {
      showToast(d.error || "Password change failed", "error");
    }
  };

  const markMessageStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/contact-messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Message marked ${status}`, "success");
      loadSettings();
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <AdminSubBanner
          title="Settings"
          subtitle="Configure website settings, appearance, email, SEO, and security"
          icon={<Settings className="w-6 h-6" />}
        />
        <div className="devotional-card p-10 text-center text-sm text-[#6E4736]">
          Loading system configuration...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Settings"
        subtitle="Configure website settings, appearance, Darshan timings, and system tools"
        icon={<Settings className="w-6 h-6" />}
      />

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "core", label: "General & System Settings", icon: <Settings className="w-4 h-4" /> },
          { id: "timings", label: "Darshan, Aarti & Seva", icon: <Clock className="w-4 h-4" /> },
          { id: "messages", label: `Contact Inquiries (${messages.length})`, icon: <MessageSquare className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as "core" | "timings" | "messages")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 border ${
              activeTab === t.id
                ? "bg-[#7D0808] text-white border-[#7D0808]"
                : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {activeTab === "core" && (
        <div className="space-y-5">
          {/* Top Grid matching Images 9 & 12: General + Appearance + Features */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 1. General Settings */}
            <div className="lg:col-span-4 devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Settings className="w-4 h-4 text-[#F4B400]" />
                <span>General Settings</span>
              </div>
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Website Title *</label>
                  <input
                    type="text"
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Tagline</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 font-marathi"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Organization Name</label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Contact Email *</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Contact Phone *</label>
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  disabled={savingSection === "General Settings"}
                  onClick={() =>
                    savePayload("General Settings", {
                      siteTitle,
                      tagline,
                      orgName,
                      description,
                      contactEmail,
                      contactPhone,
                      address,
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save General Settings</span>
                </button>
              </div>
            </div>

            {/* 2. Website Appearance + Live Preview */}
            <div className="lg:col-span-4 devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Palette className="w-4 h-4 text-[#F4B400]" />
                <span>Website Appearance</span>
              </div>
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Primary Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-8 h-8 rounded border border-[#E2BA6F]"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Secondary Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="w-8 h-8 rounded border border-[#E2BA6F]"
                      />
                      <input
                        type="text"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Theme Style</label>
                    <select
                      value={themeStyle}
                      onChange={(e) => setThemeStyle(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Traditional">Traditional</option>
                      <option value="Heritage">Heritage</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Theme Mode</label>
                    <select
                      value={themeMode}
                      onChange={(e) => setThemeMode(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Light Mode">Light Mode</option>
                      <option value="Warm Ivory">Warm Ivory</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Font Family</label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Playfair + Poppins">Playfair + Poppins</option>
                      <option value="Poppins">Poppins</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Layout Style</label>
                    <select
                      value={layoutStyle}
                      onChange={(e) => setLayoutStyle(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Modern">Modern</option>
                      <option value="Classic">Classic</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Header Style</label>
                    <select
                      value={headerStyle}
                      onChange={(e) => setHeaderStyle(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Style 1">Style 1 (Classic)</option>
                      <option value="Style 2">Style 2 (Centered Compact)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Footer Style</label>
                    <select
                      value={footerStyle}
                      onChange={(e) => setFooterStyle(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1.5"
                    >
                      <option value="Style 1">Style 1 (Full Wave)</option>
                      <option value="Style 2">Style 2 (Compact)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 items-center pt-1">
                  <div className="flex items-center gap-2">
                    <img src={logoUrl} alt="Logo" className="w-9 h-9 rounded-lg bg-[#650000] p-1 object-contain" />
                    <label className="btn-cream px-2.5 py-1 rounded-lg cursor-pointer text-[11px] font-semibold">
                      Change Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadBrandAsset(f, "logoUrl");
                        }}
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <img src={faviconUrl} alt="Favicon" className="w-8 h-8 rounded bg-[#FFFDF8] border border-[#E2BA6F] p-1 object-contain" />
                    <label className="btn-cream px-2.5 py-1 rounded-lg cursor-pointer text-[11px] font-semibold">
                      Favicon
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadBrandAsset(f, "faviconUrl");
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Live Header Preview Bar matching Image 12 */}
                <div className="pt-1">
                  <p className="font-bold text-[#650000] mb-1">Preview</p>
                  <div
                    className="rounded-lg px-3 py-2 flex items-center justify-between text-[#FFF4DF] text-[10px]"
                    style={{ background: `linear-gradient(90deg, ${primaryColor}, #5B0000)` }}
                  >
                    <span className="font-devotional font-bold truncate">{orgName}</span>
                    <span className="text-[#FFD77A] shrink-0">Home • Events • Donate</span>
                  </div>
                </div>
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() =>
                    savePayload("Appearance Settings", {
                      primaryColor,
                      secondaryColor,
                      themeStyle,
                      themeMode,
                      layoutStyle,
                      fontFamily,
                      headerStyle,
                      footerStyle,
                      logoUrl,
                      faviconUrl,
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Save Appearance</span>
                </button>
              </div>
            </div>

            {/* 3. Email & Notifications Settings */}
            <div className="lg:col-span-4 devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Mail className="w-4 h-4 text-[#F4B400]" />
                <span>Email &amp; Notifications</span>
              </div>
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="font-bold text-[#650000] block mb-1">SMTP Host</label>
                    <input
                      type="text"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      placeholder="smtp.gmail.com"
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Port</label>
                    <input
                      type="number"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(Number(e.target.value) || 587)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">SMTP Username</label>
                  <input
                    type="text"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="info@akkalkotpratishthan.org"
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">
                      SMTP Password {smtpPasswordConfigured ? "(Configured)" : ""}
                    </label>
                    <input
                      type="password"
                      value={smtpPassword}
                      onChange={(e) => setSmtpPassword(e.target.value)}
                      placeholder={smtpPasswordConfigured ? "••••••••••••" : "Enter SMTP secret"}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#650000] block mb-1">Encryption</label>
                    <select
                      value={smtpEncryption}
                      onChange={(e) => setSmtpEncryption(e.target.value)}
                      className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5"
                    >
                      <option value="TLS">TLS</option>
                      <option value="SSL">SSL</option>
                      <option value="NONE">None</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableEmailNotifications}
                    onChange={(e) => setEnableEmailNotifications(e.target.checked)}
                    className="accent-[#8B0000]"
                  />
                  <span>Enable Email Notifications</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSendDonationReceipt}
                    onChange={(e) => setAutoSendDonationReceipt(e.target.checked)}
                    className="accent-[#8B0000]"
                  />
                  <span>Send Donation Receipt Automatically</span>
                </label>

                <button
                  type="button"
                  onClick={handleTestEmail}
                  className="btn-cream w-full py-1.5 rounded-lg font-semibold inline-flex items-center justify-center gap-1.5 mt-1"
                >
                  <Send className="w-3.5 h-3.5 text-[#8B0000]" />
                  <span>Send Test Email</span>
                </button>
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() =>
                    savePayload("Email Settings", {
                      smtpHost,
                      smtpPort,
                      smtpUser,
                      smtpPassword,
                      smtpEncryption,
                      enableEmailNotifications,
                      autoSendDonationReceipt,
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Email Settings</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Row: Features Management, SEO Settings, Security Settings, System Tools & Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {/* Features Management matching Image 12 */}
            <div className="devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Sliders className="w-4 h-4 text-[#F4B400]" />
                <span>Features Management</span>
              </div>
              <div className="p-4 space-y-3 text-xs flex-1">
                {[
                  { label: "Enable Online Donations", val: enableOnlineDonations, set: setEnableOnlineDonations },
                  { label: "Enable Volunteer Registration", val: enableVolunteerRegistration, set: setEnableVolunteerRegistration },
                  { label: "Enable Event Registration", val: enableEventRegistration, set: setEnableEventRegistration },
                  { label: "Show Recent Events Section", val: showRecentEvents, set: setShowRecentEvents },
                  { label: "Show Gallery on Homepage", val: showHomepageGallery, set: setShowHomepageGallery },
                  { label: "Allow Anonymous Donations", val: allowAnonymousDonations, set: setAllowAnonymousDonations },
                  { label: "Maintenance Mode", val: maintenanceMode, set: setMaintenanceMode },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#4A1C12]">{item.label}</span>
                    <button
                      type="button"
                      onClick={() => item.set(!item.val)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                        item.val ? "bg-emerald-600" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          item.val ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() =>
                    savePayload("Features Management", {
                      enableOnlineDonations,
                      enableVolunteerRegistration,
                      enableEventRegistration,
                      showRecentEvents,
                      showHomepageGallery,
                      allowAnonymousDonations,
                      maintenanceMode,
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold"
                >
                  Save Feature Toggles
                </button>
              </div>
            </div>

            {/* SEO Settings matching Image 9 */}
            <div className="devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <SearchIcon className="w-4 h-4 text-[#F4B400]" />
                <span>SEO Settings</span>
              </div>
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Meta Title</label>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Meta Description</label>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Keywords</label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">Google Analytics ID</label>
                  <input
                    type="text"
                    value={analyticsId}
                    onChange={(e) => setAnalyticsId(e.target.value)}
                    placeholder="G-XXXXXXXXXX"
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-[#650000]">Enable Sitemap (/sitemap.xml)</span>
                  <button
                    type="button"
                    onClick={() => setEnableSitemap(!enableSitemap)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      enableSitemap ? "bg-[#7D0808] text-white" : "bg-stone-300 text-stone-700"
                    }`}
                  >
                    {enableSitemap ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() =>
                    savePayload("SEO Settings", {
                      seo: { metaTitle, metaDescription, keywords, analyticsId, enableSitemap },
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold"
                >
                  Save SEO Settings
                </button>
              </div>
            </div>

            {/* Security Settings matching Image 9 */}
            <div className="devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Shield className="w-4 h-4 text-[#F4B400]" />
                <span>Security Settings</span>
              </div>
              <div className="p-4 space-y-3 text-xs flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#650000]">Account Password</span>
                  <button
                    type="button"
                    onClick={() => setPwdModal(true)}
                    className="btn-cream px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#8B0000]" />
                    <span>Change Password</span>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#650000]">Two-Factor Policy</span>
                  <button
                    type="button"
                    onClick={() => setTwoFactorPolicy(!twoFactorPolicy)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      twoFactorPolicy ? "bg-emerald-600 text-white" : "bg-stone-300 text-stone-700"
                    }`}
                  >
                    {twoFactorPolicy ? "ON" : "OFF"}
                  </button>
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">
                    Login Session Timeout
                  </label>
                  <select
                    value={sessionTimeoutMinutes}
                    onChange={(e) => setSessionTimeoutMinutes(Number(e.target.value))}
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={60}>1 Hour</option>
                    <option value={240}>4 Hours</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#650000] block mb-1">
                    Allowed Admin IPs (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={allowedIps}
                    onChange={(e) => setAllowedIps(e.target.value)}
                    placeholder="Comma or newline separated IPs (leave blank to allow all)"
                    className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
              </div>
              <div className="p-3.5 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() =>
                    savePayload("Security Settings", {
                      twoFactorPolicy,
                      sessionTimeoutMinutes,
                      allowedIps,
                    })
                  }
                  className="btn-maroon w-full py-2 rounded-xl text-xs font-bold"
                >
                  Save Security Settings
                </button>
              </div>
            </div>

            {/* System Tools & System Information matching Images 9 & 12 */}
            <div className="devotional-card overflow-hidden flex flex-col">
              <div className="admin-header-strip px-4 py-2.5 flex items-center gap-2 text-sm font-bold">
                <Wrench className="w-4 h-4 text-[#F4B400]" />
                <span>System Tools &amp; Info</span>
              </div>
              <div className="p-4 space-y-2.5 text-xs flex-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleBackupDownload}
                    className="btn-cream p-2.5 rounded-xl text-center space-y-1"
                  >
                    <Database className="w-4 h-4 text-[#8B0000] mx-auto" />
                    <span className="block font-bold">Backup DB</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSystemTool("CLEAR_CACHE")}
                    className="btn-cream p-2.5 rounded-xl text-center space-y-1"
                  >
                    <RefreshCw className="w-4 h-4 text-[#8B0000] mx-auto" />
                    <span className="block font-bold">Clear Cache</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleSystemTool("CLEANUP_DATA")}
                  className="btn-cream w-full py-2 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#8B0000]" />
                  <span>Cleanup Expired Sessions</span>
                </button>

                <div className="pt-2 border-t border-[#E6C78A] space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#650000]">CMS Version:</span>
                    <span>{systemInfo?.cmsVersion || "v1.0.0"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#650000]">Runtime:</span>
                    <span>{systemInfo?.runtimeVersion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#650000]">Database:</span>
                    <span>{systemInfo?.databaseEngine}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#650000]">Razorpay Keys:</span>
                    <span>{systemInfo?.razorpayConfigured ? "Configured" : "Not Set"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#650000]">Last Backup:</span>
                    <span>
                      {systemInfo?.lastBackupAt
                        ? new Date(systemInfo.lastBackupAt).toLocaleDateString("en-IN")
                        : "Never"}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 p-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-[11px] font-semibold">
                    All Core Systems Operational
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Darshan & Aarti Timings Dynamic Editor */}
      {activeTab === "timings" && (
        <div className="devotional-card p-6 space-y-6">
          <div>
            <h3 className="font-devotional text-xl font-bold text-[#650000] mb-3">
              Daily Darshan Timings (Live on Public Website)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {darshanTimings.map((slot, idx) => (
                <div key={slot.id} className="devotional-card-soft p-4 space-y-2 text-xs">
                  <input
                    type="text"
                    value={slot.title}
                    onChange={(e) => {
                      const next = [...darshanTimings];
                      next[idx] = { ...slot, title: e.target.value };
                      setDarshanTimings(next);
                    }}
                    className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5 font-bold"
                  />
                  <input
                    type="text"
                    value={slot.timeRange}
                    onChange={(e) => {
                      const next = [...darshanTimings];
                      next[idx] = { ...slot, timeRange: e.target.value };
                      setDarshanTimings(next);
                    }}
                    className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5"
                  />
                  <input
                    type="text"
                    value={slot.notes}
                    onChange={(e) => {
                      const next = [...darshanTimings];
                      next[idx] = { ...slot, notes: e.target.value };
                      setDarshanTimings(next);
                    }}
                    className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-devotional text-xl font-bold text-[#650000] mb-3">
              Daily Aarti Schedule
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {aartiSchedule.map((a, idx) => (
                <div key={a.id} className="devotional-card-soft p-4 space-y-2 text-xs">
                  <input
                    type="text"
                    value={a.name}
                    onChange={(e) => {
                      const next = [...aartiSchedule];
                      next[idx] = { ...a, name: e.target.value };
                      setAartiSchedule(next);
                    }}
                    className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5 font-bold"
                  />
                  <input
                    type="text"
                    value={a.time}
                    onChange={(e) => {
                      const next = [...aartiSchedule];
                      next[idx] = { ...a, time: e.target.value };
                      setAartiSchedule(next);
                    }}
                    className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              savePayload("Darshan & Aarti Schedule", { darshanTimings, aartiSchedule })
            }
            className="btn-maroon px-6 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2"
          >
            {savingSection === "Darshan & Aarti Schedule" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Timings</span>
          </button>
        </div>
      )}

      {activeTab === "timings" && (
        <div className="devotional-card overflow-hidden">
          <div className="admin-header-strip px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-sm">Seva Activities Content Manager</span>
            <button
              type="button"
              disabled={savingSection === "Seva Content"}
              onClick={() => savePayload("Seva Content", { sevaItems })}
              className="btn-gold px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            >
              {savingSection === "Seva Content" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Seva Content</span>
            </button>
          </div>
          <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            {sevaItems.map((seva, idx) => (
              <div key={seva.slug} className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#650000]">{seva.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FBE8C8] text-[#8B0000] text-[10px] font-bold">
                    /{seva.slug}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={seva.title}
                    onChange={(e) =>
                      setSevaItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)),
                      )
                    }
                    placeholder="Title"
                    className="rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    type="text"
                    value={seva.marathiTitle}
                    onChange={(e) =>
                      setSevaItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, marathiTitle: e.target.value } : item)),
                      )
                    }
                    placeholder="Marathi Title"
                    className="rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5 font-marathi"
                  />
                </div>
                <input
                  type="text"
                  value={seva.badgeText}
                  onChange={(e) =>
                    setSevaItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, badgeText: e.target.value } : item)),
                    )
                  }
                  placeholder="Badge label"
                  className="w-full rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5"
                />
                <input
                  type="text"
                  value={seva.shortDesc}
                  onChange={(e) =>
                    setSevaItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, shortDesc: e.target.value } : item)),
                    )
                  }
                  placeholder="Short description"
                  className="w-full rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5"
                />
                <textarea
                  rows={2}
                  value={seva.fullDesc}
                  onChange={(e) =>
                    setSevaItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, fullDesc: e.target.value } : item)),
                    )
                  }
                  placeholder="Full detailed description"
                  className="w-full rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5"
                />
                <textarea
                  rows={2}
                  value={(seva.benefits || []).join("\n")}
                  onChange={(e) =>
                    setSevaItems((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? {
                              ...item,
                              benefits: e.target.value
                                .split("\n")
                                .map((line) => line.trim())
                                .filter(Boolean),
                            }
                          : item,
                      ),
                    )
                  }
                  placeholder="One benefit per line"
                  className="w-full rounded-lg border border-[#E2BA6F] bg-white px-2.5 py-1.5"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Messages Inbox */}
      {activeTab === "messages" && (
        <div className="devotional-card overflow-hidden">
          {replyTarget && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
              onClick={() => setReplyTarget(null)}
            >
              <div className="devotional-card max-w-lg w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
                  <h3 className="font-devotional font-bold text-base">Reply to {replyTarget.fullName}</h3>
                  <button type="button" onClick={() => setReplyTarget(null)}>
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSendingReply(true);
                    try {
                      const res = await fetch("/api/admin/contact-messages", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: replyTarget.id,
                          status: "REPLIED",
                          adminReply: replyText,
                        }),
                      });
                      if (res.ok) {
                        showToast("Reply saved and recorded!", "success");
                        setReplyTarget(null);
                        setReplyText("");
                        loadSettings();
                      } else {
                        showToast("Failed to send reply", "error");
                      }
                    } finally {
                      setSendingReply(false);
                    }
                  }}
                  className="p-5 space-y-3 text-xs sm:text-sm"
                >
                  <div className="rounded-lg bg-[#FFFDF8] border border-[#E6C78A] p-3 text-xs text-[#6E4736]">
                    <p className="font-bold text-[#650000]">{replyTarget.subject}</p>
                    <p className="mt-1">{replyTarget.message}</p>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write devotional reply to send via configured SMTP (and save in record)..."
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setReplyTarget(null)} className="btn-cream px-4 py-2 rounded-full text-xs">
                      Cancel
                    </button>
                    <button type="submit" disabled={sendingReply} className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                      {sendingReply && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Save &amp; Send Reply</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          <div className="admin-header-strip px-5 py-3 text-sm font-bold">
            Devotee Contact Inquiries ({messages.length})
          </div>
          <div className="divide-y divide-[#E6C78A]">
            {messages.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#6E4736]">No messages received yet.</p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-[#650000]">{m.subject}</strong>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBE8C8] text-[#650000]">
                        {m.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#7A3B1E]">
                      From: {m.fullName} ({m.email} {m.phone ? `• ${m.phone}` : ""})
                    </p>
                    <p className="text-xs text-[#3B1A12]">{m.message}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget(m);
                        setReplyText(m.adminReply || "");
                      }}
                      className="btn-gold px-3 py-1.5 rounded-full text-xs font-bold"
                    >
                      {m.adminReply ? "Edit Reply" : "Reply"}
                    </button>
                    {m.status !== "REPLIED" && (
                      <button
                        type="button"
                        onClick={() => markMessageStatus(m.id, "REPLIED")}
                        className="btn-maroon px-3 py-1.5 rounded-full text-xs font-semibold"
                      >
                        Mark Replied
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => markMessageStatus(m.id, "ARCHIVED")}
                      className="btn-cream px-3 py-1.5 rounded-full text-xs font-semibold"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {pwdModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setPwdModal(false)}
        >
          <div className="devotional-card max-w-sm w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">Change Admin Password</h3>
              <button type="button" onClick={() => setPwdModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-5 space-y-3 text-sm">
              <input
                type="password"
                required
                value={curPwd}
                onChange={(e) => setCurPwd(e.target.value)}
                placeholder="Current Password"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <input
                type="password"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="New Password (8+ chars, Uppercase + Number)"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <button type="submit" className="btn-maroon w-full py-2 rounded-full text-xs font-bold">
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
