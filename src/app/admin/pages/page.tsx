"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  Eye,
  ArrowLeft,
  Save,
  Upload,
  X,
  Search,
  Globe,
  Loader2,
  Link2,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { NavigationMenusPanel } from "@/components/admin/NavigationMenusPanel";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useToast } from "@/components/shared/ToastProvider";
import { slugify, formatDateShort } from "@/lib/format";

interface PageItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  categoryId: string | null;
  category?: { id: string; name: string } | null;
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  showInMenu: boolean;
  menuOrder: number;
  featuredImage: string | null;
  bannerImage: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  updatedAt: string;
}

interface PageCategory {
  id: string;
  name: string;
  slug: string;
}

const EMPTY_FORM = {
  id: "",
  title: "",
  slug: "",
  categoryId: "",
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT" | "ARCHIVED",
  showInMenu: true,
  menuOrder: 1,
  content:
    "<h3>About Shri Akkalkot Pratishthan</h3><p>Shri Akkalkot Pratishthan is dedicated to the divine legacy of Bhagwan Shri Swami Samarth. Our mission is to spread devotion, service and values through spiritual, social and educational initiatives.</p>",
  featuredImage: "/images/temple-exterior.jpg",
  bannerImage: "/images/hero-swami-temple.jpg",
  metaTitle: "",
  metaDescription: "",
  keywords: "swami samarth, akkalkot, spirituality, temple",
};

