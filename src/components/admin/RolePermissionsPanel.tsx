"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Shield, X, Loader2, Check } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";

interface RoleRecord {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  userCount: number;
  permissionIds: string[];
}

interface PermissionRecord {
  id: string;
  key: string;
  label: string;
  module: string;
}

export function RolePermissionsButton() {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [permissions, setPermissions] = useState<PermissionRecord[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const data = (await res.json()) as {
          roles: RoleRecord[];
          permissions: PermissionRecord[];
        };
        setRoles(data.roles || []);
        setPermissions(data.permissions || []);
        if (!selectedRoleId && data.roles?.length > 0) {
          setSelectedRoleId(data.roles[1]?.id || data.roles[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    if (open) {
      loadRoles();
    }
  }, [open, loadRoles]);

  const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0] || null;
  const isSuperAdmin = activeRole?.name === "SUPER_ADMIN";

  const togglePermission = (permId: string) => {
    if (!activeRole || isSuperAdmin) return;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== activeRole.id) return r;
        const has = r.permissionIds.includes(permId);
        return {
          ...r,
          permissionIds: has
            ? r.permissionIds.filter((id) => id !== permId)
            : [...r.permissionIds, permId],
        };
      }),
    );
  };

  const handleSaveRole = async () => {
    if (!activeRole || isSuperAdmin) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/roles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: activeRole.id,
          permissionIds: activeRole.permissionIds,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Failed to update permissions", "error");
      } else {
        showToast(`Permissions updated for ${activeRole.displayName}!`, "success");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-gold px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
      >
        <Shield className="w-3.5 h-3.5" />
        <span>Role Permissions</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="devotional-card max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#F4B400]" />
                <h3 className="font-devotional font-bold text-base">Role Permissions Matrix</h3>
              </div>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {loading ? (
                <div className="py-10 text-center text-[#6E4736]">Loading role permissions...</div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {roles.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRoleId(r.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                          activeRole?.id === r.id
                            ? "bg-[#7D0808] text-[#FFF4DF] border-[#7D0808]"
                            : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F] hover:bg-[#FBE8C8]"
                        }`}
                      >
                        {r.displayName} ({r.userCount})
                      </button>
                    ))}
                  </div>

                  {activeRole && (
                    <div className="space-y-3">
                      <div className="rounded-xl bg-[#FFFDF8] border border-[#E6C78A] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#650000]">{activeRole.displayName}</p>
                          <p className="text-[11px] text-[#7A3B1E]">
                            {isSuperAdmin
                              ? "Super Admin retains all permissions permanently for security."
                              : activeRole.description || "Toggle permissions below and save changes."}
                          </p>
                        </div>
                        {!isSuperAdmin && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleSaveRole}
                            className="btn-maroon px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            <span>Save Permissions</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {permissions.map((perm) => {
                          const checked = activeRole.permissionIds.includes(perm.id) || isSuperAdmin;
                          return (
                            <label
                              key={perm.id}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                                checked ? "bg-[#FFF4DF] border-[#C98A2B]" : "bg-[#FFFDF8] border-[#E6C78A]"
                              } ${isSuperAdmin ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                            >
                              <div>
                                <p className="font-semibold text-[#650000]">{perm.label}</p>
                                <p className="text-[10px] text-[#7A3B1E]">{perm.module} • {perm.key}</p>
                              </div>
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={isSuperAdmin}
                                onChange={() => togglePermission(perm.id)}
                                className="accent-[#8B0000]"
                              />
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
