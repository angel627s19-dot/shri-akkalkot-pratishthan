import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { donationOrderSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`donation-order:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many donation requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (setting && !setting.enableOnlineDonations) {
      return NextResponse.json(
        { error: "Online donations are temporarily disabled by the Math administrator." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = donationOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid donation details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.isAnonymous && setting && !setting.allowAnonymousDonations) {
      return NextResponse.json(
        { error: "Anonymous donations are currently disabled by the administrator." },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Razorpay gateway credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the server. Live payments require valid Razorpay API credentials.",
        },
        { status: 503 }
      );
    }

    const sessionUser = await getSessionUser();
    const amountPaise = data.amountRupees * 100;
    const receiptNumber = `SAP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // Create real order on Razorpay Orders API
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: receiptNumber,
        notes: {
          category: data.category,
          donorEmail: data.email,
          org: "Shri Akkalkot Pratishthan",
        },
      }),
    });

    if (!rzpRes.ok) {
      const errBody = await rzpRes.text();
      console.error("Razorpay order creation failed:", errBody);
      return NextResponse.json(
        { error: "Payment gateway rejected order creation. Please verify Razorpay API keys." },
        { status: 502 }
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };

    const donor = await prisma.donor.create({
      data: {
        userId: sessionUser?.id ?? null,
        fullName: data.isAnonymous ? "Anonymous Devotee" : data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        address: data.address || null,
        panNumber: data.panNumber || null,
        isAnonymous: data.isAnonymous,
      },
    });

    const donation = await prisma.donation.create({
      data: {
        receiptNumber,
        donorId: donor.id,
        userId: sessionUser?.id ?? null,
        category: data.category,
        amountPaise,
        currency: "INR",
        paymentMode: data.paymentMode,
        status: "PENDING",
        isAnonymous: data.isAnonymous,
        notes: data.notes || null,
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        donationId: donation.id,
        provider: "RAZORPAY",
        orderId: rzpOrder.id,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency,
        status: "CREATED",
        rawPayload: JSON.stringify(rzpOrder),
      },
    });

    return NextResponse.json(
      {
        configured: true,
        keyId,
        orderId: rzpOrder.id,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency,
        donationId: donation.id,
        receiptNumber: donation.receiptNumber,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Donation order error:", err);
    return NextResponse.json({ error: "Failed to initiate donation order" }, { status: 500 });
  }
}
