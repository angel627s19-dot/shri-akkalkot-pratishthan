import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { prisma } from "@/lib/prisma";
import { getSessionUser, userHasPermission } from "@/lib/auth";
import { createReceiptAccessToken } from "@/lib/crypto";
import { DONATION_CATEGORY_LABELS, formatDateTime, formatINRFromPaise } from "@/lib/format";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ receiptNumber: string }> }
) {
  const { receiptNumber } = await context.params;
  const tokenParam = req.nextUrl.searchParams.get("token");

  const donation = await prisma.donation.findUnique({
    where: { receiptNumber },
    include: { donor: true },
  });

  if (!donation || donation.deletedAt) {
    return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  }

  const user = await getSessionUser();
  const isAdmin = userHasPermission(user, "donations.view");
  const isOwner = Boolean(user && donation.userId === user.id);
  const hasValidToken = Boolean(tokenParam && tokenParam === createReceiptAccessToken(receiptNumber));

  if (!isAdmin && !isOwner && !hasValidToken) {
    return NextResponse.json({ error: "Unauthorized to access this receipt" }, { status: 403 });
  }

  const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // Outer ornamental border
  doc.setDrawColor(139, 0, 0);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, 190, 277);
  doc.setDrawColor(244, 180, 0);
  doc.setLineWidth(0.5);
  doc.rect(13, 13, 184, 271);

  // Maroon Header Banner
  doc.setFillColor(101, 0, 0);
  doc.rect(13, 13, 184, 38, "F");
  doc.setTextColor(244, 180, 0);
  doc.setFontSize(11);
  doc.text("|| SHRI SWAMI SAMARTH ||", 105, 22, { align: "center" });

  doc.setTextColor(255, 244, 223);
  doc.setFontSize(19);
  doc.text(setting?.orgName || "Shri Akkalkot Pratishthan", 105, 32, { align: "center" });
  doc.setFontSize(11);
  doc.text("Swami Samarth Math, Sangli, Maharashtra - 416416", 105, 40, { align: "center" });
  doc.setFontSize(9);
  doc.text(
    `Email: ${setting?.contactEmail || "info@akkalkotpratishthan.org"} | Tel: ${setting?.contactPhone || "+91 94212 34567"}`,
    105,
    46,
    { align: "center" }
  );

  // Title
  doc.setTextColor(101, 0, 0);
  doc.setFontSize(15);
  doc.text("OFFICIAL DONATION RECEIPT", 105, 64, { align: "center" });

  doc.setDrawColor(244, 180, 0);
  doc.line(35, 68, 175, 68);

  // Receipt Summary Box
  doc.setFillColor(255, 244, 223);
  doc.roundedRect(20, 76, 170, 115, 3, 3, "FD");

  const rows: Array<[string, string]> = [
    ["Receipt Number", donation.receiptNumber],
    ["Date & Time", formatDateTime(donation.donatedAt)],
    ["Donor Name", donation.isAnonymous ? "Anonymous Devotee" : donation.donor.fullName],
    ["Email / Phone", donation.isAnonymous ? "Protected (Anonymous)" : `${donation.donor.email} / ${donation.donor.phone}`],
    ["Seva / Category", DONATION_CATEGORY_LABELS[donation.category] || donation.category],
    ["Amount Offered", `${formatINRFromPaise(donation.amountPaise)} (${donation.currency})`],
    ["Payment Mode", donation.paymentMode],
    ["Transaction ID", donation.transactionId || "Pending"],
    ["UTR / Reference", donation.utrNumber || "N/A"],
    ["Verification Status", donation.status],
  ];

  let y = 88;
  for (const [label, val] of rows) {
    doc.setFontSize(10.5);
    doc.setTextColor(101, 0, 0);
    doc.text(`${label}:`, 28, y);
    doc.setTextColor(45, 24, 16);
    doc.text(String(val), 82, y);
    doc.setDrawColor(235, 210, 160);
    doc.line(26, y + 3, 184, y + 3);
    y += 10.5;
  }

  doc.setTextColor(90, 55, 40);
  doc.setFontSize(10);
  doc.text(
    "May Shri Swami Samarth Maharaj bless you and your family with peace, prosperity, and divine grace.",
    105,
    210,
    { align: "center" }
  );

  doc.setTextColor(101, 0, 0);
  doc.setFontSize(11);
  doc.text("For Shri Akkalkot Pratishthan, Sangli", 150, 245, { align: "center" });
  doc.line(120, 238, 180, 238);
  doc.setFontSize(9);
  doc.setTextColor(120, 90, 70);
  doc.text("System-generated verified trust receipt", 105, 272, { align: "center" });

  const pdfBytes = doc.output("arraybuffer");

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Receipt-${donation.receiptNumber}.pdf"`,
    },
  });
}
