"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Wrench } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import { formatRelativeDate } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface StaffIssue {
  id: string;
  ticketNumber: string;
  title: string;
  status: IssueStatus;
  priority: PriorityLevel;
  createdAt: string;
  building: { code: string; name: string };
  category: { name: string };
}

export default function StaffQueuePage() {
  const { data: session } = useSession();
  const [issues, setIssues] = useState<StaffIssue[]>([]);
  const [filter, setFilter] = useState<"all" | "assigned">("assigned");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = filter === "assigned" && session?.user ? "/api/issues?assignedToMe=true" : "/api/issues";
    fetch(url)
      .then((r) => r.json())
      .then((d) => setIssues(Array.isArray(d.issues) ? d.issues : []))
      .finally(() => setLoading(false));
  }, [filter, session]);

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Wrench className="h-6 w-6 text-teal-500" /> Maintenance Staff Queue
          </h1>
          <p className="text-sm text-slate-500">
            Update task progress, add work notes, and submit completed work for admin review.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter("assigned")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              filter === "assigned" ? "bg-[#0b1628] text-white dark:bg-teal-500" : "bg-white border border-[var(--border)] dark:bg-slate-900"
            }`}
          >
            Assigned to Me
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              filter === "all" ? "bg-[#0b1628] text-white dark:bg-teal-500" : "bg-white border border-[var(--border)] dark:bg-slate-900"
            }`}
          >
            All Open Tasks
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/60" />
      ) : issues.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0e1a2e]">
          <p className="text-sm text-slate-500">No tasks found for this filter. Try viewing &quot;All Open Tasks&quot; or sign in as Staff.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/issues/${issue.id}`}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-teal-400"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-400">{issue.ticketNumber} · {issue.building.code}</span>
                <PriorityPill priority={issue.priority} />
              </div>
              <h3 className="mt-2 text-base font-bold">{issue.title}</h3>
              <div className="mt-3 flex items-center justify-between">
                <StatusPill status={issue.status} />
                <span className="text-xs text-slate-500">{issue.category.name} · {formatRelativeDate(issue.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
