"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Menu as MenuIcon, Plus, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Edit3, X, Loader2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";

interface MenuRecord {
  id: string;
  label: string;
  href: string;
  location: "HEADER" | "FOOTER_QUICK" | "FOOTER_USEFUL";
  sortOrder: number;
  isVisible: boolean;
  openInNewTab: boolean;
}

const LOCATION_LABELS: Record<MenuRecord["location"], string> = {
  HEADER: "Header Navigation",
  FOOTER_QUICK: "Footer Quick Links",
  FOOTER_USEFUL: "Footer Useful Links",
};

export function NavigationMenusPanel() {
  const { showToast } = useToast();
  const [menus, setMenus] = useState<MenuRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formModal, setFormModal] = useState(false);
  const [editing, setEditing] = useState<MenuRecord | null>(null);
  const [form, setForm] = useState({
    label: "",
    href: "",
    location: "HEADER" as MenuRecord["location"],
    sortOrder: 0,
    isVisible: true,
    openInNewTab: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/menus");
      if (res.ok) {
        const data = (await res.json()) as { menus: MenuRecord[] };
        setMenus(data.menus || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm({
      label: "",
      href: "/",
      location: "HEADER",
      sortOrder: menus.length + 1,
      isVisible: true,
      openInNewTab: false,
    });
    setFormModal(true);
  };

  const openEdit = (m: MenuRecord) => {
    setEditing(m);
    setForm({
      label: m.label,
      href: m.href,
      location: m.location,
      sortOrder: m.sortOrder,
      isVisible: m.isVisible,
      openInNewTab: m.openInNewTab,
    });
    setFormModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menus", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Failed to save menu item", "error");
      } else {
        showToast(editing ? "Menu item updated!" : "Menu item added!", "success");
        setFormModal(false);
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleVisible = async (m: MenuRecord) => {
    const res = await fetch("/api/admin/menus", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, isVisible: !m.isVisible }),
    });
    if (res.ok) {
      showToast(`${m.label} is now ${!m.isVisible ? "visible" : "hidden"}`, "success");
      load();
    }
  };

  const bumpOrder = async (m: MenuRecord, delta: number) => {
    const res = await fetch("/api/admin/menus", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, sortOrder: Math.max(0, m.sortOrder + delta) }),
    });
    if (res.ok) load();
  };

  const handleDelete = async (m: MenuRecord) => {
    if (!confirm(`Delete navigation link "${m.label}"?`)) return;
    const res = await fetch(`/api/admin/menus?id=${encodeURIComponent(m.id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Navigation link removed", "success");
      load();
    }
  };

  return (
    <div id="navigation-menus" className="devotional-card overflow-hidden">
      <div className="admin-header-strip px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-sm">
          <MenuIcon className="w-4 h-4 text-[#F4B400]" />
          <span>Header &amp; Footer Navigation Menus ({menus.length})</span>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="btn-gold px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Menu Link</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#FBE8C8] text-[#650000] font-bold">
            <tr>
              <th className="px-4 py-2.5">Label</th>
              <th className="px-4 py-2.5">Path / URL</th>
              <th className="px-4 py-2.5">Placement</th>
              <th className="px-4 py-2.5">Order</th>
              <th className="px-4 py-2.5">Visibility</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6C78A]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-[#6E4736]">
                  Loading navigation menus...
                </td>
              </tr>
            ) : menus.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-[#6E4736]">
                  Default built-in temple menus are active. Add custom menu links above to extend Header or Footer navigation.
                </td>
              </tr>
            ) : (
              menus.map((m) => (
                <tr key={m.id} className="hover:bg-[#FFFDF8]">
                  <td className="px-4 py-2.5 font-semibold text-[#650000]">{m.label}</td>
                  <td className="px-4 py-2.5 text-xs text-[#6E4736]">{m.href}</td>
                  <td className="px-4 py-2.5 text-xs">{LOCATION_LABELS[m.location] || m.location}</td>
                  <td className="px-4 py-2.5">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => bumpOrder(m, -1)} className="p-1 rounded bg-[#FFF4DF] border border-[#E2BA6F]">
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold px-1">{m.sortOrder}</span>
                      <button type="button" onClick={() => bumpOrder(m, 1)} className="p-1 rounded bg-[#FFF4DF] border border-[#E2BA6F]">
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleVisible(m)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                        m.isVisible ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {m.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{m.isVisible ? "Visible" : "Hidden"}</span>
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        className="p-1.5 rounded-lg bg-[#F4B400]/25 border border-[#D99506] text-[#650000]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="p-1.5 rounded-lg bg-[#7D0808] text-white"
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

      {formModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setFormModal(false)}
        >
          <div className="devotional-card max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                {editing ? "Edit Menu Link" : "Add Navigation Link"}
              </h3>
              <button type="button" onClick={() => setFormModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs sm:text-sm">
              <input
                type="text"
                required
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder="Menu Label (e.g. Bhajan Mandali)"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <input
                type="text"
                required
                value={form.href}
                onChange={(e) => setForm((f) => ({ ...f, href: e.target.value }))}
                placeholder="URL or Path (e.g. /pages/bhajan-mandali)"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value as MenuRecord["location"] }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  <option value="HEADER">Header Navigation</option>
                  <option value="FOOTER_QUICK">Footer Quick Links</option>
                  <option value="FOOTER_USEFUL">Footer Useful Links</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))}
                  placeholder="Sort Order"
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                />
              </div>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#650000]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isVisible}
                    onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))}
                    className="accent-[#8B0000]"
                  />
                  <span>Visible on website</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.openInNewTab}
                    onChange={(e) => setForm((f) => ({ ...f, openInNewTab: e.target.checked }))}
                    className="accent-[#8B0000]"
                  />
                  <span>Open in new tab</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormModal(false)} className="btn-cream px-4 py-2 rounded-full text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
