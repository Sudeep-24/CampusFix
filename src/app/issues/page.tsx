"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, PlusCircle, ThumbsUp, Filter, MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/app-context";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import { VoiceInputButton } from "@/components/voice-controls";
import { DEMO_ISSUES } from "@/lib/demo-data";
import { STATUS_ORDER, formatRelativeDate } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface IssueListItem {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: PriorityLevel;
  priorityScore: number;
  supporterCount: number;
  createdAt: string;
  building: { id: string; code: string; name: string };
  category: { id: string; name: string; color: string };
}

function IssuesListContent() {
  const params = useSearchParams();
  const { isDemoMode } = useApp();
  const [issues, setIssues] = useState<IssueListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [priority, setPriority] = useState(params.get("priority") ?? "");

  useEffect(() => {
    if (isDemoMode) {
      setIssues(
        DEMO_ISSUES.map((d) => ({
          id: d.id,
          ticketNumber: d.ticketNumber,
          title: d.title,
          description: d.description,
          status: d.status,
          priority: d.priority,
          priorityScore: d.priorityScore,
          supporterCount: d.supporterCount,
          createdAt: d.createdAt,
          building: { id: d.buildingId, code: d.buildingCode, name: d.buildingName },
          category: { id: d.categorySlug, name: d.categoryName, color: d.categoryColor },
        }))
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (status) qs.set("status", status);
    if (priority) qs.set("priority", priority);

    fetch(`/api/issues?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => setIssues(Array.isArray(d.issues) ? d.issues : []))
      .catch(() => setIssues([]))
      .finally(() => setLoading(false));
  }, [isDemoMode, q, status, priority]);

  const displayed = isDemoMode
    ? issues.filter((i) => {
        const matchQ =
          !q ||
          i.title.toLowerCase().includes(q.toLowerCase()) ||
          i.building.name.toLowerCase().includes(q.toLowerCase()) ||
          i.ticketNumber.toLowerCase().includes(q.toLowerCase());
        const matchS = !status || i.status === status;
        const matchP = !priority || i.priority === priority;
        return matchQ && matchS && matchP;
      })
    : issues;

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">All Campus Issues</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse, filter, search by voice, and support open campus maintenance tickets.
          </p>
        </div>
        <Link
          href="/issues/new"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-teal-500/20"
        >
          <PlusCircle className="h-4 w-4" /> Report Issue
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="relative flex flex-1 min-w-[240px] items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, ticket, building..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-12 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
          />
          <div className="absolute right-1.5">
            <VoiceInputButton onTranscript={(txt) => setQ(txt)} className="p-1.5" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">All Statuses</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#0e1a2e]">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No issues match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStatus("");
              setPriority("");
            }}
            className="mt-3 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-teal-50 dark:bg-slate-800 dark:text-slate-200"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {displayed.map((issue) => (
            <Link
              key={issue.id}
              href={issue.id.startsWith("demo-") ? `/issues/new` : `/issues/${issue.id}`}
              className="group flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    {issue.ticketNumber}
                  </span>
                  <PriorityPill priority={issue.priority} />
                </div>
                <h3 className="mt-2 line-clamp-2 text-base font-bold group-hover:text-teal-600">
                  {issue.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {issue.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <StatusPill status={issue.status} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <ThumbsUp className="h-3 w-3 text-teal-600" /> {issue.supporterCount}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0" /> {issue.building.code} · {issue.category.name}
                  </span>
                  <span>{formatRelativeDate(issue.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function IssuesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading issues...</div>}>
      <IssuesListContent />
    </Suspense>
  );
}
