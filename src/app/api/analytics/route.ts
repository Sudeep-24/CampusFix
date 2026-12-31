import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const daysParam = Number(searchParams.get("days") || "30");
    const days = Number.isFinite(daysParam) && daysParam > 0 ? Math.min(365, daysParam) : 30;
    const since = new Date(Date.now() - days * 86400000);

    const [issues, buildings, categories, staff] = await Promise.all([
      prisma.issue.findMany({
        where: { createdAt: { gte: since } },
        include: {
          building: { select: { id: true, code: true, name: true, type: true } },
          category: { select: { id: true, name: true, color: true } },
          assignments: {
            where: { isActive: true },
            include: { staff: { select: { id: true, name: true } } },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.building.findMany({ orderBy: { code: "asc" } }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.user.findMany({
        where: { role: "STAFF" },
        select: { id: true, name: true, department: true },
      }),
    ]);

    const openIssues = issues.filter((i) => !["RESOLVED"].includes(i.status)).length;
    const inProgress = issues.filter((i) =>
      ["ASSIGNED", "IN_PROGRESS", "AWAITING_VERIFICATION"].includes(i.status)
    ).length;
    const resolvedIssues = issues.filter((i) => i.status === "RESOLVED").length;
    const highPriorityOpen = issues.filter(
      (i) => i.status !== "RESOLVED" && (i.priority === "HIGH" || i.priority === "CRITICAL")
    ).length;

    const resolvedWithDuration = issues.filter((i) => i.resolvedAt);
    const avgResolutionHours =
      resolvedWithDuration.length > 0
        ? resolvedWithDuration.reduce(
            (sum, i) => sum + (i.resolvedAt!.getTime() - i.createdAt.getTime()) / 3600000,
            0
          ) / resolvedWithDuration.length
        : 0;

    const resolutionRate =
      issues.length > 0 ? Math.round((resolvedIssues / issues.length) * 100) : 0;

    // By category
    const byCategory = categories
      .map((c) => {
        const count = issues.filter((i) => i.categoryId === c.id).length;
        const resolved = issues.filter((i) => i.categoryId === c.id && i.status === "RESOLVED").length;
        return { name: c.name, count, resolved, color: c.color };
      })
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    // By status
    const statusMap = new Map<string, number>();
    for (const i of issues) {
      statusMap.set(i.status, (statusMap.get(i.status) ?? 0) + 1);
    }
    const byStatus = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      label: status.replaceAll("_", " "),
      count,
    }));

    // By building + health score
    const byBuilding = buildings.map((b) => {
      const bIssues = issues.filter((i) => i.buildingId === b.id);
      const bOpen = bIssues.filter((i) => i.status !== "RESOLVED").length;
      const bResolved = bIssues.filter((i) => i.status === "RESOLVED").length;
      const bCrit = bIssues.filter((i) => i.status !== "RESOLVED" && i.priority === "CRITICAL").length;
      const healthPct = Math.max(40, Math.min(100, 100 - bOpen * 6 - bCrit * 12));
      return {
        id: b.id,
        code: b.code,
        name: b.name,
        total: bIssues.length,
        open: bOpen,
        resolved: bResolved,
        healthPct,
      };
    });

    // Staff workload
    const staffWorkload = staff.map((s) => {
      const active = issues.filter(
        (i) => i.status !== "RESOLVED" && i.assignments.some((a) => a.staffId === s.id)
      ).length;
      const completed = issues.filter(
        (i) => i.status === "RESOLVED" && i.assignments.some((a) => a.staffId === s.id)
      ).length;
      return { name: s.name ?? "Staff", department: s.department ?? "", active, completed };
    });

    // Reports over time (last 7 buckets)
    const bucketMap = new Map<string, { day: string; reported: number; resolved: number }>();
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(Date.now() - d * 86400000);
      const key = dt.toISOString().slice(0, 10);
      bucketMap.set(key, { day: dayLabels[dt.getDay()], reported: 0, resolved: 0 });
    }
    for (const i of issues) {
      const key = i.createdAt.toISOString().slice(0, 10);
      if (bucketMap.has(key)) bucketMap.get(key)!.reported++;
      if (i.resolvedAt) {
        const rKey = i.resolvedAt.toISOString().slice(0, 10);
        if (bucketMap.has(rKey)) bucketMap.get(rKey)!.resolved++;
      }
    }
    const trends = Array.from(bucketMap.values());

    // Resolution duration buckets
    const durationBuckets = [
      { label: "< 6h", count: 0 },
      { label: "6-24h", count: 0 },
      { label: "1-3d", count: 0 },
      { label: "> 3d", count: 0 },
    ];
    for (const i of resolvedWithDuration) {
      const h = (i.resolvedAt!.getTime() - i.createdAt.getTime()) / 3600000;
      if (h < 6) durationBuckets[0].count++;
      else if (h < 24) durationBuckets[1].count++;
      else if (h < 72) durationBuckets[2].count++;
      else durationBuckets[3].count++;
    }

    return NextResponse.json({
      summary: {
        total: issues.length,
        openIssues,
        inProgress,
        resolvedIssues,
        highPriorityOpen,
        avgResolutionHours: Number(avgResolutionHours.toFixed(1)),
        resolutionRate,
      },
      byCategory,
      byStatus,
      byBuilding,
      staffWorkload,
      trends,
      durationBuckets,
    });
  } catch (err) {
    console.error("Analytics GET error:", err);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
