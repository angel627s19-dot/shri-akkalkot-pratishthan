import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { INITIATIVE_LABELS, formatDateShort } from "@/lib/format";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("volunteers.manage", req.headers);
  if (auth.error) return auth.error;

  const format = req.nextUrl.searchParams.get("format") || "xlsx";
  const volunteers = await prisma.volunteer.findMany({
    where: { deletedAt: null },
    orderBy: { joinedAt: "desc" },
  });

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFillColor(101, 0, 0);
    doc.rect(0, 0, 297, 22, "F");
    doc.setTextColor(255, 244, 223);
    doc.setFontSize(14);
    doc.text("Shri Akkalkot Pratishthan — Sevabhav Volunteers Report", 14, 14);

    autoTable(doc, {
      startY: 28,
      head: [["Name", "Email", "Phone", "Role", "Initiative", "Hours", "Status", "Joined"]],
      body: volunteers.map((v) => [
        v.fullName,
        v.email,
        v.phone,
        v.roleTitle,
        INITIATIVE_LABELS[v.initiative] || v.initiative,
        String(v.serviceHours),
        v.status,
        formatDateShort(v.joinedAt),
      ]),
      headStyles: { fillColor: [101, 0, 0], textColor: [255, 244, 223] },
    });

    return new NextResponse(Buffer.from(doc.output("arraybuffer")), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Sevabhav-Volunteers-${new Date().toISOString().slice(0, 10)}.pdf"`,
      },
    });
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Volunteers");
  ws.columns = [
    { header: "Full Name", key: "fullName", width: 24 },
    { header: "Email", key: "email", width: 28 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Role", key: "roleTitle", width: 22 },
    { header: "Initiative", key: "initiative", width: 22 },
    { header: "Service Hours", key: "serviceHours", width: 16 },
    { header: "Status", key: "status", width: 14 },
    { header: "Joined", key: "joinedAt", width: 18 },
  ];
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF650000" } };

  for (const v of volunteers) {
    ws.addRow({
      fullName: v.fullName,
      email: v.email,
      phone: v.phone,
      roleTitle: v.roleTitle,
      initiative: INITIATIVE_LABELS[v.initiative] || v.initiative,
      serviceHours: v.serviceHours,
      status: v.status,
      joinedAt: formatDateShort(v.joinedAt),
    });
  }

  return new NextResponse(Buffer.from(await wb.xlsx.writeBuffer()), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Sevabhav-Volunteers-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
