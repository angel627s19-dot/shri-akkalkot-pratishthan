import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { DONATION_CATEGORY_LABELS, formatDateTime, formatINRFromPaise } from "@/lib/format";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("donations.view", req.headers);
  if (auth.error) return auth.error;

  const format = req.nextUrl.searchParams.get("format") || "xlsx";
  const status = req.nextUrl.searchParams.get("status") || "ALL";
  const paymentMode = req.nextUrl.searchParams.get("paymentMode") || "ALL";

  const donations = await prisma.donation.findMany({
    where: {
      deletedAt: null,
      ...(status !== "ALL" ? { status } : {}),
      ...(paymentMode !== "ALL" ? { paymentMode } : {}),
    },
    orderBy: { donatedAt: "desc" },
    include: { donor: true },
  });

  await logAudit({
    actorUserId: auth.user.id,
    action: "DONATIONS_EXPORTED",
    entityType: "Donation",
    summary: `Exported ${donations.length} donation records as ${format.toUpperCase()}`,
  });

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFillColor(101, 0, 0);
    doc.rect(0, 0, 297, 22, "F");
    doc.setTextColor(255, 244, 223);
    doc.setFontSize(14);
    doc.text("Shri Akkalkot Pratishthan — Donations Report", 14, 14);

    autoTable(doc, {
      startY: 28,
      head: [["Receipt #", "Donor Name", "Email / Phone", "Category", "Amount", "Mode", "Status", "Date"]],
      body: donations.map((d) => [
        d.receiptNumber,
        d.isAnonymous ? "Anonymous Devotee" : d.donor.fullName,
        d.isAnonymous ? "Protected" : `${d.donor.email}\n${d.donor.phone}`,
        DONATION_CATEGORY_LABELS[d.category] || d.category,
        formatINRFromPaise(d.amountPaise),
        d.paymentMode,
        d.status,
        formatDateTime(d.donatedAt),
      ]),
      headStyles: { fillColor: [101, 0, 0], textColor: [255, 244, 223] },
      alternateRowStyles: { fillColor: [255, 248, 232] },
    });

    const buffer = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Donations-Report-${new Date().toISOString().slice(0, 10)}.pdf"`,
      },
    });
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Donations");
  sheet.columns = [
    { header: "Receipt #", key: "receiptNumber", width: 20 },
    { header: "Donor Name", key: "donorName", width: 24 },
    { header: "Email", key: "email", width: 28 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Category", key: "category", width: 24 },
    { header: "Amount (INR)", key: "amount", width: 16 },
    { header: "Payment Mode", key: "paymentMode", width: 16 },
    { header: "Transaction ID", key: "transactionId", width: 24 },
    { header: "Status", key: "status", width: 14 },
    { header: "Date & Time", key: "donatedAt", width: 24 },
  ];

  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF650000" } };

  for (const d of donations) {
    sheet.addRow({
      receiptNumber: d.receiptNumber,
      donorName: d.isAnonymous ? "Anonymous Devotee" : d.donor.fullName,
      email: d.isAnonymous ? "Protected" : d.donor.email,
      phone: d.isAnonymous ? "Protected" : d.donor.phone,
      category: DONATION_CATEGORY_LABELS[d.category] || d.category,
      amount: Math.round(d.amountPaise / 100),
      paymentMode: d.paymentMode,
      transactionId: d.transactionId || "",
      status: d.status,
      donatedAt: formatDateTime(d.donatedAt),
    });
  }

  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Donations-Report-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
