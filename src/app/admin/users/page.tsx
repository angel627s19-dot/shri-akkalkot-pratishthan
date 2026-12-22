"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  UserCog,
  Users,
  Crown,
  Heart,
  CheckCircle2,
  Search,
  Eye,
  Edit3,
  Trash2,
  Upload,
  Plus,
  FileSpreadsheet,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { RolePermissionsButton } from "@/components/admin/RolePermissionsPanel";
import { useToast } from "@/components/shared/ToastProvider";
import { formatDateShort, formatDateTime } from "@/lib/format";

interface RoleItem {
  id: string;
  name: string;
  displayName: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  status: "ACTIVE" | "BLOCKED" | "PENDING";
  createdAt: string;
  lastLoginAt: string | null;
  role: RoleItem;
  loginHistory?: Array<{ id: string; ipAddress: string | null; success: boolean; createdAt: string }>;
}

interface UsersResponse {
  counts: {
    total: number;
    admins: number;
    editors: number;
    contributors: number;
    active: number;
    blocked: number;
  };
  roles: RoleItem[];
  users: UserRow[];
  totalFiltered: number;
  page: number;
  totalPages: number;
}

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<UsersResponse | null>(null);
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState("");

  // Add / Edit Right Panel Form matching Image 14
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roleName, setRoleName] = useState("DEVOTEE");
  const [status, setStatus] = useState<"ACTIVE" | "BLOCKED">("ACTIVE");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [viewUser, setViewUser] = useState<UserRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        tab,
        q,
        role: roleFilter,
        status: statusFilter,
        page: String(page),
        pageSize: "8",
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as UsersResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [tab, q, roleFilter, statusFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setPhone("");
    setRoleName("DEVOTEE");
    setStatus("ACTIVE");
    setAvatarUrl("");
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/users/${editingId}` : "/api/admin/users";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, roleName, status, avatarUrl: avatarUrl || null }),
      });
      const resData = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(resData.error || "Failed to save user", "error");
      } else {
        showToast(editingId ? "User updated!" : "New user created!", "success");
        resetForm();
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAvatar = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "avatars");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = (await res.json()) as { url?: string; error?: string };
    if (res.ok && d.url) {
      setAvatarUrl(d.url);
      showToast("Profile photo uploaded", "success");
    } else {
      showToast(d.error || "Upload failed", "error");
    }
  };

  const handleBulkApply = async () => {
    if (!bulkAction || selectedIds.length === 0) return;
    const res = await fetch("/api/admin/users/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action: bulkAction }),
    });
    const d = (await res.json()) as { error?: string; count?: number };
    if (res.ok) {
      showToast(`Applied ${bulkAction} to ${d.count} user(s)`, "success");
      setSelectedIds([]);
      setBulkAction("");
      load();
    } else {
      showToast(d.error || "Bulk action failed", "error");
    }
  };

  const handleDeleteUser = async (u: UserRow) => {
    if (!window.confirm(`Deactivate user "${u.name}"?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const d = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast("User deactivated", "info");
      load();
    } else {
      showToast(d.error || "Could not deactivate user", "error");
    }
  };

  const openInspect = async (u: UserRow) => {
    const res = await fetch(`/api/admin/users/${u.id}`);
    if (res.ok) {
      const d = (await res.json()) as { user: UserRow };
      setViewUser(d.user);
    }
  };

  const counts = data?.counts;
  const kpis = [
    { label: "Total Users", value: counts?.total ?? 0, icon: <Users className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Admins", value: counts?.admins ?? 0, icon: <Crown className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Contributors", value: counts?.contributors ?? 0, icon: <Heart className="w-6 h-6 text-[#8B0000]" /> },
    { label: "Active Users", value: counts?.active ?? 0, icon: <CheckCircle2 className="w-6 h-6 text-emerald-700" /> },
  ];

  const roleBadgeClass = (roleKey: string) => {
    if (roleKey.includes("ADMIN")) return "bg-sky-100 text-sky-800";
    if (roleKey.includes("CONTENT") || roleKey.includes("EVENT")) return "bg-purple-100 text-purple-800";
    return "bg-emerald-100 text-emerald-800";
  };

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Users Management"
        subtitle="Manage website users, admins and access permissions"
        icon={<UserCog className="w-6 h-6" />}
      />

      {/* 4 KPI Cards matching Image 14 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="devotional-card p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FBE5BC] border border-[#E0B566] flex items-center justify-center">
              {k.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-[#7A3B1E]">{k.label}</p>
              <p className="font-devotional text-2xl font-bold text-[#4A1C12]">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Split Grid matching Image 14 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 9 Columns: Tabs, Filters, Table, Bulk & Export */}
        <div className="xl:col-span-9 space-y-4">
          <div className="devotional-card overflow-hidden">
            {/* Filter Tabs */}
            <div className="flex flex-wrap border-b border-[#E2BA6F] bg-[#FDF1D6]">
              {[
                { id: "ALL", label: `All Users (${counts?.total ?? 0})` },
                { id: "ADMINS", label: `Admins (${counts?.admins ?? 0})` },
                { id: "EDITORS", label: `Editors (${counts?.editors ?? 0})` },
                { id: "CONTRIBUTORS", label: `Contributors (${counts?.contributors ?? 0})` },
                { id: "BLOCKED", label: `Blocked (${counts?.blocked ?? 0})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setPage(1);
                  }}
                  className={`px-4 py-2.5 text-xs font-bold border-r border-[#E2BA6F] transition-colors ${
                    tab === t.id
                      ? "bg-[#7D0808] text-[#FFF4DF]"
                      : "text-[#650000] hover:bg-[#F7DFB3]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Search & Filter Row */}
            <div className="p-3.5 border-b border-[#E6C78A] flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-[#8B0000] absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by name, email or mobile..."
                  className="w-full rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] pl-8 pr-3 py-1.5 text-xs"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Roles</option>
                {(data?.roles || []).map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.displayName}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-2.5 py-1.5 text-xs"
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="BLOCKED">Blocked</option>
              </select>
              <RolePermissionsButton />
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FBE8C8] text-[#650000] font-bold">
                  <tr>
                    <th className="px-2.5 py-2.5">
                      <input
                        type="checkbox"
                        checked={
                          (data?.users.length || 0) > 0 &&
                          selectedIds.length === (data?.users.length || 0)
                        }
                        onChange={(e) =>
                          setSelectedIds(
                            e.target.checked ? (data?.users.map((u) => u.id) || []) : []
                          )
                        }
                      />
                    </th>
                    <th className="px-2.5 py-2.5">User</th>
                    <th className="px-2.5 py-2.5">Email</th>
                    <th className="px-2.5 py-2.5">Role</th>
                    <th className="px-2.5 py-2.5">Status</th>
                    <th className="px-2.5 py-2.5">Joined</th>
                    <th className="px-2.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6C78A]">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#6E4736]">
                        Loading users...
                      </td>
                    </tr>
                  ) : (data?.users || []).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#6E4736]">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    data!.users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#FFFDF8]">
                        <td className="px-2.5 py-2.5">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(u.id)}
                            onChange={() =>
                              setSelectedIds((prev) =>
                                prev.includes(u.id) ? prev.filter((x) => x !== u.id) : [...prev, u.id]
                              )
                            }
                          />
                        </td>
                        <td className="px-2.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-full bg-[#7D0808] text-[#FFF4DF] font-bold text-[10px] flex items-center justify-center overflow-hidden shrink-0">
                              {u.avatarUrl ? (
                                <img src={u.avatarUrl} alt={u.name} className="w-full h-full object-cover" />
                              ) : (
                                u.name.slice(0, 2).toUpperCase()
                              )}
                            </span>
                            <span className="font-semibold text-[#4A1C12] whitespace-nowrap">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 text-[#6E4736] max-w-[155px] truncate">{u.email}</td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${roleBadgeClass(
                              u.role.name
                            )}`}
                          >
                            {u.role.displayName}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold inline-block ${
                              u.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            • {u.status}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 text-[#6E4736] whitespace-nowrap text-[11px]">
                          {formatDateShort(u.createdAt)}
                        </td>
                        <td className="px-2.5 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openInspect(u)}
                              title="View activity"
                              className="p-1.5 rounded bg-[#7D0808] text-white"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(u.id);
                                setName(u.name);
                                setEmail(u.email);
                                setPhone(u.phone || "");
                                setRoleName(u.role.name);
                                setStatus(u.status === "BLOCKED" ? "BLOCKED" : "ACTIVE");
                                setAvatarUrl(u.avatarUrl || "");
                              }}
                              title="Edit user"
                              className="p-1.5 rounded bg-[#F4B400]/30 text-[#650000]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              title="Deactivate user"
                              className="p-1.5 rounded bg-[#FFF4DF] border border-[#E2BA6F] text-[#8B0000]"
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

            {/* Pagination */}
            {data && (
              <div className="px-4 py-2.5 border-t border-[#E6C78A] flex items-center justify-between text-xs text-[#6E4736]">
                <span>
                  Showing {data.users.length} of {data.totalFiltered} users
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-7 h-7 rounded font-bold border ${
                        page === p ? "bg-[#7D0808] text-white border-[#7D0808]" : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    className="w-7 h-7 rounded border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bulk Actions & Exports matching Image 14 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#650000]">Bulk Actions:</span>
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="rounded-lg bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs"
              >
                <option value="">Select Action</option>
                <option value="ACTIVATE">Activate Selected</option>
                <option value="BLOCK">Block Selected</option>
                <option value="DELETE">Deactivate Selected</option>
              </select>
              <button
                type="button"
                onClick={handleBulkApply}
                className="btn-maroon px-4 py-1.5 rounded-lg text-xs font-semibold"
              >
                Apply
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="/api/admin/users/export?format=xlsx"
                className="btn-cream px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span>Export Users (Excel)</span>
              </a>
              <a
                href="/api/admin/users/export?format=pdf"
                className="btn-cream px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-[#B71C1C]" />
                <span>Export Users (PDF)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right 3 Columns: Add New User Form matching Image 14 */}
        <div className="xl:col-span-3">
          <div className="devotional-card overflow-hidden">
            <div className="admin-header-strip px-4 py-3 flex items-center gap-2 font-bold text-sm">
              <Plus className="w-4 h-4 text-[#F4B400]" />
              <span>{editingId ? "Edit User" : "Add New User"}</span>
            </div>
            <form onSubmit={handleSaveUser} className="p-4 space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  disabled={Boolean(editingId)}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter mobile number"
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">Role *</label>
                <select
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
                >
                  {(data?.roles || []).map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.displayName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">Status</label>
                <div className="flex items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="userStatus"
                      checked={status === "ACTIVE"}
                      onChange={() => setStatus("ACTIVE")}
                      className="accent-[#8B0000]"
                    />
                    <span>Active</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="userStatus"
                      checked={status === "BLOCKED"}
                      onChange={() => setStatus("BLOCKED")}
                      className="accent-[#8B0000]"
                    />
                    <span>Blocked</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#650000] mb-1">Profile Photo</label>
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9A144] bg-[#FFFDF8] py-4 px-3 cursor-pointer text-center">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-12 h-12 rounded-full object-cover mb-1" />
                  ) : (
                    <Upload className="w-5 h-5 text-[#8B0000] mb-1" />
                  )}
                  <span className="text-[11px] font-semibold text-[#650000]">
                    Click to upload photo
                  </span>
                  <span className="text-[10px] text-[#7A3B1E]">(JPG, PNG - Max 2MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadAvatar(f);
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-maroon py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save User</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn-cream py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* User Activity & Login History Modal */}
      {viewUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setViewUser(null)}
        >
          <div className="devotional-card max-w-lg w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">{viewUser.name} — Profile &amp; Login History</h3>
              <button type="button" onClick={() => setViewUser(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <p><strong>Email:</strong> {viewUser.email}</p>
                <p><strong>Role:</strong> {viewUser.role.displayName}</p>
                <p><strong>Status:</strong> {viewUser.status}</p>
                <p><strong>Last Login:</strong> {viewUser.lastLoginAt ? formatDateTime(viewUser.lastLoginAt) : "Never"}</p>
              </div>
              <div>
                <h4 className="font-bold text-[#650000] mb-2">Recent Login History</h4>
                {(viewUser.loginHistory || []).length === 0 ? (
                  <p className="text-[#6E4736]">No login history recorded.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {viewUser.loginHistory!.map((lh) => (
                      <div key={lh.id} className="rounded-lg bg-[#FFFDF8] border border-[#E6C78A] px-3 py-2 flex justify-between">
                        <span>{lh.ipAddress || "localhost"} • {lh.success ? "Success" : "Failed"}</span>
                        <span className="text-[#6E4736]">{formatDateTime(lh.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
