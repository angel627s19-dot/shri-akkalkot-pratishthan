import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { createReceiptAccessToken } from "@/lib/crypto";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminPermission("donations.view", req.headers);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const donation = await prisma.donation.findUnique({
    where: { id },
    include: { donor: true, paymentTransactions: true },
  });

  if (!donation || donation.deletedAt) {
    return NextResponse.json({ error: "Donation not found" }, { status: 404 });
  }

  return NextResponse.json({
    donation: {
      ...donation,
      receiptToken: createReceiptAccessToken(donation.receiptNumber),
    },
  });
}
