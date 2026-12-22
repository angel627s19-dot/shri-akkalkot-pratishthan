import { prisma } from "@/lib/prisma";

export async function logAudit(params: {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
        metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

export async function createNotification(params: {
  userId?: string | null;
  title: string;
  message: string;
  type: "DONATION" | "EVENT" | "VOLUNTEER" | "CONTACT" | "SYSTEM";
  linkUrl?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId ?? null,
        title: params.title,
        message: params.message,
        type: params.type,
        linkUrl: params.linkUrl ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}
