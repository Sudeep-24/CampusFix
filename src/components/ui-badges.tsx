import React from "react";
import { STATUS_META, PRIORITY_META, cn } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

export function StatusPill({ status }: { status: IssueStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.SUBMITTED;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        meta.bg,
        meta.color
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function PriorityPill({ priority }: { priority: PriorityLevel }) {
  const meta = PRIORITY_META[priority] ?? PRIORITY_META.MEDIUM;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        meta.bg,
        meta.color
      )}
    >
      {meta.label}
    </span>
  );
}

/**
 * Refined Helios-inspired segmented vertical tick health bar
 */
export function SegmentedHealthBar({
  percent,
  colorClass = "bg-emerald-500",
  segments = 20,
}: {
  percent: number;
  colorClass?: string;
  segments?: number;
}) {
  const filled = Math.round((Math.max(0, Math.min(100, percent)) / 100) * segments);
  return (
    <div className="flex items-center gap-[2.5px]" aria-label={`${percent}% health`}>
      {Array.from({ length: segments }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-2.5 flex-1 max-w-[6px] rounded-[1.5px] transition-colors",
            idx < filled ? colorClass : "bg-slate-200/85 dark:bg-slate-800"
          )}
        />
      ))}
    </div>
  );
}

/**
 * Restrained metric progress bar with vertical marker needle
 */
export function GradientMetricBar({
  percent,
  gradient = "from-teal-600 to-emerald-500",
}: {
  percent: number;
  gradient?: string;
}) {
  const bounded = Math.max(4, Math.min(100, percent));
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", gradient)}
        style={{ width: `${bounded}%` }}
      />
      <div
        className="absolute top-1/2 h-3 w-[2px] -translate-y-1/2 rounded-full bg-slate-900 dark:bg-white"
        style={{ left: `calc(${bounded}% - 1px)` }}
      />
    </div>
  );
}
