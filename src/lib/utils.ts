import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { IssueStatus, PriorityLevel, UrgencyLevel } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_ORDER: IssueStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "AWAITING_VERIFICATION",
  "RESOLVED",
  "REOPENED",
];

export const STATUS_META: Record<
  IssueStatus,
  { label: string; color: string; bg: string; dot: string; markerHex: string }
> = {
  SUBMITTED: {
    label: "Submitted",
    color: "text-slate-700 dark:text-slate-200",
    bg: "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
    dot: "bg-slate-400",
    markerHex: "#64748b",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "text-sky-700 dark:text-sky-300",
    bg: "bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
    dot: "bg-sky-500",
    markerHex: "#0ea5e9",
  },
  ASSIGNED: {
    label: "Assigned",
    color: "text-indigo-700 dark:text-indigo-300",
    bg: "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800",
    dot: "bg-indigo-500",
    markerHex: "#6366f1",
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "text-teal-700 dark:text-teal-300",
    bg: "bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800",
    dot: "bg-teal-500",
    markerHex: "#14b8a6",
  },
  AWAITING_VERIFICATION: {
    label: "Awaiting Verification",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    dot: "bg-amber-500",
    markerHex: "#f59e0b",
  },
  RESOLVED: {
    label: "Resolved",
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
    dot: "bg-emerald-500",
    markerHex: "#10b981",
  },
  REOPENED: {
    label: "Reopened",
    color: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800",
    dot: "bg-rose-500",
    markerHex: "#f43f5e",
  },
};

export const PRIORITY_META: Record<
  PriorityLevel,
  { label: string; color: string; bg: string; bar: string }
> = {
  LOW: {
    label: "Low",
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
    bar: "bg-emerald-500",
  },
  MEDIUM: {
    label: "Medium",
    color: "text-sky-700 dark:text-sky-300",
    bg: "bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
    bar: "bg-sky-500",
  },
  HIGH: {
    label: "High",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    bar: "bg-amber-500",
  },
  CRITICAL: {
    label: "Critical",
    color: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800",
    bar: "bg-rose-500",
  },
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  EMERGENCY: "Emergency",
};

export function formatDurationHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return "0h";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
  if (hours < 48) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

export function generateTicketNumber(): string {
  const year = new Date().getFullYear().toString().slice(-2);
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `CF-${year}-${rand}`;
}

export function formatRelativeDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
