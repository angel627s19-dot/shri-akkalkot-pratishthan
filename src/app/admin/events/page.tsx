"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Plus,
  Edit3,
  Trash2,
  Users,
  Search,
  Upload,
  X,
  Clock,
  MapPin,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { useToast } from "@/components/shared/ToastProvider";
import { formatDateShort, slugify } from "@/lib/format";

interface EventRow {
  id: string;
  title: string;
  marathiTitle: string | null;
  slug: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string | null;
  location: string;
  imageUrl: string | null;
  registrationEnabled: boolean;
  maxParticipants: number | null;
  isPublished: boolean;
  isFeatured: boolean;
  _count: { registrations: number };
}

interface RegistrationRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  devoteesCount: number;
  notes: string | null;
  status: string;
  createdAt: string;
}

const EMPTY_EVENT = {
  id: "",
  title: "",
  marathiTitle: "",
  slug: "",
  description: "",
  category: "UPCOMING_EVENT",
  eventDate: "2027-01-26",
  startTime: "08:00 AM onwards",
  endTime: "12:00 PM",
  location: "Swami Samarth Math, Sangli",
  imageUrl: "/images/palkhi-utsav.jpg",
  registrationEnabled: true,
  isPublished: true,
  isFeatured: false,
};

export default function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [timing, setTiming] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_EVENT);

  const [regModalEvent, setRegModalEvent] = useState<{
    title: string;
    registrations: RegistrationRow[];
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ timing, category, q });
      const res = await fetch(`/api/admin/events?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { events: EventRow[] };
        setEvents(data.events);
      }
    } finally {
      setLoading(false);
    }
  }, [timing, category, q]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_EVENT);
    setModalOpen(true);
  };

  const openEdit = (ev: EventRow) => {
    setForm({
      id: ev.id,
      title: ev.title,
      marathiTitle: ev.marathiTitle || "",
      slug: ev.slug,
      description: ev.description,
      category: ev.category,
      eventDate: ev.eventDate.slice(0, 10),
      startTime: ev.startTime,
      endTime: ev.endTime || "",
      location: ev.location,
      imageUrl: ev.imageUrl || "/images/palkhi-utsav.jpg",
      registrationEnabled: ev.registrationEnabled,
      isPublished: ev.isPublished,
      isFeatured: ev.isFeatured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = form.id ? `/api/admin/events/${form.id}` : "/api/admin/events";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          marathiTitle: form.marathiTitle || null,
          endTime: form.endTime || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(data.error || "Failed to save event", "error");
      } else {
        showToast(form.id ? "Event updated!" : "Event created!", "success");
        setModalOpen(false);
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev: EventRow) => {
    if (!window.confirm(`Delete event "${ev.title}"?`)) return;
    const res = await fetch(`/api/admin/events/${ev.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Event deleted", "info");
      load();
    }
  };

  const togglePublish = async (ev: EventRow) => {
    const res = await fetch(`/api/admin/events/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !ev.isPublished }),
    });
    if (res.ok) {
      showToast(ev.isPublished ? "Event unpublished" : "Event published", "success");
      load();
    }
  };

  const openRegistrations = async (ev: EventRow) => {
    const res = await fetch(`/api/admin/events/${ev.id}`);
    if (res.ok) {
      const data = (await res.json()) as {
        event: { title: string; registrations: RegistrationRow[] };
      };
      setRegModalEvent(data.event);
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "events");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        setForm((f) => ({ ...f, imageUrl: data.url! }));
        showToast("Event image uploaded!", "success");
      } else {
        showToast(data.error || "Upload failed", "error");
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Events & Utsav Management"
        subtitle="Schedule festivals, special poojas, and track devotee registrations"
        icon={<Calendar className="w-6 h-6" />}
      />

      <div className="devotional-card overflow-hidden">
        <div className="admin-header-strip px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Calendar className="w-4 h-4 text-[#F4B400]" />
            <span>Temple Events ({events.length})</span>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="btn-gold px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>

        <div className="p-4 border-b border-[#E6C78A] flex flex-wrap items-center gap-3">
          <div className="flex gap-1.5">
            {["ALL", "UPCOMING", "PAST"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTiming(t)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                  timing === t
                    ? "bg-[#7D0808] text-white border-[#7D0808]"
                    : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
                }`}
              >
                {t === "ALL" ? "All Events" : t === "UPCOMING" ? "Upcoming" : "Past Events"}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#8B0000] absolute left-3 top-2.5" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search event title or location..."
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-1.5 text-sm"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs sm:text-sm"
          >
            <option value="ALL">All Categories</option>
            <option value="UPCOMING_EVENT">Upcoming Event</option>
            <option value="ANNUAL_FESTIVAL">Annual Festival</option>
            <option value="SPECIAL_POOJA">Special Pooja</option>
            <option value="CULTURAL_PROGRAM">Cultural Program</option>
            <option value="NOTICE">Notice &amp; Update</option>
          </select>
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading ? (
            <p className="col-span-full text-center py-8 text-sm text-[#6E4736]">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <p className="col-span-full text-center py-8 text-sm text-[#6E4736]">
              No events match your current filters.
            </p>
          ) : (
            events.map((ev) => (
              <div key={ev.id} className="devotional-card-soft overflow-hidden flex flex-col">
                <div className="relative h-36">
                  <img
                    src={ev.imageUrl || "/images/palkhi-utsav.jpg"}
                    alt={ev.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => togglePublish(ev)}
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow ${
                      ev.isPublished
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-200 text-amber-900"
                    }`}
                  >
                    {ev.isPublished ? "Published" : "Draft"}
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-devotional font-bold text-base text-[#650000]">
                    {ev.title}
                  </h3>
                  {ev.marathiTitle && (
                    <p className="font-marathi text-xs text-[#7A3B1E]">{ev.marathiTitle}</p>
                  )}
                  <div className="mt-2 space-y-1 text-xs text-[#6E4736]">
                    <p className="inline-flex items-center gap-1.5 mr-3">
                      <Clock className="w-3.5 h-3.5 text-[#8B0000]" />
                      {formatDateShort(ev.eventDate)} • {ev.startTime}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8B0000]" />
                      {ev.location}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E6C78A] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openRegistrations(ev)}
                      className="btn-cream px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5 text-[#8B0000]" />
                      <span>{ev._count.registrations} Registered</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        aria-label="Edit event"
                        className="p-1.5 rounded-lg bg-[#F4B400]/25 border border-[#D99506] text-[#650000]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev)}
                        aria-label="Delete event"
                        className="p-1.5 rounded-lg bg-[#7D0808] text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Event Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="devotional-card max-w-2xl w-full max-h-[90vh] overflow-y-auto overflow-x-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                {form.id ? "Edit Event" : "Add New Event"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((f) => ({
                        ...f,
                        title,
                        slug: f.id ? f.slug : slugify(title),
                      }));
                    }}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">
                    Marathi Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.marathiTitle}
                    onChange={(e) => setForm((f) => ({ ...f, marathiTitle: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 font-marathi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  >
                    <option value="UPCOMING_EVENT">Upcoming Event</option>
                    <option value="ANNUAL_FESTIVAL">Annual Festival</option>
                    <option value="SPECIAL_POOJA">Special Pooja</option>
                    <option value="CULTURAL_PROGRAM">Cultural Program</option>
                    <option value="NOTICE">Notice &amp; Update</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">
                    Start Time *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">End Time</label>
                  <input
                    type="text"
                    value={form.endTime}
                    onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#650000] mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">Event Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                  />
                  <label className="btn-maroon px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-[#650000]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.registrationEnabled}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, registrationEnabled: e.target.checked }))
                    }
                    className="accent-[#8B0000]"
                  />
                  <span>Enable Online Registration</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    className="accent-[#8B0000]"
                  />
                  <span>Published on Website</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-[#E6C78A]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-cream px-5 py-2 rounded-full text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-maroon px-6 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Save Event</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registrations List Modal */}
      {regModalEvent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setRegModalEvent(null)}
        >
          <div
            className="devotional-card max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                Registrations — {regModalEvent.title}
              </h3>
              <button type="button" onClick={() => setRegModalEvent(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">
              {regModalEvent.registrations.length === 0 ? (
                <p className="text-center py-6 text-sm text-[#6E4736]">
                  No devotee registrations yet.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FBE8C8] text-[#650000]">
                    <tr>
                      <th className="px-3 py-2">Devotee</th>
                      <th className="px-3 py-2">Contact</th>
                      <th className="px-3 py-2">Count</th>
                      <th className="px-3 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6C78A]">
                    {regModalEvent.registrations.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 font-semibold text-[#650000]">{r.fullName}</td>
                        <td className="px-3 py-2">
                          {r.email}
                          <br />
                          {r.phone}
                        </td>
                        <td className="px-3 py-2 font-bold">{r.devoteesCount}</td>
                        <td className="px-3 py-2 text-[#6E4736]">{r.notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
