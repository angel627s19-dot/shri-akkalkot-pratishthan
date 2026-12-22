import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, HandCoins } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createReceiptAccessToken } from "@/lib/crypto";
import { DONATION_CATEGORY_LABELS, formatDateTime, formatINRFromPaise } from "@/lib/format";
import { PublicLayoutShell } from "@/components/public/PublicLayoutShell";
import { PublicHero } from "@/components/public/PublicHero";

export const dynamic = "force-dynamic";

export default async function MyDonationsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/my-donations");
  }

  const donations = await prisma.donation.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { donatedAt: "desc" },
  });

  return (
    <PublicLayoutShell>
      <PublicHero
        title="My Offerings"
        marathiSubtitle="माझी सेवा व दान नोंदी"
        marathiQuote="सद्भावनेने केलेले दान सदैव पावन ठरते..."
        breadcrumbLabel="My Donations"
      />
      <section className="max-w-[1140px] mx-auto px-4 sm:px-8 py-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-devotional text-2xl font-bold text-[#650000]">
              Namaskar, {user.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#6E4736]">
              Your verified donation receipts with Shri Akkalkot Pratishthan, Sangli.
            </p>
          </div>
          <Link
            href="/donate"
            className="btn-maroon px-5 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            <HandCoins className="w-4 h-4 text-[#F4B400]" />
            <span>Make New Offering</span>
          </Link>
        </div>

        <div className="devotional-card overflow-x-auto">
          {donations.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6E4736]">
              No donation records linked to your account yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="admin-header-strip text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Receipt #</th>
                  <th className="px-4 py-3">Seva Category</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6C78A]">
                {donations.map((d) => {
                  const tok = createReceiptAccessToken(d.receiptNumber);
                  return (
                    <tr key={d.id} className="hover:bg-[#FFFDF8]">
                      <td className="px-4 py-3 font-semibold text-[#650000]">{d.receiptNumber}</td>
                      <td className="px-4 py-3">{DONATION_CATEGORY_LABELS[d.category] || d.category}</td>
                      <td className="px-4 py-3 font-bold">{formatINRFromPaise(d.amountPaise)}</td>
                      <td className="px-4 py-3">{d.paymentMode}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          {d.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6E4736]">{formatDateTime(d.donatedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={`/api/donations/receipt/${d.receiptNumber}?token=${tok}`}
                          className="btn-cream px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </PublicLayoutShell>
  );
}
