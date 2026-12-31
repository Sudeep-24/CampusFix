"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ShieldCheck, Download, MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

interface BuildingRow {
  id: string;
  code: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface AdminIssue {
  id: string;
  ticketNumber: string;
  title: string;
  status: IssueStatus;
  priority: PriorityLevel;
  priorityScore: number;
  building: { code: string };
}

export default function AdminPage() {
  const { data: session } = useSession();
  const [issues, setIssues] = useState<AdminIssue[]>([]);
  const [buildings, setBuildings] = useState<BuildingRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/issues").then((r) => r.json()),
      fetch("/api/meta").then((r) => r.json()),
    ]).then(([iRes, mRes]) => {
      if (Array.isArray(iRes.issues)) setIssues(iRes.issues);
      if (Array.isArray(mRes.buildings)) setBuildings(mRes.buildings);
    });
  }, []);

  const handleSaveCoords = async (id: string) => {
    const res = await fetch("/api/admin/buildings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, latitude: Number(lat), longitude: Number(lng) }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Admin sign-in required to update coordinates.");
      return;
    }
    setBuildings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, latitude: data.building.latitude, longitude: data.building.longitude } : b))
    );
    setEditingId(null);
    toast.success("Building coordinates updated!");
  };

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <ShieldCheck className="h-6 w-6 text-teal-500" /> Admin Operations Console
          </h1>
          <p className="text-sm text-slate-500">
            Review priorities, assign staff, manage building coordinates, and export CSV reports.
          </p>
        </div>
        <a
          href="/api/admin/export"
          className="inline-flex items-center gap-2 rounded-full bg-[#0b1628] px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-600 dark:bg-teal-500"
        >
          <Download className="h-4 w-4" /> Export CSV Report
        </a>
      </div>

      {session?.user?.role !== "ADMIN" && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          Viewing in read-only preview. Sign in as an <strong>Admin</strong> (`admin@campusfix.edu`) to modify building coordinates or assign staff.
        </div>
      )}

      {/* Triage Queue */}
      <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-3 text-base font-bold">Issue Triage Queue ({issues.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-400 dark:border-slate-800">
                <th className="pb-2">Ticket</th>
                <th className="pb-2">Issue</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Priority</th>
                <th className="pb-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {issues.slice(0, 12).map((i) => (
                <tr key={i.id}>
                  <td className="py-2.5 font-mono text-xs text-slate-500">{i.ticketNumber}</td>
                  <td className="py-2.5 font-semibold">
                    <Link href={`/issues/${i.id}`} className="hover:text-teal-600">
                      {i.title} <span className="text-xs font-normal text-slate-400">({i.building.code})</span>
                    </Link>
                  </td>
                  <td className="py-2.5"><StatusPill status={i.status} /></td>
                  <td className="py-2.5"><PriorityPill priority={i.priority} /></td>
                  <td className="py-2.5 text-right font-bold">{i.priorityScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Building Coordinate Manager */}
      <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
          <MapPin className="h-4 w-4 text-teal-500" /> Building Coordinates (Alliance University)
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {buildings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold">{b.code} — {b.name}</div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {b.latitude.toFixed(5)}, {b.longitude.toFixed(5)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(b.id);
                    setLat(String(b.latitude));
                    setLng(String(b.longitude));
                  }}
                  className="rounded-full bg-slate-100 px-3 py-1 font-semibold hover:bg-teal-50 dark:bg-slate-800"
                >
                  Edit
                </button>
              </div>
              {editingId === b.id && (
                <div className="mt-3 flex gap-2">
                  <input value={lat} onChange={(e) => setLat(e.target.value)} className="w-1/2 rounded-lg border px-2 py-1 text-xs dark:bg-slate-900" placeholder="Latitude" />
                  <input value={lng} onChange={(e) => setLng(e.target.value)} className="w-1/2 rounded-lg border px-2 py-1 text-xs dark:bg-slate-900" placeholder="Longitude" />
                  <button type="button" onClick={() => handleSaveCoords(b.id)} className="rounded-lg bg-teal-600 px-3 py-1 text-white font-semibold">
                    Save
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
