"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ThumbsUp,
  Clock,
  MapPin,
  MessageSquare,
  Star,
  UserCheck,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import { ReadAloudButton } from "@/components/voice-controls";
import { STATUS_ORDER, formatRelativeDate } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface IssueDetail {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: PriorityLevel;
  priorityScore: number;
  priorityReasons: string[];
  supporterCount: number;
  hasVoted: boolean;
  floor?: string | null;
  locationDetail?: string | null;
  originalLanguage: string;
  createdAt: string;
  building: { id: string; code: string; name: string };
  category: { id: string; name: string; color: string };
  reporter: { id: string; name?: string | null; email: string };
  photos: { id: string; url: string; type: string; caption?: string | null }[];
  assignments: {
    id: string;
    isActive: boolean;
    staff: { id: string; name?: string | null; department?: string | null };
  }[];
  statusHistory: {
    id: string;
    fromStatus?: IssueStatus | null;
    toStatus: IssueStatus;
    note?: string | null;
    createdAt: string;
    changedBy?: { name?: string | null; role: string } | null;
  }[];
  workNotes: {
    id: string;
    content: string;
    createdAt: string;
    author: { name?: string | null; role: string };
  }[];
  feedbacks: {
    id: string;
    rating: number;
    comment?: string | null;
    user: { name?: string | null };
  }[];
}

