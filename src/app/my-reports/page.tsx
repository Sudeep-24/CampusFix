"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { PlusCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import { formatRelativeDate } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface MyIssue {
  id: string;
  ticketNumber: string;
  title: string;
  status: IssueStatus;
  priority: PriorityLevel;
  createdAt: string;
  building: { code: string; name: string };
}

export default function MyReportsPage() {
  const { data: session } = useSession();
  const [issues, setIssues] = useState<MyIssue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) {
      setLoading(false);
      return;
    }
    fetch("/api/issues?mine=true")
      .then((r) => r.json())
      .then((d) => setIssues(Array.isArray(d.issues) ? d.issues : []))
      .finally(() => setLoading(false));
  }, [session]);

  return (
    <AppShell>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Reports</h1>
          <p className="text-sm text-slate-500">Track the status of every campus issue you submitted.</p>
        </div>
        <Link
          href="/issues/new"
          className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2 text-xs font-semibold text-white"
        >
          <PlusCircle className="h-4 w-4" /> New Report
        </Link>
      </div>

      {!session?.user ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0e1a2e]">
          <p className="text-sm font-medium">Sign in to view your personal reports.</p>
          <Link href="/auth/login" className="mt-4 inline-block rounded-full bg-[#0b1628] px-5 py-2 text-xs font-semibold text-white">
            Sign In
          </Link>
        </div>
      ) : loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/60" />
      ) : issues.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0e1a2e]">
          <p className="text-sm text-slate-500">You haven&apos;t reported any issues yet.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/issues/${issue.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-teal-400"
            >
              <div>
                <div className="font-mono text-[11px] text-slate-400">{issue.ticketNumber} · {issue.building.code}</div>
                <div className="text-sm font-bold">{issue.title}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={issue.status} />
                <PriorityPill priority={issue.priority} />
                <span className="text-xs text-slate-400">{formatRelativeDate(issue.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
