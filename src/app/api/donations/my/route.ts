import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedUser } from "@/lib/auth";
import { createReceiptAccessToken } from "@/lib/crypto";

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (auth.error) return auth.error;

  const donations = await prisma.donation.findMany({
    where: { userId: auth.user.id, deletedAt: null },
    orderBy: { donatedAt: "desc" },
    include: { donor: true },
  });

  return NextResponse.json({
    donations: donations.map((d) => ({
      id: d.id,
      receiptNumber: d.receiptNumber,
      category: d.category,
      amountPaise: d.amountPaise,
      paymentMode: d.paymentMode,
      status: d.status,
      transactionId: d.transactionId,
      donatedAt: d.donatedAt,
      receiptToken: createReceiptAccessToken(d.receiptNumber),
    })),
  });
}
