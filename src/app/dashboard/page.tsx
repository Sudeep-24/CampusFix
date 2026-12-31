"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  PlusCircle,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  ThumbsUp,
  MapPin,
  Volume2,
  List,
  Map as MapIcon,
  CalendarDays,
  Building2,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/app-context";
import { CampusMap } from "@/components/campus-map";
import { StatusPill, PriorityPill, SegmentedHealthBar } from "@/components/ui-badges";
import { DEMO_BUILDINGS, DEMO_ISSUES, DEMO_TRENDS } from "@/lib/demo-data";
import { formatDurationHours, formatRelativeDate, STATUS_META } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface LiveIssue {
  id: string;
  ticketNumber: string;
  title: string;
  status: IssueStatus;
  priority: PriorityLevel;
  priorityScore: number;
  supporterCount: number;
  createdAt: string;
  latitude?: number | null;
  longitude?: number | null;
  building: { id: string; code: string; name: string; type: string; latitude: number; longitude: number };
  category: { id: string; name: string; color: string };
}

interface AnalyticsPayload {
  summary: {
    total: number;
    openIssues: number;
    inProgress: number;
    resolvedIssues: number;
    highPriorityOpen: number;
    avgResolutionHours: number;
    resolutionRate: number;
  };
  byCategory: { name: string; count: number; resolved: number; color: string }[];
  byStatus?: { status: string; label: string; count: number }[];
  byBuilding: { id: string; code: string; name: string; total: number; open: number; resolved: number; healthPct: number }[];
  trends: { day: string; reported: number; resolved: number }[];
}

const STATUS_CHART_COLORS: Record<string, string> = {
  SUBMITTED: "#64748b",
  UNDER_REVIEW: "#0ea5e9",
  ASSIGNED: "#6366f1",
  IN_PROGRESS: "#0d9488",
  AWAITING_VERIFICATION: "#f59e0b",
  RESOLVED: "#059669",
  REOPENED: "#e11d48",
};

function RadialRing({ value, label, color }: { value: number; label: string; color: string }) {
  const safeVal = Math.max(0, Math.min(100, value));
  const data = [
    { name: label, value: safeVal },
    { name: "Remaining", value: 100 - safeVal },
  ];
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[86px] w-[86px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={31}
              outerRadius={39}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(148,163,184,0.18)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[15px] font-bold tabular-nums text-[var(--text-primary)]">
            {safeVal}%
          </span>
        </div>
      </div>
      <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {label}
      </span>
    </div>
  );
}

