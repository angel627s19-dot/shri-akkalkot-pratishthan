import React from "react";
import { getSiteSettingsSafe } from "@/lib/settings";
import { getSessionUser } from "@/lib/auth";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";
import { DonateClient } from "@/components/public/DonateClient";
import { NewsletterWaveBanner } from "@/components/public/NewsletterWaveBanner";

export const dynamic = "force-dynamic";

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; amount?: string }>;
}) {
  const sp = await searchParams;
  const [settings, user] = await Promise.all([getSiteSettingsSafe(), getSessionUser()]);
  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );

  return (
    <PublicLayoutShell>
      <PublicHero
        title="Donations & Nidhi"
        marathiSubtitle="दानधर्म आणि अन्नदान सेवा"
        marathiQuote="जिथे सेवा आणि दान, तिथेच स्वामींची अखंड कृपा..."
        breadcrumbLabel="Donations"
      />
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8">
        <DonateClient
          enabled={settings.enableOnlineDonations}
          allowAnonymous={settings.allowAnonymousDonations}
          razorpayConfigured={razorpayConfigured}
          initialCategory={sp.category}
          initialAmount={sp.amount ? Number(sp.amount) : 501}
          user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
        />
      </section>
      <NewsletterWaveBanner />
    </PublicLayoutShell>
  );
}
