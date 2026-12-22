import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const activitySchema = z.object({
  title: z.string().trim().min(2, "Activity title is required"),
  hoursLogged: z.coerce.number().int().min(1).max(24),
  activityDate: z.string().optional(),
  notes: z.string().max(400).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const volunteer = await prisma.volunteer.findUnique({ where: { id } });
  if (!volunteer || volunteer.deletedAt) {
    return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = activitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid activity data" },
        { status: 400 }
      );
    }

    const [activity, updatedVolunteer] = await prisma.$transaction([
      prisma.volunteerActivity.create({
        data: {
          volunteerId: id,
          title: parsed.data.title,
          hoursLogged: parsed.data.hoursLogged,
          activityDate: parsed.data.activityDate ? new Date(parsed.data.activityDate) : new Date(),
          notes: parsed.data.notes || null,
          verifiedById: auth.user.id,
        },
      }),
      prisma.volunteer.update({
        where: { id },
        data: { serviceHours: { increment: parsed.data.hoursLogged } },
      }),
    ]);

    await logAudit({
      actorUserId: auth.user.id,
      action: "VOLUNTEER_HOURS_LOGGED",
      entityType: "Volunteer",
      entityId: id,
      summary: `Logged ${parsed.data.hoursLogged} seva hours for ${volunteer.fullName}`,
    });

    return NextResponse.json({ ok: true, activity, volunteer: updatedVolunteer }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to log activity" }, { status: 500 });
  }
}
