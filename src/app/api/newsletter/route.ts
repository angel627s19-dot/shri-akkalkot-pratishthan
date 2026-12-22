import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const rl = checkRateLimit(`newsletter:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many subscription requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { isActive: true, unsubscribedAt: null, name: parsed.data.name || undefined },
      create: { email, name: parsed.data.name || null, isActive: true },
    });

    return NextResponse.json(
      { ok: true, message: "Subscribed to Swami Samarth Math updates & Utsav notifications!" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json({ error: "Unable to subscribe right now" }, { status: 500 });
  }
}
