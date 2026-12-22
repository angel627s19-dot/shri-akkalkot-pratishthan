import { NextRequest, NextResponse } from "next/server";
import { requireAdminPermission } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("dashboard.view", req.headers);
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "pages");
    const allowedFolders = ["gallery", "pages", "events", "avatars", "branding"] as const;
    const folder = allowedFolders.includes(folderRaw as (typeof allowedFolders)[number])
      ? (folderRaw as (typeof allowedFolders)[number])
      : "pages";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const saved = await saveUploadedImage({
      file,
      folder,
      maxSizeBytes: folder === "avatars" ? 2 * 1024 * 1024 : 5 * 1024 * 1024,
    });

    return NextResponse.json({ ok: true, ...saved }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
