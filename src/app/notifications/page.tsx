"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Bell, CheckCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { formatRelativeDate } from "@/lib/utils";

interface NotifItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  issueId?: string | null;
}

export default function NotificationsPage() {
  const { data: session } = useSession();
  const [items, setItems] = useState<NotifItem[]>([]);

  const load = () => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d.notifications) ? d.notifications : []));
  };

  useEffect(() => {
    if (session?.user) load();
  }, [session]);

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    toast.success("All notifications marked as read.");
    load();
  };

  return (
    <AppShell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Bell className="h-6 w-6 text-teal-500" /> Notifications
          </h1>
          <p className="text-sm text-slate-500">Assignment, status change, resolution, and reopen alerts.</p>
        </div>
        {session?.user && items.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {!session?.user ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#0e1a2e]">
          <p className="text-sm">Sign in to view your live notifications.</p>
          <Link href="/auth/login" className="mt-4 inline-block rounded-full bg-[#0b1628] px-5 py-2 text-xs font-semibold text-white">
            Sign In
          </Link>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center text-sm text-slate-500 dark:bg-[#0e1a2e]">
          You&apos;re all caught up!
        </div>
      ) : (
        <div className="mt-5 space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 transition ${
                n.isRead
                  ? "border-[var(--border)] bg-[var(--surface)] opacity-80"
                  : "border-teal-300 bg-teal-50/40 dark:border-teal-800 dark:bg-teal-950/30"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">{n.title}</div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                  {n.issueId && (
                    <Link href={`/issues/${n.issueId}`} className="mt-1.5 inline-block text-xs font-semibold text-teal-600 hover:underline">
                      Open issue →
                    </Link>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">{formatRelativeDate(n.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
