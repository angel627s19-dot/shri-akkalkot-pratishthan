import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayPaymentSignature, createReceiptAccessToken } from "@/lib/crypto";
import { createNotification, logAudit } from "@/lib/audit";
import { sendMail } from "@/lib/mailer";
import { DONATION_CATEGORY_LABELS, formatINRFromPaise } from "@/lib/format";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(10),
});

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay gateway credentials are not configured." }, { status: 503 });
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    const sigValid = verifyRazorpayPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      keySecret
    );

    if (!sigValid) {
      return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });
    }

    const tx = await prisma.paymentTransaction.findUnique({
      where: { orderId: razorpay_order_id },
      include: { donation: { include: { donor: true } } },
    });

    if (!tx) {
      return NextResponse.json({ error: "Order transaction record not found" }, { status: 404 });
    }

    // Server-side verification with Razorpay Payments API
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpPaymentRes = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
      headers: { Authorization: `Basic ${authHeader}` },
    });

    if (!rzpPaymentRes.ok) {
      return NextResponse.json({ error: "Could not confirm payment status with Razorpay" }, { status: 502 });
    }

    const rzpPayment = (await rzpPaymentRes.json()) as {
      id: string;
      status: string;
      amount: number;
      order_id: string;
      method?: string;
      acquirer_data?: { rrn?: string };
    };

    if (rzpPayment.order_id !== razorpay_order_id || rzpPayment.amount !== tx.amountPaise) {
      return NextResponse.json({ error: "Payment amount or order mismatch" }, { status: 400 });
    }

    if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
      await prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: { status: "FAILED", paymentId: razorpay_payment_id, rawPayload: JSON.stringify(rzpPayment) },
      });
      await prisma.donation.update({
        where: { id: tx.donationId },
        data: { status: "FAILED", transactionId: razorpay_payment_id },
      });
      return NextResponse.json({ error: `Payment status is ${rzpPayment.status}` }, { status: 400 });
    }

    const modeMap: Record<string, string> = {
      upi: "UPI",
      card: "CARD",
      netbanking: "NET_BANKING",
    };
    const resolvedMode = modeMap[rzpPayment.method?.toLowerCase() || ""] || tx.donation.paymentMode;

    await prisma.$transaction([
      prisma.paymentTransaction.update({
        where: { id: tx.id },
        data: {
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          status: "CAPTURED",
          verifiedServerSide: true,
          verifiedAt: new Date(),
          rawPayload: JSON.stringify(rzpPayment),
        },
      }),
      prisma.donation.update({
        where: { id: tx.donationId },
        data: {
          status: "SUCCESS",
          paymentMode: resolvedMode,
          transactionId: razorpay_payment_id,
          utrNumber: rzpPayment.acquirer_data?.rrn ?? null,
        },
      }),
    ]);

    const amountText = formatINRFromPaise(tx.amountPaise);
    await createNotification({
      title: "New Verified Donation",
      message: `${tx.donation.donor.fullName} donated ${amountText} (${DONATION_CATEGORY_LABELS[tx.donation.category] || tx.donation.category}).`,
      type: "DONATION",
      linkUrl: "/admin/donations",
    });

    await logAudit({
      actorUserId: tx.donation.userId,
      action: "DONATION_VERIFIED",
      entityType: "Donation",
      entityId: tx.donationId,
      summary: `Verified Razorpay payment ${razorpay_payment_id} for receipt ${tx.donation.receiptNumber} (${amountText})`,
    });

    const receiptToken = createReceiptAccessToken(tx.donation.receiptNumber);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const receiptUrl = `${appUrl}/api/donations/receipt/${tx.donation.receiptNumber}?token=${receiptToken}`;

    const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (setting?.autoSendDonationReceipt) {
      await sendMail({
        to: tx.donation.donor.email,
        subject: `Donation Receipt ${tx.donation.receiptNumber} - Shri Akkalkot Pratishthan`,
        html: `<div style="font-family:sans-serif;padding:24px;background:#FFF4DF;color:#4A1818;">
          <h2 style="color:#650000;">|| श्री स्वामी समर्थ ||</h2>
          <p>Namaskar ${tx.donation.donor.fullName},</p>
          <p>We gratefully acknowledge your verified offering of <strong>${amountText}</strong> toward <strong>${DONATION_CATEGORY_LABELS[tx.donation.category] || tx.donation.category}</strong>.</p>
          <p><strong>Receipt Number:</strong> ${tx.donation.receiptNumber}<br/>
             <strong>Transaction ID:</strong> ${razorpay_payment_id}</p>
          <p><a href="${receiptUrl}" style="display:inline-block;padding:10px 20px;background:#8B0000;color:#fff;text-decoration:none;border-radius:6px;">Download Official Receipt (PDF)</a></p>
        </div>`,
      });
    }

    return NextResponse.json({
      ok: true,
      status: "SUCCESS",
      receiptNumber: tx.donation.receiptNumber,
      receiptToken,
      transactionId: razorpay_payment_id,
      amountPaise: tx.amountPaise,
    });
  } catch (err) {
    console.error("Donation verification error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
