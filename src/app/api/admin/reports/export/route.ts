import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { DONATION_CATEGORY_LABELS, formatDateShort, formatINRFromPaise } from "@/lib/format";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("reports.view", req.headers);
  if (auth.error) return auth.error;

  const format = req.nextUrl.searchParams.get("format") || "xlsx";
  const reportType = req.nextUrl.searchParams.get("reportType") || "WEBSITE_ANALYTICS";
  const fromParam = req.nextUrl.searchParams.get("from");
  const toParam = req.nextUrl.searchParams.get("to");

  const dateFilter: { gte?: Date; lte?: Date } = {};
  if (fromParam) {
    const parsed = new Date(`${fromParam}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) dateFilter.gte = parsed;
  }
  if (toParam) {
    const parsed = new Date(`${toParam}T23:59:59.999Z`);
    if (!Number.isNaN(parsed.getTime())) dateFilter.lte = parsed;
  }
  const hasDateFilter = Boolean(dateFilter.gte || dateFilter.lte);

  let title = "Website Analytics Report";
  let headers: string[] = [];
  let rows: string[][] = [];

  if (reportType === "DONATIONS") {
    title = "Donations Summary Report";
    headers = ["Receipt #", "Donor", "Category", "Amount", "Mode", "Status", "Date"];
    const donations = await prisma.donation.findMany({
      where: {
        deletedAt: null,
        ...(hasDateFilter ? { donatedAt: dateFilter } : {}),
      },
      orderBy: { donatedAt: "desc" },
      include: { donor: true },
    });
    rows = donations.map((d) => [
      d.receiptNumber,
      d.isAnonymous ? "Anonymous" : d.donor.fullName,
      DONATION_CATEGORY_LABELS[d.category] || d.category,
      formatINRFromPaise(d.amountPaise),
      d.paymentMode,
      d.status,
      formatDateShort(d.donatedAt),
    ]);
  } else if (reportType === "EVENTS") {
    title = "Events & Registrations Report";
    headers = ["Event", "Category", "Date", "Time", "Location", "Registrations"];
    const events = await prisma.event.findMany({
      where: {
        deletedAt: null,
        ...(hasDateFilter ? { eventDate: dateFilter } : {}),
      },
      orderBy: { eventDate: "desc" },
      include: { _count: { select: { registrations: true } } },
    });
    rows = events.map((e) => [
      e.title,
      e.category,
      formatDateShort(e.eventDate),
      e.startTime,
      e.location,
      String(e._count.registrations),
    ]);
  } else if (reportType === "VOLUNTEERS") {
    title = "Sevabhav Volunteers Report";
    headers = ["Name", "Email", "Phone", "Role", "Initiative", "Hours", "Status"];
    const vols = await prisma.volunteer.findMany({
      where: {
        deletedAt: null,
        ...(hasDateFilter ? { joinedAt: dateFilter } : {}),
      },
      orderBy: { serviceHours: "desc" },
    });
    rows = vols.map((v) => [
      v.fullName,
      v.email,
      v.phone,
      v.roleTitle,
      v.initiative,
      String(v.serviceHours),
      v.status,
    ]);
  } else {
    title = "Website Page Views & Traffic Report";
    headers = ["Page Path", "Total Views"];
    const pages = await prisma.pageViewLog.groupBy({
      by: ["path"],
      where: hasDateFilter ? { viewedAt: dateFilter } : undefined,
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    });
    rows = pages.map((p) => [p.path, String(p._count.id)]);
  }

  await logAudit({
    actorUserId: auth.user.id,
    action: "REPORT_EXPORTED",
    entityType: "Report",
    summary: `Exported ${reportType} report as ${format.toUpperCase()}`,
  });

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFillColor(101, 0, 0);
    doc.rect(0, 0, 297, 22, "F");
    doc.setTextColor(255, 244, 223);
    doc.setFontSize(14);
    doc.text(`Shri Akkalkot Pratishthan — ${title}`, 14, 14);

    autoTable(doc, {
      startY: 28,
      head: [headers],
      body: rows,
      headStyles: { fillColor: [101, 0, 0], textColor: [255, 244, 223] },
    });

    return new NextResponse(Buffer.from(doc.output("arraybuffer")), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${reportType.toLowerCase()}-report.pdf"`,
      },
    });
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Report");
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF650000" } };
  for (const r of rows) ws.addRow(r);
  ws.columns.forEach((col) => {
    col.width = 24;
  });

  return new NextResponse(Buffer.from(await wb.xlsx.writeBuffer()), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${reportType.toLowerCase()}-report.xlsx"`,
    },
  });
}
