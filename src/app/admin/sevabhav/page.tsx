"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Plus,
  Search,
  Edit3,
  Trash2,
  Clock,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  X,
  Loader2,
  Award,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { useToast } from "@/components/shared/ToastProvider";
import { INITIATIVE_LABELS, formatDateShort } from "@/lib/format";

interface ActivityRow {
  id: string;
  title: string;
  hoursLogged: number;
  activityDate: string;
  notes: string | null;
}

interface VolunteerRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roleTitle: string;
  initiative: string;
  status: string;
  serviceHours: number;
  message: string | null;
  joinedAt: string;
  activities: ActivityRow[];
}

const EMPTY_VOL = {
  id: "",
  fullName: "",
  email: "",
  phone: "",
  roleTitle: "Sevadhari",
  initiative: "ANNADAN_SEVA",
  status: "ACTIVE",
  serviceHours: 0,
  message: "",
};

export default function AdminSevabhavPage() {
  const { showToast } = useToast();
  const [volunteers, setVolunteers] = useState<VolunteerRow[]>([]);
  const [stats, setStats] = useState({
    totalCount: 0,
    activeCount: 0,
    pendingCount: 0,
    totalHours: 0,
  });
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [initiative, setInitiative] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [formModal, setFormModal] = useState(false);
  const [form, setForm] = useState(EMPTY_VOL);
  const [saving, setSaving] = useState(false);

  const [profileVol, setProfileVol] = useState<VolunteerRow | null>(null);
  const [logTitle, setLogTitle] = useState("");
  const [logHours, setLogHours] = useState(4);
  const [logNotes, setLogNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, status, initiative });
      const res = await fetch(`/api/admin/volunteers?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          stats: typeof stats;
          volunteers: VolunteerRow[];
        };
        setStats(data.stats);
        setVolunteers(data.volunteers);
      }
    } finally {
      setLoading(false);
    }
  }, [q, status, initiative]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = form.id ? `/api/admin/volunteers/${form.id}` : "/api/admin/volunteers";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) showToast(data.error || "Failed to save volunteer", "error");
      else {
        showToast(form.id ? "Volunteer updated!" : "Volunteer added!", "success");
        setFormModal(false);
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v: VolunteerRow) => {
    if (!window.confirm(`Remove volunteer "${v.fullName}"?`)) return;
    const res = await fetch(`/api/admin/volunteers/${v.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Volunteer removed", "info");
      load();
    }
  };

  const approveVolunteer = async (v: VolunteerRow) => {
    const res = await fetch(`/api/admin/volunteers/${v.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ACTIVE" }),
    });
    if (res.ok) {
      showToast(`${v.fullName} approved as Active Sevadhari!`, "success");
      load();
    }
  };

  const openProfile = async (v: VolunteerRow) => {
    const res = await fetch(`/api/admin/volunteers/${v.id}`);
    if (res.ok) {
      const data = (await res.json()) as { volunteer: VolunteerRow };
      setProfileVol(data.volunteer);
    }
  };

  const handleLogHours = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileVol || !logTitle.trim()) return;
    const res = await fetch(`/api/admin/volunteers/${profileVol.id}/activities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: logTitle, hoursLogged: logHours, notes: logNotes }),
    });
    if (res.ok) {
      showToast("Seva hours logged!", "success");
      setLogTitle("");
      setLogNotes("");
      openProfile(profileVol);
      load();
    }
  };

  const [volunteerRoles, setVolunteerRoles] = useState<string[]>([
    "Annadan Sevadhari",
    "Mandir Swachata Sevak",
    "Aarti & Pooja Assistant",
    "Prasad Distribution Coordinator",
    "Utsav & Palkhi Volunteer",
    "Medical & Blood Camp Sevak",
    "Education Support Sevak",
  ]);
  const [rolesModal, setRolesModal] = useState(false);
  const [newRoleInput, setNewRoleInput] = useState("");
  const [savingRoles, setSavingRoles] = useState(false);

  useEffect(() => {
    fetch("/api/admin/volunteers?pageSize=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { volunteerRoles?: string[] } | null) => {
        if (d?.volunteerRoles && Array.isArray(d.volunteerRoles) && d.volunteerRoles.length > 0) {
          setVolunteerRoles(d.volunteerRoles);
        }
      })
      .catch(() => undefined);
  }, []);

  const saveVolunteerRolesList = async (updatedRoles: string[]) => {
    setSavingRoles(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volunteerRoles: updatedRoles }),
      });
      if (res.ok) {
        setVolunteerRoles(updatedRoles);
        showToast("Volunteer roles updated!", "success");
      } else {
        showToast("Failed to save volunteer roles", "error");
      }
    } finally {
      setSavingRoles(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Sevabhav Management"
        subtitle="Manage volunteers, roles, service hours, and community initiatives"
        icon={<Users className="w-6 h-6" />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="devotional-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] flex items-center justify-center text-[#8B0000]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#7A3B1E]">Total Volunteers</p>
            <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{stats.totalCount}</p>
          </div>
        </div>
        <div className="devotional-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] flex items-center justify-center text-emerald-700">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#7A3B1E]">Active Sevadharis</p>
            <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{stats.activeCount}</p>
          </div>
        </div>
        <div className="devotional-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] flex items-center justify-center text-[#D97706]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#7A3B1E]">Pending Approval</p>
            <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{stats.pendingCount}</p>
          </div>
        </div>
        <div className="devotional-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FBE5BC] flex items-center justify-center text-[#8B0000]">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#7A3B1E]">Total Seva Hours</p>
            <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{stats.totalHours} hrs</p>
          </div>
        </div>
      </div>

      <div className="devotional-card overflow-hidden">
        <div className="admin-header-strip px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-bold text-sm">Volunteer Directory</span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/admin/volunteers/export?format=xlsx"
              className="btn-cream px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Excel</span>
            </a>
            <a
              href="/api/admin/volunteers/export?format=pdf"
              className="btn-cream px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-[#B71C1C]" />
              <span>PDF</span>
            </a>
            <button
              type="button"
              onClick={() => setRolesModal(true)}
              className="btn-cream px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1"
            >
              <Award className="w-3.5 h-3.5 text-[#8B0000]" />
              <span>Manage Roles</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(EMPTY_VOL);
                setFormModal(true);
              }}
              className="btn-gold px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Volunteer</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-[#E6C78A] flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#8B0000] absolute left-3 top-2.5" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search volunteer name, email, phone, or role..."
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
          <select
            value={initiative}
            onChange={(e) => setInitiative(e.target.value)}
            className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs sm:text-sm"
          >
            <option value="ALL">All Initiatives</option>
            {Object.entries(INITIATIVE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs sm:text-sm"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FBE8C8] text-[#650000] font-bold">
              <tr>
                <th className="px-4 py-3">Volunteer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Role &amp; Initiative</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6C78A]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E4736]">
                    Loading volunteers...
                  </td>
                </tr>
              ) : volunteers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6E4736]">
                    No volunteers found.
                  </td>
                </tr>
              ) : (
                volunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-[#FFFDF8]">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openProfile(v)}
                        className="font-semibold text-[#650000] hover:underline text-left"
                      >
                        {v.fullName}
                      </button>
                      <p className="text-[11px] text-[#6E4736]">Joined {formatDateShort(v.joinedAt)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {v.email}
                      <br />
                      {v.phone}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#4A1C12]">{v.roleTitle}</span>
                      <p className="text-[#7A3B1E]">{INITIATIVE_LABELS[v.initiative] || v.initiative}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#650000]">{v.serviceHours} hrs</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          v.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-800"
                            : v.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {v.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => approveVolunteer(v)}
                            className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-semibold"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openProfile(v)}
                          title="Activity & Hours"
                          className="p-1.5 rounded-lg bg-[#FFF4DF] border border-[#E2BA6F] text-[#650000]"
                        >
                          <Clock className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: v.id,
                              fullName: v.fullName,
                              email: v.email,
                              phone: v.phone,
                              roleTitle: v.roleTitle,
                              initiative: v.initiative,
                              status: v.status,
                              serviceHours: v.serviceHours,
                              message: v.message || "",
                            });
                            setFormModal(true);
                          }}
                          className="p-1.5 rounded-lg bg-[#F4B400]/25 border border-[#D99506] text-[#650000]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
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
      </div>

      {/* Add / Edit Modal */}
      {formModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setFormModal(false)}
        >
          <div
            className="devotional-card max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                {form.id ? "Edit Volunteer" : "Add Volunteer"}
              </h3>
              <button type="button" onClick={() => setFormModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 text-sm">
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="Full Name *"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="Email *"
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Phone *"
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  required
                  value={form.roleTitle}
                  onChange={(e) => setForm((f) => ({ ...f, roleTitle: e.target.value }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  {!volunteerRoles.includes(form.roleTitle) && form.roleTitle && (
                    <option value={form.roleTitle}>{form.roleTitle}</option>
                  )}
                  {volunteerRoles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  value={form.initiative}
                  onChange={(e) => setForm((f) => ({ ...f, initiative: e.target.value }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  {Object.entries(INITIATIVE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={form.serviceHours}
                  onChange={(e) => setForm((f) => ({ ...f, serviceHours: Number(e.target.value) || 0 }))}
                  placeholder="Service Hours"
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFormModal(false)} className="btn-cream px-4 py-2 rounded-full text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Volunteer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Volunteer Profile & Activity History Modal */}
      {profileVol && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setProfileVol(null)}
        >
          <div
            className="devotional-card max-w-xl w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">
                {profileVol.fullName} — Seva Profile ({profileVol.serviceHours} hrs)
              </h3>
              <button type="button" onClick={() => setProfileVol(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <form onSubmit={handleLogHours} className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] p-4 space-y-2.5">
                <h4 className="font-bold text-[#650000]">Log Seva Activity</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={logTitle}
                    onChange={(e) => setLogTitle(e.target.value)}
                    placeholder="Activity (e.g. Thursday Annadan)"
                    className="sm:col-span-2 rounded-lg border border-[#E2BA6F] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={logHours}
                    onChange={(e) => setLogHours(Number(e.target.value) || 2)}
                    className="rounded-lg border border-[#E2BA6F] px-3 py-1.5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder="Optional notes"
                  className="w-full rounded-lg border border-[#E2BA6F] px-3 py-1.5 text-xs"
                />
                <button type="submit" className="btn-maroon px-4 py-1.5 rounded-full text-xs font-semibold">
                  + Log Service Hours
                </button>
              </form>

              <div>
                <h4 className="font-bold text-[#650000] mb-2">Activity History</h4>
                {profileVol.activities.length === 0 ? (
                  <p className="text-xs text-[#6E4736]">No activities logged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {profileVol.activities.map((a) => (
                      <div key={a.id} className="rounded-lg bg-[#FFFDF8] border border-[#E6C78A] p-3 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#650000]">{a.title}</p>
                          <p className="text-[11px] text-[#6E4736]">{formatDateShort(a.activityDate)} {a.notes ? `• ${a.notes}` : ""}</p>
                        </div>
                        <span className="font-bold text-[#8B0000]">{a.hoursLogged} hrs</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Configurable Volunteer Roles Modal */}
      {rolesModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setRolesModal(false)}
        >
          <div className="devotional-card max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">Configure Volunteer Roles</h3>
              <button type="button" onClick={() => setRolesModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs sm:text-sm">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newRoleInput}
                  onChange={(e) => setNewRoleInput(e.target.value)}
                  placeholder="New role (e.g. Kalash Seva)"
                  className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={savingRoles || !newRoleInput.trim()}
                  onClick={() => {
                    const clean = newRoleInput.trim();
                    if (!clean || volunteerRoles.includes(clean)) return;
                    setNewRoleInput("");
                    saveVolunteerRolesList([...volunteerRoles, clean]);
                  }}
                  className="btn-maroon px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {volunteerRoles.map((r) => (
                  <div
                    key={r}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#FFFDF8] border border-[#E6C78A] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#650000]">{r}</span>
                    {volunteerRoles.length > 1 && (
                      <button
                        type="button"
                        disabled={savingRoles}
                        onClick={() => saveVolunteerRolesList(volunteerRoles.filter((item) => item !== r))}
                        className="text-[#8B0000] hover:text-red-700 font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