export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();

  const [issue, setIssue] = useState<IssueDetail | null>(null);
  const [staffList, setStaffList] = useState<{ id: string; name: string; department?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | "">("");
  const [selectedStaff, setSelectedStaff] = useState("");
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");

  const loadIssue = useCallback(async () => {
    setLoading(true);
    try {
      const [issueRes, metaRes] = await Promise.all([
        fetch(`/api/issues/${id}`).then((r) => r.json()),
        fetch("/api/meta").then((r) => r.json()),
      ]);
      if (issueRes.issue) {
        setIssue(issueRes.issue);
        setSelectedStatus(issueRes.issue.status);
      }
      if (Array.isArray(metaRes.staff)) setStaffList(metaRes.staff);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleVote = async () => {
    const res = await fetch(`/api/issues/${id}/vote`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Sign in to support this report.");
      return;
    }
    toast.success(data.hasVoted ? "You supported this issue!" : "Support removed.");
    loadIssue();
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const res = await fetch(`/api/issues/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: noteText }),
    });
    if (!res.ok) {
      toast.error("Please sign in to post a note.");
      return;
    }
    setNoteText("");
    toast.success("Work note added.");
    loadIssue();
  };

  const handleUpdateIssue = async () => {
    const res = await fetch(`/api/issues/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: selectedStatus || undefined,
        assignToStaffId: selectedStaff || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not update issue.");
      return;
    }
    toast.success("Issue updated!");
    loadIssue();
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/issues/${id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment: feedbackComment, resolved: true }),
    });
    if (!res.ok) {
      toast.error("Sign in to leave feedback.");
      return;
    }
    toast.success("Thank you for your feedback!");
    setFeedbackComment("");
    loadIssue();
  };

  if (loading) {
    return (
      <AppShell>
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-slate-800/60" />
      </AppShell>
    );
  }

  if (!issue) {
    return (
      <AppShell>
        <div className="rounded-3xl bg-white p-12 text-center dark:bg-[#0e1a2e]">
          <p className="font-semibold">Issue not found.</p>
          <Link href="/issues" className="mt-3 inline-block text-sm text-teal-600 underline">
            Return to All Issues
          </Link>
        </div>
      </AppShell>
    );
  }

  const activeAssignment = issue.assignments.find((a) => a.isActive);
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "STAFF";
  const stageIdx = STATUS_ORDER.indexOf(issue.status);

  return (
    <AppShell>
      <Link href="/issues" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-600">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to All Issues
      </Link>

      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-400">{issue.ticketNumber}</span>
                <StatusPill status={issue.status} />
                <PriorityPill priority={issue.priority} />
              </div>
              <div className="flex items-center gap-2">
                <ReadAloudButton
                  text={`${issue.title}. Status: ${issue.status.replaceAll("_", " ")}. ${issue.description}`}
                />
                <button
                  type="button"
                  onClick={handleVote}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    issue.hasVoted
                      ? "bg-teal-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-teal-50 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" /> {issue.hasVoted ? "Supported" : "Support"} ({issue.supporterCount})
                </button>
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{issue.title}</h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {issue.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-teal-500" />
                {issue.building.code} · {issue.building.name} {issue.floor ? `(${issue.floor})` : ""}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Reported {formatRelativeDate(issue.createdAt)} by {issue.reporter.name ?? issue.reporter.email}
              </span>
            </div>

            {/* 7-Stage Lifecycle Progress Bar */}
            <div className="mt-6">
              <div className="mb-2 text-xs font-semibold text-slate-500">Issue Lifecycle</div>
              <div className="grid grid-cols-7 gap-1.5">
                {STATUS_ORDER.map((s, idx) => (
                  <div key={s} className="text-center">
                    <div
                      className={`h-2 rounded-full ${
                        idx <= stageIdx ? "bg-teal-500" : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                    <div className="mt-1 hidden text-[9px] font-medium text-slate-500 sm:block truncate">
                      {s.replaceAll("_", " ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Photo Gallery */}
            {issue.photos.length > 0 && (
              <div className="mt-6">
                <div className="mb-2 text-xs font-semibold">Photos</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {issue.photos.map((p) => (
                    <div key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.caption ?? "Issue photo"} className="h-32 w-full object-cover" />
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase text-slate-500">
                        {p.type}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Work Notes */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <MessageSquare className="h-4 w-4 text-teal-500" /> Work Notes & Updates
            </h2>
            <div className="mt-4 space-y-3">
              {issue.workNotes.length === 0 ? (
                <p className="text-xs text-slate-500">No work notes posted yet.</p>
              ) : (
                issue.workNotes.map((n) => (
                  <div key={n.id} className="rounded-2xl bg-slate-50 p-3.5 text-xs dark:bg-slate-900">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {n.author.name ?? "User"} ({n.author.role})
                      </span>
                      <span>{formatRelativeDate(n.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 text-sm">{n.content}</p>
                  </div>
                ))
              )}
            </div>

            {session?.user && (
              <form onSubmit={handleAddNote} className="mt-4 flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an update or maintenance note..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0b1628] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-600"
                >
                  Post Note
                </button>
              </form>
            )}
          </div>

          {/* Feedback */}
          {issue.status === "RESOLVED" && (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50/40 p-6 dark:border-emerald-900 dark:bg-emerald-950/20">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Star className="h-4 w-4 text-amber-500" /> Resolution Feedback
              </h2>
              {session?.user && (
                <form onSubmit={handleFeedback} className="mt-3 space-y-3">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className={`rounded-lg px-3 py-1 text-xs font-bold ${
                          rating >= num ? "bg-amber-400 text-slate-900" : "bg-white text-slate-400"
                        }`}
                      >
                        ★ {num}
                      </button>
                    ))}
                  </div>
                  <input
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Share how well this issue was resolved..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Submit Feedback
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5 lg:col-span-4">
          {/* Priority Explanation Card */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <ShieldAlert className="h-4 w-4 text-amber-500" /> Priority Score: {issue.priorityScore}/100
            </h3>
            <div className="mt-2">
              <PriorityPill priority={issue.priority} />
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {issue.priorityReasons.map((r, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-teal-500">•</span> {r}
                </li>
              ))}
            </ul>
          </div>

          {/* Active Assignment & Controls */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <UserCheck className="h-4 w-4 text-teal-500" /> Assignment & Status
            </h3>
            <div className="mt-2 text-xs text-slate-500">
              Assigned to:{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {activeAssignment?.staff.name ?? "Unassigned"}
              </span>
            </div>

            {canManage && (
              <div className="mt-4 space-y-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as IssueStatus)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
                  ))}
                </select>

                {session?.user?.role === "ADMIN" && (
                  <select
                    value={selectedStaff}
                    onChange={(e) => setSelectedStaff(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Assign maintenance staff...</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.department ?? "Staff"})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleUpdateIssue}
                  className="w-full rounded-xl bg-teal-600 py-2 text-xs font-semibold text-white hover:bg-teal-500"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Status History Timeline */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs">
            <h3 className="text-sm font-bold">Timeline</h3>
            <div className="mt-3 space-y-3 border-l-2 border-teal-500/30 pl-3.5">
              {issue.statusHistory.map((h) => (
                <div key={h.id} className="relative text-xs">
                  <span className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full bg-teal-500 ring-4 ring-white dark:ring-[#0e1a2e]" />
                  <div className="font-semibold">{h.toStatus.replaceAll("_", " ")}</div>
                  {h.note && <div className="text-slate-500">{h.note}</div>}
                  <div className="text-[10px] text-slate-400">{formatRelativeDate(h.createdAt)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