function MiniSparkline({
  data,
  dataKey,
  color,
}: {
  data: { value: number }[];
  dataKey: string;
  color: string;
}) {
  return (
    <div className="h-9 w-20 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function DashboardPage() {
  const { t, isDemoMode, selectedCampus, speak } = useApp();
  const [liveIssues, setLiveIssues] = useState<LiveIssue[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [mapView, setMapView] = useState<"map" | "list">("map");
  const [loading, setLoading] = useState(true);
  const [formattedDate, setFormattedDate] = useState("");

  useEffect(() => {
    setFormattedDate(
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      fetch("/api/issues").then((r) => r.json()),
      fetch("/api/analytics?days=30").then((r) => r.json()),
    ])
      .then(([issuesRes, analyticsRes]) => {
        if (Array.isArray(issuesRes.issues)) setLiveIssues(issuesRes.issues);
        if (analyticsRes.summary) setAnalytics(analyticsRes);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isDemoMode]);

  const data = useMemo(() => {
    if (isDemoMode) {
      const openIssues = DEMO_ISSUES.filter((i) => i.status !== "RESOLVED").length;
      const inProgress = DEMO_ISSUES.filter((i) =>
        ["ASSIGNED", "IN_PROGRESS", "AWAITING_VERIFICATION"].includes(i.status)
      ).length;
      const resolvedIssues = DEMO_ISSUES.filter((i) => i.status === "RESOLVED").length;
      const byCategory = [
        { name: "Electrical", count: 8, resolved: 6, color: "#0f172a" },
        { name: "Wi-Fi", count: 11, resolved: 8, color: "#0d9488" },
        { name: "Plumbing", count: 6, resolved: 4, color: "#0284c7" },
        { name: "Cleanliness", count: 9, resolved: 8, color: "#059669" },
        { name: "Equipment", count: 5, resolved: 4, color: "#64748b" },
        { name: "Hostel", count: 7, resolved: 5, color: "#d97706" },
      ];
      const byStatus = [
        { status: "SUBMITTED", label: "Submitted", count: 1 },
        { status: "UNDER_REVIEW", label: "Under Review", count: 1 },
        { status: "ASSIGNED", label: "Assigned", count: 1 },
        { status: "IN_PROGRESS", label: "In Progress", count: 1 },
        { status: "AWAITING_VERIFICATION", label: "Verification", count: 1 },
        { status: "RESOLVED", label: "Resolved", count: 2 },
      ];
      return {
        summary: {
          total: DEMO_ISSUES.length,
          openIssues,
          inProgress,
          resolvedIssues,
          highPriorityOpen: DEMO_ISSUES.filter(
            (i) => i.status !== "RESOLVED" && (i.priority === "HIGH" || i.priority === "CRITICAL")
          ).length,
          avgResolutionHours: 14.6,
          resolutionRate: 78,
        },
        buildings: DEMO_BUILDINGS.map((b) => ({
          id: b.id,
          code: b.code,
          name: b.name,
          type: b.type,
          latitude: b.latitude,
          longitude: b.longitude,
          openIssues: b.openIssues,
          healthPct: b.healthPct,
        })),
        issues: DEMO_ISSUES.map((i) => ({
          id: i.id,
          ticketNumber: i.ticketNumber,
          title: i.title,
          status: i.status,
          priority: i.priority,
          priorityScore: i.priorityScore,
          supporterCount: i.supporterCount,
          createdAt: i.createdAt,
          latitude: i.latitude,
          longitude: i.longitude,
          buildingName: i.buildingName,
          buildingCode: i.buildingCode,
          buildingId: i.buildingId,
          categoryName: i.categoryName,
        })),
        trends: DEMO_TRENDS,
        byCategory,
        byStatus,
      };
    }

    const statusCounts = new Map<string, number>();
    for (const issue of liveIssues) {
      statusCounts.set(issue.status, (statusCounts.get(issue.status) ?? 0) + 1);
    }
    const derivedStatus =
      analytics?.byStatus && analytics.byStatus.length > 0
        ? analytics.byStatus
        : Array.from(statusCounts.entries()).map(([status, count]) => ({
            status,
            label: STATUS_META[status as IssueStatus]?.label ?? status.replaceAll("_", " "),
            count,
          }));

    return {
      summary: analytics?.summary ?? {
        total: liveIssues.length,
        openIssues: liveIssues.filter((i) => i.status !== "RESOLVED").length,
        inProgress: liveIssues.filter((i) =>
          ["ASSIGNED", "IN_PROGRESS", "AWAITING_VERIFICATION"].includes(i.status)
        ).length,
        resolvedIssues: liveIssues.filter((i) => i.status === "RESOLVED").length,
        highPriorityOpen: liveIssues.filter(
          (i) => i.status !== "RESOLVED" && (i.priority === "HIGH" || i.priority === "CRITICAL")
        ).length,
        avgResolutionHours: 0,
        resolutionRate: 0,
      },
      buildings: (analytics?.byBuilding ?? []).map((b) => {
        const sample = DEMO_BUILDINGS.find((d) => d.code === b.code);
        const matchIssue = liveIssues.find((i) => i.building.id === b.id);
        return {
          id: b.id,
          code: b.code,
          name: b.name,
          type: matchIssue?.building.type ?? sample?.type ?? "Academic",
          latitude: matchIssue?.building.latitude ?? sample?.latitude ?? 12.7303,
          longitude: matchIssue?.building.longitude ?? sample?.longitude ?? 77.7074,
          openIssues: b.open,
          healthPct: b.healthPct,
        };
      }),
      issues: liveIssues.map((i) => ({
        id: i.id,
        ticketNumber: i.ticketNumber,
        title: i.title,
        status: i.status,
        priority: i.priority,
        priorityScore: i.priorityScore,
        supporterCount: i.supporterCount,
        createdAt: i.createdAt,
        latitude: i.latitude ?? i.building.latitude,
        longitude: i.longitude ?? i.building.longitude,
        buildingName: i.building.name,
        buildingCode: i.building.code,
        buildingId: i.building.id,
        categoryName: i.category.name,
      })),
      trends: analytics?.trends ?? DEMO_TRENDS,
      byCategory: analytics?.byCategory ?? [],
      byStatus: derivedStatus,
    };
  }, [isDemoMode, liveIssues, analytics]);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(data.issues.map((i) => i.categoryName)));
    return unique.slice(0, 6);
  }, [data.issues]);

  const filteredIssues = useMemo(() => {
    return data.issues.filter((i) => {
      const matchBld = !selectedBuildingId || i.buildingId === selectedBuildingId;
      const matchCat = selectedCategory === "ALL" || i.categoryName === selectedCategory;
      return matchBld && matchCat;
    });
  }, [data.issues, selectedBuildingId, selectedCategory]);

  const highPriorityQueue = useMemo(() => {
    return data.issues
      .filter((i) => i.status !== "RESOLVED" && (i.priority === "CRITICAL" || i.priority === "HIGH"))
      .slice(0, 4);
  }, [data.issues]);

  const reportedSpark = data.trends.map((d) => ({ value: d.reported }));
  const resolvedSpark = data.trends.map((d) => ({ value: d.resolved }));
  const activeSpark = data.trends.map((d) => ({ value: Math.max(0, d.reported - d.resolved + 1) }));

  return (
    <AppShell>
      {/* 1. REFINED HEADER (clean, architectural, non-generic) */}
      <div className="mb-5 flex flex-col gap-4 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {selectedCampus}
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {formattedDate || "Operations Snapshot"}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
            Campus Overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              speak(
                `Campus Overview for ${selectedCampus}. ${data.summary.openIssues} open issues, ${data.summary.inProgress} in progress, ${data.summary.resolvedIssues} resolved. Average resolution time ${formatDurationHours(data.summary.avgResolutionHours)}.`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-teal-500 hover:text-teal-700 dark:text-slate-300"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Read Summary</span>
          </button>
          <Link
            href="/issues/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0b1628] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>{t("hero.ctaReport")}</span>
          </Link>
        </div>
      </div>

      {/* 2. SUMMARY CARDS (4 crisp CampusHub-inspired KPI cards with real trend sparklines) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: t("kpi.openIssues"),
            value: data.summary.openIssues,
            meta: `${data.summary.highPriorityOpen} urgent / high priority`,
            accent: "text-amber-600 dark:text-amber-400",
            iconWrap: "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
            icon: AlertTriangle,
            spark: reportedSpark,
            sparkColor: "#d97706",
          },
          {
            label: t("kpi.inProgress"),
            value: data.summary.inProgress,
            meta: "Assigned & awaiting verification",
            accent: "text-sky-600 dark:text-sky-400",
            iconWrap: "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900",
            icon: Activity,
            spark: activeSpark,
            sparkColor: "#0284c7",
          },
          {
            label: t("kpi.resolvedIssues"),
            value: data.summary.resolvedIssues,
            meta: `${data.summary.resolutionRate}% resolution rate`,
            accent: "text-emerald-600 dark:text-emerald-400",
            iconWrap: "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
            icon: CheckCircle2,
            spark: resolvedSpark,
            sparkColor: "#059669",
          },
          {
            label: t("kpi.avgResolution"),
            value: formatDurationHours(data.summary.avgResolutionHours),
            meta: "Target SLA: under 24 hours",
            accent: "text-teal-600 dark:text-teal-400",
            iconWrap: "bg-teal-50 text-teal-700 border-teal-200/70 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900",
            icon: Clock,
            spark: resolvedSpark,
            sparkColor: "#0d9488",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 dark:hover:border-slate-700 sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${kpi.iconWrap}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {kpi.label}
                  </span>
                </div>
                <MiniSparkline data={kpi.spark} dataKey="value" color={kpi.sparkColor} />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {kpi.value}
                </span>
                <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${kpi.accent}`}>
                  <TrendingUp className="h-3 w-3" />
                  Live
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.meta}</p>
            </div>
          );
        })}
      </div>

      {/* 3. MAP-FIRST OPERATIONS CENTER (Image 2 Helios inspired) */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Main Interactive Campus Map Card */}
        <section className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-8">
          {/* Map Card Toolbar */}
          <div className="flex flex-col gap-3 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <h2 className="text-[15px] font-semibold tracking-tight">{t("card.campusMap")}</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {filteredIssues.length} pins
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Select a building or category to inspect live operational status across campus.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 self-start">
              <button
                type="button"
                onClick={() => setMapView("map")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                  mapView === "map"
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Map
              </button>
              <button
                type="button"
                onClick={() => setMapView("list")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                  mapView === "list"
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
                }`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
            </div>
          </div>

          {/* Filter Strip: Category + Building Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)]/60 px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  selectedCategory === "ALL"
                    ? "bg-[#0b1628] text-white dark:bg-teal-600"
                    : "bg-[var(--surface)] text-slate-600 border border-[var(--border)] hover:border-teal-500 dark:text-slate-300"
                }`}
              >
                All Categories
              </button>
              {categoryOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(selectedCategory === cat ? "ALL" : cat)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                    selectedCategory === cat
                      ? "bg-teal-600 text-white"
                      : "bg-[var(--surface)] text-slate-600 border border-[var(--border)] hover:border-teal-500 dark:text-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {selectedBuildingId && (
              <button
                type="button"
                onClick={() => setSelectedBuildingId(null)}
                className="text-[11px] font-semibold text-teal-600 hover:underline dark:text-teal-400"
              >
                Reset building zoom
              </button>
            )}
          </div>

          {/* Map or Compact List Body */}
          <div className="p-4 flex-1">
            {mapView === "map" ? (
              <>
                <CampusMap
                  buildings={data.buildings}
                  issues={filteredIssues}
                  selectedBuildingId={selectedBuildingId}
                  heightClass="h-[430px]"
                />
                {/* Status Legend Strip */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-3">
                    {(["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS", "AWAITING_VERIFICATION", "RESOLVED", "REOPENED"] as IssueStatus[]).map((st) => (
                      <span key={st} className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: STATUS_META[st].markerHex }}
                        />
                        {STATUS_META[st].label}
                      </span>
                    ))}
                  </div>
                  <Link href="/map" className="font-semibold text-teal-600 hover:underline dark:text-teal-400">
                    Open full screen map →
                  </Link>
                </div>
              </>
            ) : (
              <div className="max-h-[455px] space-y-2 overflow-y-auto pr-1">
                {filteredIssues.length === 0 ? (
                  <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-slate-500">
                    No issues match the selected filters.
                  </div>
                ) : (
                  filteredIssues.map((issue) => (
                    <Link
                      key={issue.id}
                      href={issue.id.startsWith("demo-") ? "/issues" : `/issues/${issue.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 transition hover:border-teal-500"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span className="font-mono font-semibold">{issue.ticketNumber}</span>
                          <span>·</span>
                          <span>{issue.buildingCode}</span>
                          <span>·</span>
                          <span>{issue.categoryName}</span>
                        </div>
                        <div className="mt-0.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                          {issue.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <PriorityPill priority={issue.priority} />
                        <StatusPill status={issue.status} />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right Operations Column: High-Priority Panel + Building Health */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* High-Priority Issues (restrained amber/rose accents) */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h2 className="text-[14px] font-semibold tracking-tight">{t("card.highPriority")}</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Urgent unresolved queue</p>
                </div>
              </div>
              <Link
                href="/issues?priority=HIGH"
                className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
              >
                {t("common.viewAll")}
              </Link>
            </div>

            <div className="mt-3.5 space-y-2">
              {highPriorityQueue.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-slate-500">
                  No urgent unresolved issues right now.
                </div>
              ) : (
                highPriorityQueue.map((item) => {
                  const isCrit = item.priority === "CRITICAL";
                  return (
                    <Link
                      key={item.id}
                      href={item.id.startsWith("demo-") ? "/issues" : `/issues/${item.id}`}
                      className={`block rounded-xl border p-3 transition hover:shadow-xs ${
                        isCrit
                          ? "border-rose-200/80 bg-rose-50/45 hover:border-rose-300 dark:border-rose-900/60 dark:bg-rose-950/20"
                          : "border-amber-200/80 bg-amber-50/35 hover:border-amber-300 dark:border-amber-900/60 dark:bg-amber-950/15"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {item.ticketNumber} · {item.buildingCode}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                            isCrit
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>
                      <div className="mt-1 line-clamp-1 text-xs font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{formatRelativeDate(item.createdAt)}</span>
                        <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                          <ThumbsUp className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                          {item.supporterCount}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </section>

          {/* Compact Building Health Panel (Helios Asset Health inspired) */}
          <section className="flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold tracking-tight">{t("card.buildingHealth")}</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Click zone to zoom map</p>
              </div>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {data.buildings.length} zones
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {data.buildings.slice(0, 5).map((b) => {
                const colorClass =
                  b.healthPct >= 88
                    ? "bg-emerald-500"
                    : b.healthPct >= 76
                    ? "bg-teal-500"
                    : "bg-amber-500";
                const active = selectedBuildingId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBuildingId(active ? null : b.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/30"
                        : "border-[var(--border)] bg-[var(--surface-muted)]/60 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-[var(--text-primary)]">
                        {b.code} <span className="font-normal text-slate-500">· {b.name}</span>
                      </span>
                      <span className="font-bold tabular-nums text-[var(--text-primary)]">
                        {b.healthPct}%
                      </span>
                    </div>
                    <SegmentedHealthBar percent={b.healthPct} colorClass={colorClass} segments={20} />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* 4. MODULAR ANALYTICS ROW (Image 3 CampusHub inspired) */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Resolution Trends */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">{t("card.resolutionTrends")}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Reported vs resolved (last 7 days)</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-teal-600" /> Reported</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Resolved</span>
            </div>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trends} margin={{ top: 5, right: 6, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="cfReported" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cfResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e4e8ef",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="reported" stroke="#0d9488" strokeWidth={2} fill="url(#cfReported)" />
                <Area type="monotone" dataKey="resolved" stroke="#059669" strokeWidth={2} fill="url(#cfResolved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Issues by Category */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">{t("card.categoryDistribution")}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Volume by campus category</p>
            </div>
            <Link href="/analytics" className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400">
              Details
            </Link>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byCategory} margin={{ top: 5, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} interval={0} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "rgba(148,163,184,0.1)" }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e4e8ef",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 2, 2]} maxBarSize={28}>
                  {data.byCategory.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color || "#0d9488"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Status Distribution & Performance Rings */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-3">
          <div className="mb-3">
            <h2 className="text-[15px] font-semibold tracking-tight">Status Distribution</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">SLA & lifecycle balance</p>
          </div>

          <div className="flex items-center justify-around py-2">
            <RadialRing value={data.summary.resolutionRate} label="Resolved" color="#059669" />
            <RadialRing
              value={
                data.summary.total > 0
                  ? Math.round(((data.summary.total - data.summary.highPriorityOpen) / data.summary.total) * 100)
                  : 100
              }
              label="Normal SLA"
              color="#0d9488"
            />
          </div>

          <div className="mt-2 space-y-1.5 border-t border-[var(--border)] pt-3">
            {data.byStatus.slice(0, 4).map((s) => (
              <div key={s.status} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: STATUS_CHART_COLORS[s.status] ?? "#64748b" }}
                  />
                  {s.label}
                </span>
                <span className="font-semibold tabular-nums">{s.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5. RECENT REPORTS SECTION */}
      <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">{t("card.recentReports")}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {loading
                ? "Loading latest reports from database..."
                : `Showing ${Math.min(6, filteredIssues.length)} recent reports`}
            </p>
          </div>
          <Link
            href="/issues"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-teal-500 hover:text-teal-700"
          >
            {t("common.viewAll")} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-2.5 pr-4">Issue</th>
                <th className="pb-2.5 pr-4">Category</th>
                <th className="pb-2.5 pr-4">Building</th>
                <th className="pb-2.5 pr-4">Priority</th>
                <th className="pb-2.5 pr-4">Status</th>
                <th className="pb-2.5 text-right">Reported</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredIssues.slice(0, 6).map((issue) => (
                <tr key={issue.id} className="group transition-colors hover:bg-[var(--surface-muted)]/70">
                  <td className="py-3 pr-4">
                    <Link
                      href={issue.id.startsWith("demo-") ? "/issues" : `/issues/${issue.id}`}
                      className="block"
                    >
                      <div className="font-medium text-[var(--text-primary)] group-hover:text-teal-600 dark:group-hover:text-teal-400">
                        {issue.title}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">{issue.ticketNumber}</div>
                    </Link>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                    {issue.categoryName}
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {issue.buildingCode}
                  </td>
                  <td className="py-3 pr-4">
                    <PriorityPill priority={issue.priority} />
                  </td>
                  <td className="py-3 pr-4">
                    <StatusPill status={issue.status} />
                  </td>
                  <td className="py-3 text-right text-xs text-slate-500 tabular-nums">
                    {formatRelativeDate(issue.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
