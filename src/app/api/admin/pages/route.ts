import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { pageSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import { getClientIpFromHeaders } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const status = req.nextUrl.searchParams.get("status") || "ALL";

  const [pages, categories] = await Promise.all([
    prisma.page.findMany({
      where: {
        deletedAt: null,
        ...(status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [{ title: { contains: q } }, { slug: { contains: q } }],
            }
          : {}),
      },
      orderBy: [{ menuOrder: "asc" }, { updatedAt: "desc" }],
      include: { category: true, author: { select: { name: true } } },
    }),
    prisma.pageCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ pages, categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("pages.manage", req.headers);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = pageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid page data" },
        { status: 400 }
      );
    }

    const existing = await prisma.page.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      return NextResponse.json({ error: "A page with this URL slug already exists" }, { status: 409 });
    }

    const page = await prisma.page.create({
      data: {
        ...parsed.data,
        categoryId: parsed.data.categoryId || null,
        authorId: auth.user.id,
      },
      include: { category: true },
    });

    await logAudit({
      actorUserId: auth.user.id,
      action: "PAGE_CREATED",
      entityType: "Page",
      entityId: page.id,
      summary: `Created page "${page.title}" (/${page.slug})`,
      ipAddress: getClientIpFromHeaders(req.headers),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, page }, { status: 201 });
  } catch (err) {
    console.error("Create page error:", err);
    return NextResponse.json({ error: "Failed to create page" }, { status: 500 });
  }
}
