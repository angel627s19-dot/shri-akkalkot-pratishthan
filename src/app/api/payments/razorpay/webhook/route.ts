import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/crypto";
import { createNotification, logAudit } from "@/lib/audit";
import { formatINRFromPaise } from "@/lib/format";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret is not configured" }, { status: 503 });
  }

  const signatureHeader = req.headers.get("x-razorpay-signature") || "";
  const rawBody = await req.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signatureHeader, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id: string;
            order_id: string;
            amount: number;
            status: string;
            method?: string;
            acquirer_data?: { rrn?: string };
          };
        };
      };
    };

    const payment = event.payload?.payment?.entity;
    if (!payment?.order_id) {
      return NextResponse.json({ received: true });
    }

    const tx = await prisma.paymentTransaction.findUnique({
      where: { orderId: payment.order_id },
      include: { donation: { include: { donor: true } } },
    });
    if (!tx) {
      return NextResponse.json({ received: true });
    }

    if (event.event === "payment.captured" || event.event === "order.paid") {
      if (tx.donation.status !== "SUCCESS") {
        await prisma.$transaction([
          prisma.paymentTransaction.update({
            where: { id: tx.id },
            data: {
              paymentId: payment.id,
              status: "CAPTURED",
              webhookVerified: true,
              verifiedServerSide: true,
              verifiedAt: new Date(),
              rawPayload: rawBody,
            },
          }),
          prisma.donation.update({
            where: { id: tx.donationId },
            data: {
              status: "SUCCESS",
              transactionId: payment.id,
              utrNumber: payment.acquirer_data?.rrn ?? null,
            },
          }),
        ]);

        await createNotification({
          title: "Webhook Confirmed Donation",
          message: `Verified ${formatINRFromPaise(tx.amountPaise)} from ${tx.donation.donor.fullName}.`,
          type: "DONATION",
          linkUrl: "/admin/donations",
        });

        await logAudit({
          action: "RAZORPAY_WEBHOOK_CAPTURED",
          entityType: "Donation",
          entityId: tx.donationId,
          summary: `Webhook verified capture for receipt ${tx.donation.receiptNumber}`,
        });
      } else {
        await prisma.paymentTransaction.update({
          where: { id: tx.id },
          data: { webhookVerified: true },
        });
      }
    } else if (event.event === "payment.failed") {
      await prisma.$transaction([
        prisma.paymentTransaction.update({
          where: { id: tx.id },
          data: { paymentId: payment.id, status: "FAILED", webhookVerified: true, rawPayload: rawBody },
        }),
        prisma.donation.update({
          where: { id: tx.donationId },
          data: { status: "FAILED", transactionId: payment.id },
        }),
      ]);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}
