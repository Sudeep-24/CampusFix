import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function escapeCsv(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export async function GET() {
  try {
    const issues = await prisma.issue.findMany({
      include: {
        building: { select: { code: true, name: true } },
        category: { select: { name: true } },
        reporter: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const header = [
      "Ticket",
      "Title",
      "Status",
      "Priority",
      "Score",
      "Urgency",
      "Category",
      "Building",
      "Floor",
      "Location",
      "Supporters",
      "Reporter",
      "Created At",
      "Resolved At",
    ].join(",");

    const rows = issues.map((i) =>
      [
        i.ticketNumber,
        i.title,
        i.status,
        i.priority,
        i.priorityScore,
        i.urgency,
        i.category.name,
        `${i.building.code} - ${i.building.name}`,
        i.floor ?? "",
        i.locationDetail ?? "",
        i.supporterCount,
        i.reporter.name ?? i.reporter.email,
        i.createdAt.toISOString(),
        i.resolvedAt?.toISOString() ?? "",
      ]
        .map(escapeCsv)
        .join(",")
    );

    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="campus-fix-report-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    console.error("CSV export error:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
