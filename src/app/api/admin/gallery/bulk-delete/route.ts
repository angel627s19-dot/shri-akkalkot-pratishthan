import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("gallery.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "No media items selected" }, { status: 400 });
    }

    const res = await prisma.galleryMedia.updateMany({
      where: { id: { in: parsed.data.ids } },
      data: { deletedAt: new Date() },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "GALLERY_BULK_DELETED",
      entityType: "GalleryMedia",
      summary: `Bulk deleted ${res.count} gallery media items`,
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, count: res.count });
  } catch {
    return NextResponse.json({ error: "Bulk delete failed" }, { status: 500 });
  }
}
