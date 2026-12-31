"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, List, Map as MapIcon } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CampusMap } from "@/components/campus-map";
import { StatusPill, PriorityPill } from "@/components/ui-badges";
import { useApp } from "@/components/app-context";
import { DEMO_BUILDINGS, DEMO_ISSUES } from "@/lib/demo-data";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

export default function CampusMapPage() {
  const { isDemoMode } = useApp();
  const [view, setView] = useState<"split" | "map" | "list">("split");
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [buildings, setBuildings] = useState(DEMO_BUILDINGS.map((b) => ({
    id: b.id,
    code: b.code,
    name: b.name,
    type: b.type,
    latitude: b.latitude,
    longitude: b.longitude,
    openIssues: b.openIssues,
  })));
  const [issues, setIssues] = useState<{
    id: string;
    ticketNumber: string;
    title: string;
    buildingId: string;
    buildingName: string;
    buildingCode: string;
    status: IssueStatus;
    priority: PriorityLevel;
    latitude: number;
    longitude: number;
    supporterCount: number;
  }[]>([]);

  useEffect(() => {
    if (isDemoMode) {
      setIssues(
        DEMO_ISSUES.map((i) => ({
          id: i.id,
          ticketNumber: i.ticketNumber,
          title: i.title,
          buildingId: i.buildingId,
          buildingName: i.buildingName,
          buildingCode: i.buildingCode,
          status: i.status,
          priority: i.priority,
          latitude: i.latitude,
          longitude: i.longitude,
          supporterCount: i.supporterCount,
        }))
      );
      return;
    }

    Promise.all([
      fetch("/api/meta").then((r) => r.json()),
      fetch("/api/issues").then((r) => r.json()),
    ])
      .then(([meta, issueRes]) => {
        if (Array.isArray(meta.buildings) && meta.buildings.length) {
          setBuildings(meta.buildings);
        }
        if (Array.isArray(issueRes.issues)) {
          setIssues(
            issueRes.issues.map((i: {
              id: string;
              ticketNumber: string;
              title: string;
              status: IssueStatus;
              priority: PriorityLevel;
              supporterCount: number;
              latitude?: number | null;
              longitude?: number | null;
              building: { id: string; code: string; name: string; latitude: number; longitude: number };
            }) => ({
              id: i.id,
              ticketNumber: i.ticketNumber,
              title: i.title,
              buildingId: i.building.id,
              buildingName: i.building.name,
              buildingCode: i.building.code,
              status: i.status,
              priority: i.priority,
              latitude: i.latitude ?? i.building.latitude,
              longitude: i.longitude ?? i.building.longitude,
              supporterCount: i.supporterCount,
            }))
          );
        }
      })
      .catch(() => {});
  }, [isDemoMode]);

  const filtered = selectedBuildingId
    ? issues.filter((i) => i.buildingId === selectedBuildingId)
    : issues;

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <MapPin className="h-6 w-6 text-teal-500" /> Campus Map
          </h1>
          <p className="text-sm text-slate-500">
            Alliance University, Bengaluru · Clearly labelled sample building coordinates on OpenStreetMap.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-full bg-white p-1 border border-[var(--border)] dark:bg-slate-900">
          {(["split", "map", "list"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                view === mode ? "bg-[#0b1628] text-white dark:bg-teal-500" : "text-slate-500"
              }`}
            >
              {mode === "map" ? <MapIcon className="h-3.5 w-3.5" /> : mode === "list" ? <List className="h-3.5 w-3.5" /> : null}
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Building filter chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedBuildingId(null)}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            !selectedBuildingId ? "bg-teal-500 text-white" : "bg-white text-slate-600 border border-[var(--border)] dark:bg-slate-900 dark:text-slate-300"
          }`}
        >
          All Buildings ({issues.length})
        </button>
        {buildings.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setSelectedBuildingId(b.id === selectedBuildingId ? null : b.id)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              selectedBuildingId === b.id
                ? "bg-teal-500 text-white"
                : "bg-white text-slate-600 border border-[var(--border)] hover:border-teal-400 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            {b.code}
          </button>
        ))}
      </div>

      <div className={`mt-5 grid gap-5 ${view === "split" ? "lg:grid-cols-12" : ""}`}>
        {view !== "list" && (
          <div className={view === "split" ? "lg:col-span-8" : ""}>
            <CampusMap
              buildings={buildings}
              issues={filtered}
              selectedBuildingId={selectedBuildingId}
              heightClass="h-[560px]"
            />
          </div>
        )}

        {view !== "map" && (
          <div className={`space-y-3 overflow-y-auto max-h-[560px] ${view === "split" ? "lg:col-span-4" : "grid gap-3 md:grid-cols-2 lg:grid-cols-3 space-y-0"}`}>
            {filtered.map((issue) => (
              <Link
                key={issue.id}
                href={issue.id.startsWith("demo-") ? "/issues" : `/issues/${issue.id}`}
                className="block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-teal-400"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-slate-400">{issue.ticketNumber} · {issue.buildingCode}</span>
                  <PriorityPill priority={issue.priority} />
                </div>
                <div className="mt-1.5 text-sm font-bold">{issue.title}</div>
                <div className="mt-2.5 flex items-center justify-between">
                  <StatusPill status={issue.status} />
                  <span className="text-[11px] text-slate-500">{issue.supporterCount} supporters</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
