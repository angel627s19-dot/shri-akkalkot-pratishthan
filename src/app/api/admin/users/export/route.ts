import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { formatDateShort } from "@/lib/format";

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("users.manage", req.headers);
  if (auth.error) return auth.error;

  const format = req.nextUrl.searchParams.get("format") || "xlsx";
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { role: true },
  });

  if (format === "pdf") {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFillColor(101, 0, 0);
    doc.rect(0, 0, 297, 22, "F");
    doc.setTextColor(255, 244, 223);
    doc.setFontSize(14);
    doc.text("Shri Akkalkot Pratishthan — Users Directory", 14, 14);

    autoTable(doc, {
      startY: 28,
      head: [["Name", "Email", "Phone", "Role", "Status", "Joined"]],
      body: users.map((u) => [
        u.name,
        u.email,
        u.phone || "-",
        u.role.displayName,
        u.status,
        formatDateShort(u.createdAt),
      ]),
      headStyles: { fillColor: [101, 0, 0], textColor: [255, 244, 223] },
    });

    return new NextResponse(Buffer.from(doc.output("arraybuffer")), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Users-Directory-${new Date().toISOString().slice(0, 10)}.pdf"`,
      },
    });
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Users");
  ws.columns = [
    { header: "Name", key: "name", width: 24 },
    { header: "Email", key: "email", width: 30 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Role", key: "role", width: 22 },
    { header: "Status", key: "status", width: 14 },
    { header: "Joined On", key: "joinedAt", width: 18 },
  ];
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF650000" } };

  for (const u of users) {
    ws.addRow({
      name: u.name,
      email: u.email,
      phone: u.phone || "",
      role: u.role.displayName,
      status: u.status,
      joinedAt: formatDateShort(u.createdAt),
    });
  }

  return new NextResponse(Buffer.from(await wb.xlsx.writeBuffer()), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Users-Directory-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