export default function AdminManagePages() {
  const { showToast } = useToast();
  const [mode, setMode] = useState<"list" | "editor">("list");
  const [editorTab, setEditorTab] = useState<"details" | "content" | "seo" | "images">("details");
  const [pages, setPages] = useState<PageItem[]>([]);
  const [categories, setCategories] = useState<PageCategory[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, status: statusFilter });
      const res = await fetch(`/api/admin/pages?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { pages: PageItem[]; categories: PageCategory[] };
        setPages(data.pages);
        setCategories(data.categories);
      }
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const startNew = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
    });
    setEditorTab("details");
    setMode("editor");
  };

  const startEdit = (p: PageItem) => {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      categoryId: p.categoryId || "",
      status: p.status,
      showInMenu: p.showInMenu,
      menuOrder: p.menuOrder,
      content: p.content,
      featuredImage: p.featuredImage || "/images/temple-exterior.jpg",
      bannerImage: p.bannerImage || "/images/hero-swami-temple.jpg",
      metaTitle: p.metaTitle || "",
      metaDescription: p.metaDescription || "",
      keywords: p.keywords || "",
    });
    setEditorTab("details");
    setMode("editor");
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.slug.trim()) {
      showToast("Page Title and Page URL slug are required", "error");
      return;
    }
    setSaving(true);
    try {
      const endpoint = form.id ? `/api/admin/pages/${form.id}` : "/api/admin/pages";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          categoryId: form.categoryId || null,
          status: form.status,
          showInMenu: form.showInMenu,
          menuOrder: Number(form.menuOrder) || 0,
          content: form.content,
          featuredImage: form.featuredImage || null,
          bannerImage: form.bannerImage || null,
          metaTitle: form.metaTitle || form.title,
          metaDescription: form.metaDescription || null,
          keywords: form.keywords || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error || "Failed to save page", "error");
      } else {
        showToast(form.id ? "Page updated successfully!" : "Page created successfully!", "success");
        setMode("list");
        loadPages();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: PageItem) => {
    if (!window.confirm(`Delete page "${p.title}"?`)) return;
    const res = await fetch(`/api/admin/pages/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Page archived & removed", "info");
      loadPages();
    }
  };

  const togglePublish = async (p: PageItem) => {
    const nextStatus = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/pages/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(`Page marked ${nextStatus}`, "success");
      loadPages();
    }
  };

  const handleUploadImage = async (file: File, target: "featuredImage" | "bannerImage") => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "pages");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || "Image upload failed", "error");
      } else {
        setForm((prev) => ({ ...prev, [target]: data.url! }));
        showToast("Image uploaded!", "success");
      }
    } finally {
      setUploading(false);
    }
  };

  if (mode === "editor") {
    return (
      <div className="space-y-5">
        <AdminSubBanner
          title={form.id ? `Edit Page: ${form.title}` : "Add New Page"}
          subtitle="Create and manage your website pages"
          icon={<FileText className="w-6 h-6" />}
        />

        {/* 4-Tab Editor Shell matching Image 15 */}
        <div className="devotional-card overflow-hidden">
          <div className="flex flex-wrap border-b border-[#E2BA6F] bg-[#FDF1D6]">
            {(
              [
                { id: "details", label: "Page Details" },
                { id: "content", label: "Content" },
                { id: "seo", label: "SEO Settings" },
                { id: "images", label: "Banner & Images" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setEditorTab(t.id)}
                className={`px-5 py-3 text-xs sm:text-sm font-semibold border-r border-[#E2BA6F] transition-colors ${
                  editorTab === t.id
                    ? "bg-[#7D0808] text-[#FFF4DF]"
                    : "text-[#650000] hover:bg-[#F7DFB3]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 8 Columns */}
            <div className="lg:col-span-8 space-y-4">
              {editorTab === "details" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#650000] mb-1">
                        Page Title *
                      </label>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          setForm((f) => ({
                            ...f,
                            title,
                            slug: f.id ? f.slug : slugify(title),
                          }));
                        }}
                        placeholder="About Us"
                        className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#650000] mb-1">
                        Page URL *
                      </label>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={form.slug}
                          onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                          placeholder="about-us"
                          className="w-full rounded-l-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                        />
                        <span className="px-3 py-2 bg-[#FBE8C8] border border-l-0 border-[#E2BA6F] rounded-r-xl text-[#650000]">
                          <Link2 className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7A3B1E] mt-1">/pages/{form.slug || "slug"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-bold text-[#650000] mb-1">
                        Page Category
                      </label>
                      <select
                        value={form.categoryId}
                        onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                        className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-sm"
                      >
                        <option value="">Uncategorized</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#650000] mb-1.5">Status</label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            status: f.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                          }))
                        }
                        className="inline-flex items-center gap-2.5"
                      >
                        <span
                          className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                            form.status === "PUBLISHED" ? "bg-emerald-600" : "bg-amber-400"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                              form.status === "PUBLISHED" ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </span>
                        <span className="text-xs font-semibold text-[#4A1C12]">
                          {form.status === "PUBLISHED" ? "Published" : "Draft"}
                        </span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#650000] mb-1.5">
                        Show in Menu
                      </label>
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, showInMenu: !f.showInMenu }))}
                        className="inline-flex items-center gap-2.5"
                      >
                        <span
                          className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                            form.showInMenu ? "bg-[#7D0808]" : "bg-stone-300"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                              form.showInMenu ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </span>
                        <span className="text-xs font-semibold text-[#4A1C12]">
                          {form.showInMenu ? "Yes" : "No"}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {(editorTab === "details" || editorTab === "content") && (
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1.5">
                    Page Content *
                  </label>
                  <RichTextEditor
                    value={form.content}
                    onChange={(html) => setForm((f) => ({ ...f, content: html }))}
                  />
                </div>
              )}

              {editorTab === "seo" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={form.metaTitle}
                      onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
                      placeholder={form.title}
                      className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.metaDescription}
                      onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                      className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">
                      Keywords (comma separated)
                    </label>
                    <input
                      type="text"
                      value={form.keywords}
                      onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                      className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {editorTab === "images" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">
                      Banner Image URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={form.bannerImage}
                        onChange={(e) => setForm((f) => ({ ...f, bannerImage: e.target.value }))}
                        className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
                      />
                      <label className="btn-maroon px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadImage(f, "bannerImage");
                          }}
                        />
                      </label>
                    </div>
                    {form.bannerImage && (
                      <img
                        src={form.bannerImage}
                        alt="Banner preview"
                        className="mt-3 w-full h-44 object-cover rounded-xl border border-[#E2BA6F]"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right 4 Columns matching Image 15 */}
            <div className="lg:col-span-4 space-y-4">
              <div className="devotional-card-soft overflow-hidden">
                <div className="admin-header-strip px-4 py-2.5 text-xs font-bold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#F4B400]" />
                  <span>Featured Image</span>
                </div>
                <div className="p-4 space-y-3">
                  {form.featuredImage && (
                    <div className="relative rounded-xl overflow-hidden border border-[#E2BA6F]">
                      <img
                        src={form.featuredImage}
                        alt="Featured"
                        className="w-full h-40 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, featuredImage: "" }))}
                        aria-label="Remove featured image"
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#7D0808] text-white flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <label className="btn-maroon w-full py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadImage(f, "featuredImage");
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-center text-[#7A3B1E]">
                    Recommended Size: 1200 x 600 px
                  </p>
                </div>
              </div>

              <div className="devotional-card-soft overflow-hidden">
                <div className="admin-header-strip px-4 py-2.5 text-xs font-bold">
                  Page Options
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.metaDescription}
                      onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                      placeholder="Know more about Shri Akkalkot Pratishthan..."
                      className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#650000] mb-1">
                      Keywords (comma separated)
                    </label>
                    <input
                      type="text"
                      value={form.keywords}
                      onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                      className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar matching Image 15 */}
          <div className="px-6 py-4 border-t border-[#E2BA6F] bg-[#FDF1D6] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMode("list")}
              className="btn-cream px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Pages</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="btn-maroon px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                <span>Preview Page</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="btn-gold px-6 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Page</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Modal */}
        {previewOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="devotional-card max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E2BA6F] pb-3">
                <h3 className="font-devotional text-xl font-bold text-[#650000]">
                  Preview: {form.title}
                </h3>
                <button type="button" onClick={() => setPreviewOpen(false)}>
                  <X className="w-5 h-5 text-[#650000]" />
                </button>
              </div>
              {form.featuredImage && (
                <img
                  src={form.featuredImage}
                  alt={form.title}
                  className="w-full h-56 object-cover rounded-xl"
                />
              )}
              <div
                className="prose prose-sm max-w-none text-[#3B1A12]"
                dangerouslySetInnerHTML={{ __html: form.content }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Manage Pages"
        subtitle="Create, edit, publish and organize dynamic website CMS pages"
        icon={<FileText className="w-6 h-6" />}
      />

      <div className="devotional-card overflow-hidden">
        <div className="admin-header-strip px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <FileText className="w-4 h-4 text-[#F4B400]" />
            <span>Website Pages ({pages.length})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#navigation-menus"
              className="btn-cream px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5 text-[#8B0000]" />
              <span>Navigation Menus</span>
            </a>
            <button
              type="button"
              onClick={startNew}
              className="btn-gold px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Page</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-[#E6C78A] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#8B0000] absolute left-3 top-2.5" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search pages by title or slug..."
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2 text-xs sm:text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs sm:text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FBE8C8] text-[#650000] font-bold">
              <tr>
                <th className="px-4 py-3">Page Title</th>
                <th className="px-4 py-3">URL Slug</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Menu</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6C78A]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#6E4736]">
                    Loading pages...
                  </td>
                </tr>
              ) : pages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#6E4736]">
                    No CMS pages found.
                  </td>
                </tr>
              ) : (
                pages.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FFFDF8]">
                    <td className="px-4 py-3 font-semibold text-[#650000]">{p.title}</td>
                    <td className="px-4 py-3 text-xs text-[#6E4736]">/pages/{p.slug}</td>
                    <td className="px-4 py-3 text-xs">{p.category?.name || "General"}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => togglePublish(p)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : p.status === "DRAFT"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs">{p.showInMenu ? "Visible" : "Hidden"}</td>
                    <td className="px-4 py-3 text-xs text-[#6E4736]">{formatDateShort(p.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/pages/${p.slug}`}
                          target="_blank"
                          title="View Public Page"
                          className="p-1.5 rounded-lg bg-[#FFF4DF] border border-[#E2BA6F] text-[#650000] hover:bg-[#FBE8C8]"
                        >
                          <Globe className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          title="Edit Page"
                          className="p-1.5 rounded-lg bg-[#F4B400]/25 border border-[#D99506] text-[#650000] hover:bg-[#F4B400]/45"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title="Delete Page"
                          className="p-1.5 rounded-lg bg-[#7D0808] text-white hover:bg-[#5B0000]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NavigationMenusPanel />
    </div>
  );
}
