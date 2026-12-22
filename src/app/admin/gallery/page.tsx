"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Images,
  Upload,
  FolderPlus,
  Trash2,
  Edit3,
  Search,
  CheckSquare,
  Square,
  X,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Video,
} from "lucide-react";
import { AdminSubBanner } from "@/components/admin/AdminSubBanner";
import { useToast } from "@/components/shared/ToastProvider";
import { GALLERY_CATEGORY_LABELS } from "@/lib/format";

interface MediaRow {
  id: string;
  title: string;
  description: string | null;
  mediaType: string;
  category: string;
  albumId: string | null;
  fileUrl: string;
  thumbnailUrl?: string | null;
  isFeatured: boolean;
  album?: { id: string; title: string } | null;
}

interface AlbumRow {
  id: string;
  title: string;
  category: string;
  coverImageUrl: string | null;
  _count: { media: number };
}

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("ALL");
  const [albumId, setAlbumId] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadCategory, setUploadCategory] = useState("MANDIR_DARSHAN");
  const [uploadAlbumId, setUploadAlbumId] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");

  const [newAlbumTitle, setNewAlbumTitle] = useState("");
  const [newAlbumCat, setNewAlbumCat] = useState("MANDIR_DARSHAN");

  const [editItem, setEditItem] = useState<MediaRow | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaRow | null>(null);
  const [editAlbum, setEditAlbum] = useState<AlbumRow | null>(null);
  const [savingAlbum, setSavingAlbum] = useState(false);
  const [videoModal, setVideoModal] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: "",
    fileUrl: "",
    thumbnailUrl: "",
    category: "UTSAV_EVENTS",
    albumId: "",
    description: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        category,
        albumId,
        page: String(page),
        pageSize: "12",
      });
      const res = await fetch(`/api/admin/gallery?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          items: MediaRow[];
          albums: AlbumRow[];
          totalPages: number;
        };
        setItems(data.items);
        setAlbums(data.albums);
        setTotalPages(data.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [q, category, albumId, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMultiUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadProgress(25);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      fd.append("category", uploadCategory);
      if (uploadAlbumId) fd.append("albumId", uploadAlbumId);
      if (uploadTitle.trim()) fd.append("title", uploadTitle.trim());

      setUploadProgress(65);
      const res = await fetch("/api/admin/gallery", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; items?: MediaRow[]; error?: string };
      setUploadProgress(100);
      if (!res.ok) {
        showToast(data.error || "Upload failed", "error");
      } else {
        showToast(`Uploaded ${data.items?.length || 1} photo(s) successfully!`, "success");
        setUploadTitle("");
        load();
      }
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 300);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumTitle.trim()) return;
    const res = await fetch("/api/admin/gallery/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newAlbumTitle, category: newAlbumCat }),
    });
    if (res.ok) {
      showToast("Album created!", "success");
      setNewAlbumTitle("");
      load();
    }
  };

  const handleDeleteAlbum = async (id: string, title: string) => {
    if (!window.confirm(`Delete album "${title}"? Photos inside will stay in Gallery.`)) return;
    const res = await fetch(`/api/admin/gallery/albums?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Album deleted", "info");
      if (albumId === id) setAlbumId("ALL");
      load();
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected photo(s)?`)) return;
    const res = await fetch("/api/admin/gallery/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (res.ok) {
      showToast(`Deleted ${selectedIds.length} photo(s)`, "info");
      setSelectedIds([]);
      load();
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    const res = await fetch(`/api/admin/gallery/${editItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editItem.title,
        description: editItem.description,
        category: editItem.category,
        albumId: editItem.albumId,
        isFeatured: editItem.isFeatured,
      }),
    });
    if (res.ok) {
      showToast("Media details updated!", "success");
      setEditItem(null);
      load();
    }
  };

  const handleDeleteOne = async (m: MediaRow) => {
    if (!window.confirm(`Delete "${m.title}"?`)) return;
    const res = await fetch(`/api/admin/gallery/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Photo deleted", "info");
      load();
    }
  };

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-5">
      <AdminSubBanner
        title="Gallery Management"
        subtitle="Upload multiple photos, organize albums, categorize and manage Math media"
        icon={<Images className="w-6 h-6" />}
      />

      {/* Upload & Album Management Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 text-xs font-bold flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#F4B400]" />
            <span>Upload Multiple Photos (JPG, PNG, WEBP — Max 5MB)</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Optional Title Prefix"
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
              />
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
              >
                {Object.entries(GALLERY_CATEGORY_LABELS)
                  .filter(([k]) => k !== "ALL")
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
              </select>
              <select
                value={uploadAlbumId}
                onChange={(e) => setUploadAlbumId(e.target.value)}
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2 text-xs"
              >
                <option value="">No Specific Album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9A144] bg-[#FFFDF8] hover:bg-[#FFF4DF] py-5 px-4 cursor-pointer transition-colors">
              {uploading ? (
                <div className="text-center space-y-2 w-full max-w-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-[#8B0000] mx-auto" />
                  <div className="w-full bg-[#FBE8C8] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#8B0000] h-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#650000]">
                    Uploading securely ({uploadProgress}%)...
                  </span>
                </div>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-[#8B0000] mb-1.5" />
                  <span className="text-xs font-bold text-[#650000]">
                    Click to select one or multiple photos to upload
                  </span>
                  <span className="text-[11px] text-[#7A3B1E]">
                    Magic-byte verified file storage
                  </span>
                </>
              )}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleMultiUpload(e.target.files)}
              />
            </label>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setVideoModal(true)}
                className="btn-cream px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5 text-[#8B0000]" />
                <span>Add Video URL</span>
              </button>
            </div>
          </div>
        </div>

        {/* Albums Box */}
        <div className="lg:col-span-4 devotional-card overflow-hidden">
          <div className="admin-header-strip px-4 py-2.5 text-xs font-bold flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#F4B400]" />
            <span>Albums ({albums.length})</span>
          </div>
          <div className="p-4 space-y-3">
            <form onSubmit={handleCreateAlbum} className="flex gap-2">
              <input
                type="text"
                required
                value={newAlbumTitle}
                onChange={(e) => setNewAlbumTitle(e.target.value)}
                placeholder="New album name..."
                className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs"
              />
              <button type="submit" className="btn-maroon px-3.5 py-1.5 rounded-xl text-xs font-semibold">
                Add
              </button>
            </form>

            <div className="max-h-36 overflow-y-auto space-y-1.5">
              {albums.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#FFFDF8] border border-[#E6C78A] px-3 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAlbumId(albumId === a.id ? "ALL" : a.id);
                      setPage(1);
                    }}
                    className={`font-semibold text-left truncate flex-1 ${
                      albumId === a.id ? "text-[#8B0000] underline" : "text-[#4A1C12]"
                    }`}
                  >
                    {a.title} ({a._count.media})
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditAlbum(a)}
                    aria-label="Edit album"
                    className="text-[#650000] hover:text-[#8B0000]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlbum(a.id, a.title)}
                    aria-label="Delete album"
                    className="text-[#8B0000] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Media Grid & Bulk Actions */}
      <div className="devotional-card overflow-hidden">
        <div className="p-4 border-b border-[#E6C78A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#8B0000] absolute left-3 top-2.5" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search photos..."
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-1.5 text-xs sm:text-sm"
              />
            </div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-1.5 text-xs sm:text-sm"
            >
              {Object.entries(GALLERY_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="btn-maroon px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>

        <div className="p-4">
          {loading ? (
            <p className="text-center py-8 text-sm text-[#6E4736]">Loading gallery media...</p>
          ) : items.length === 0 ? (
            <p className="text-center py-8 text-sm text-[#6E4736]">No media items found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map((m) => {
                const checked = selectedIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={`devotional-card-soft p-2.5 flex flex-col justify-between ${
                      checked ? "ring-2 ring-[#8B0000]" : ""
                    }`}
                  >
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#FBE8C8]">
                      <img
                        src={
                          m.mediaType === "VIDEO"
                            ? m.thumbnailUrl || "/images/aarti-lamp.jpg"
                            : m.fileUrl
                        }
                        alt={m.title}
                        className="w-full h-full object-cover"
                      />
                      {m.mediaType === "VIDEO" && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#650000]/90 text-[#FFD77A] text-[10px] font-bold inline-flex items-center gap-1">
                          <Video className="w-3 h-3" /> Video
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSelect(m.id)}
                        aria-label={`Select ${m.title}`}
                        className="absolute top-2 left-2 w-6 h-6 rounded-md bg-white/90 text-[#650000] flex items-center justify-center shadow"
                      >
                        {checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(m)}
                        aria-label={`Preview ${m.title}`}
                        className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="pt-2.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-[#650000] truncate">{m.title}</p>
                        <p className="text-[11px] text-[#7A3B1E] truncate">
                          {GALLERY_CATEGORY_LABELS[m.category] || m.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditItem(m)}
                          className="p-1 rounded bg-[#F4B400]/25 text-[#650000]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOne(m)}
                          className="p-1 rounded bg-[#7D0808] text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-8 h-8 rounded-lg border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border ${
                    page === p ? "bg-[#7D0808] text-white border-[#7D0808]" : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-8 h-8 rounded-lg border border-[#E2BA6F] bg-[#FFFDF8] flex items-center justify-center disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Photo Modal */}
      {editItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setEditItem(null)}
        >
          <div className="devotional-card max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">Edit Media Details</h3>
              <button type="button" onClick={() => setEditItem(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-3 text-sm">
              <input
                type="text"
                required
                value={editItem.title}
                onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <select
                value={editItem.category}
                onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              >
                {Object.entries(GALLERY_CATEGORY_LABELS)
                  .filter(([k]) => k !== "ALL")
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
              </select>
              <textarea
                rows={3}
                value={editItem.description || ""}
                onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                placeholder="Photo description..."
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#650000]">
                <input
                  type="checkbox"
                  checked={editItem.isFeatured}
                  onChange={(e) => setEditItem({ ...editItem, isFeatured: e.target.checked })}
                  className="accent-[#8B0000]"
                />
                <span>Featured on Homepage Gallery</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditItem(null)} className="btn-cream px-4 py-2 rounded-full text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-maroon px-5 py-2 rounded-full text-xs font-bold">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Lightbox */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div className="max-w-3xl w-full bg-[#240604] rounded-2xl overflow-hidden border border-[#E2BA6F]" onClick={(e) => e.stopPropagation()}>
            {previewItem.mediaType === "VIDEO" ? (
              <div className="p-6 text-center space-y-3 bg-black text-[#FFF4DF]">
                <Video className="w-10 h-10 text-[#F4B400] mx-auto" />
                <p className="text-sm font-semibold">{previewItem.title}</p>
                <a
                  href={previewItem.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold inline-block px-4 py-2 rounded-full text-xs font-bold"
                >
                  Open Video Stream ↗
                </a>
              </div>
            ) : (
              <img src={previewItem.fileUrl} alt={previewItem.title} className="w-full max-h-[70vh] object-contain bg-black" />
            )}
            <div className="p-4 flex items-center justify-between text-[#FFF4DF]">
              <div>
                <h4 className="font-devotional font-bold text-lg text-[#FFD77A]">{previewItem.title}</h4>
                {previewItem.description && <p className="text-xs text-[#FCE4B3]">{previewItem.description}</p>}
              </div>
              <button type="button" onClick={() => setPreviewItem(null)} className="btn-cream px-4 py-1.5 rounded-full text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Album Modal */}
      {editAlbum && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setEditAlbum(null)}
        >
          <div className="devotional-card max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">Edit Album</h3>
              <button type="button" onClick={() => setEditAlbum(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingAlbum(true);
                try {
                  const res = await fetch("/api/admin/gallery/albums", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      id: editAlbum.id,
                      title: editAlbum.title,
                      category: editAlbum.category,
                    }),
                  });
                  if (res.ok) {
                    showToast("Album updated!", "success");
                    setEditAlbum(null);
                    load();
                  } else {
                    const err = (await res.json().catch(() => ({}))) as { error?: string };
                    showToast(err.error || "Failed to update album", "error");
                  }
                } finally {
                  setSavingAlbum(false);
                }
              }}
              className="p-5 space-y-3 text-sm"
            >
              <input
                type="text"
                required
                value={editAlbum.title}
                onChange={(e) => setEditAlbum({ ...editAlbum, title: e.target.value })}
                placeholder="Album title"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <select
                value={editAlbum.category}
                onChange={(e) => setEditAlbum({ ...editAlbum, category: e.target.value })}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              >
                {Object.entries(GALLERY_CATEGORY_LABELS)
                  .filter(([k]) => k !== "ALL")
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditAlbum(null)} className="btn-cream px-4 py-2 rounded-full text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={savingAlbum} className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                  {savingAlbum && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Album</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Video URL Modal */}
      {videoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setVideoModal(false)}
        >
          <div className="devotional-card max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="admin-header-strip px-5 py-3 flex items-center justify-between">
              <h3 className="font-devotional font-bold text-base">Add Gallery Video</h3>
              <button type="button" onClick={() => setVideoModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingVideo(true);
                try {
                  const res = await fetch("/api/admin/gallery", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: videoForm.title,
                      fileUrl: videoForm.fileUrl,
                      thumbnailUrl: videoForm.thumbnailUrl || undefined,
                      category: videoForm.category,
                      albumId: videoForm.albumId || null,
                      description: videoForm.description || undefined,
                      mediaType: "VIDEO",
                    }),
                  });
                  if (res.ok) {
                    showToast("Video added to gallery!", "success");
                    setVideoModal(false);
                    setVideoForm({ title: "", fileUrl: "", thumbnailUrl: "", category: "UTSAV_EVENTS", albumId: "", description: "" });
                    load();
                  } else {
                    const err = (await res.json().catch(() => ({}))) as { error?: string };
                    showToast(err.error || "Failed to add video", "error");
                  }
                } finally {
                  setSavingVideo(false);
                }
              }}
              className="p-5 space-y-3 text-xs sm:text-sm"
            >
              <input
                type="text"
                required
                value={videoForm.title}
                onChange={(e) => setVideoForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Video Title *"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <input
                type="url"
                required
                value={videoForm.fileUrl}
                onChange={(e) => setVideoForm((f) => ({ ...f, fileUrl: e.target.value }))}
                placeholder="Video URL (YouTube / Vimeo / MP4 link) *"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <input
                type="url"
                value={videoForm.thumbnailUrl}
                onChange={(e) => setVideoForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
                placeholder="Optional Thumbnail Image URL"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={videoForm.category}
                  onChange={(e) => setVideoForm((f) => ({ ...f, category: e.target.value }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  {Object.entries(GALLERY_CATEGORY_LABELS)
                    .filter(([k]) => k !== "ALL")
                    .map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                </select>
                <select
                  value={videoForm.albumId}
                  onChange={(e) => setVideoForm((f) => ({ ...f, albumId: e.target.value }))}
                  className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
                >
                  <option value="">No Album</option>
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                value={videoForm.description}
                onChange={(e) => setVideoForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Optional description..."
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3 py-2"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setVideoModal(false)} className="btn-cream px-4 py-2 rounded-full text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={savingVideo} className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                  {savingVideo && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Video</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
