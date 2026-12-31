"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { STATUS_META } from "@/lib/utils";
import type { IssueStatus, PriorityLevel } from "@prisma/client";

export interface MapBuildingItem {
  id: string;
  code: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  openIssues?: number;
}

export interface MapMarkerItem {
  id: string;
  ticketNumber: string;
  title: string;
  buildingName: string;
  buildingCode: string;
  status: IssueStatus;
  priority: PriorityLevel;
  latitude: number;
  longitude: number;
  supporterCount: number;
}

const DEFAULT_CENTER: [number, number] = [12.7303, 77.7074];

const buildingIcon = (code: string, isSelected: boolean) =>
  L.divIcon({
    className: "custom-building-pin",
    html: `<div style="
      padding: 3px 8px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
      border: 2px solid ${isSelected ? "#14b8a6" : "#0b1628"};
      background: ${isSelected ? "#14b8a6" : "rgba(255,255,255,0.95)"};
      color: ${isSelected ? "#ffffff" : "#0b1628"};
      box-shadow: 0 6px 16px rgba(11,22,40,0.22);
    ">${code}</div>`,
    iconSize: [48, 24],
    iconAnchor: [24, 12],
  });

const pickedIcon = L.divIcon({
  className: "picked-pin",
  html: `<div style="
    width: 18px;
    height: 18px;
    border-radius: 9999px;
    background: #14b8a6;
    border: 3px solid #ffffff;
    box-shadow: 0 0 0 4px rgba(20,184,166,0.35);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function ClickPicker({
  enabled,
  onPick,
}: {
  enabled: boolean;
  onPick?: (coords: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      if (enabled && onPick) {
        onPick({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) });
      }
    },
  });
  return null;
}

function FocusBuilding({ target }: { target?: MapBuildingItem | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.latitude, target.longitude], 18, { duration: 0.8 });
    }
  }, [target, map]);
  return null;
}

export default function CampusMapInner({
  buildings,
  issues,
  heightClass = "h-[380px]",
  selectedBuildingId,
  pickLocationMode = false,
  pickedCoords,
  onPickLocation,
}: {
  buildings: MapBuildingItem[];
  issues: MapMarkerItem[];
  heightClass?: string;
  selectedBuildingId?: string | null;
  pickLocationMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (coords: { lat: number; lng: number }) => void;
}) {
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId) ?? null;

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${heightClass}`}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={17}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FocusBuilding target={selectedBuilding} />
        <ClickPicker enabled={pickLocationMode} onPick={onPickLocation} />

        {/* Building Labels */}
        {buildings.map((b) => (
          <Marker
            key={b.id}
            position={[b.latitude, b.longitude]}
            icon={buildingIcon(b.code, b.id === selectedBuildingId)}
          >
            <Popup>
              <div className="min-w-[180px] p-0.5 text-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                  {b.type} · Sample Location
                </div>
                <div className="mt-0.5 text-sm font-semibold">{b.name}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {b.latitude.toFixed(4)}, {b.longitude.toFixed(4)}
                </div>
                {typeof b.openIssues === "number" && (
                  <div className="mt-1.5 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                    {b.openIssues} active issues
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Issue Status Markers */}
        {issues.map((issue) => {
          const meta = STATUS_META[issue.status] ?? STATUS_META.SUBMITTED;
          return (
            <CircleMarker
              key={issue.id}
              center={[issue.latitude, issue.longitude]}
              radius={issue.priority === "CRITICAL" ? 11 : issue.priority === "HIGH" ? 9 : 7}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: meta.markerHex,
                fillOpacity: 0.92,
              }}
            >
              <Popup>
                <div className="min-w-[210px] p-0.5 text-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-slate-500">
                      {issue.ticketNumber}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                      style={{ backgroundColor: meta.markerHex }}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-semibold leading-snug">{issue.title}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {issue.buildingCode} · {issue.priority} priority · {issue.supporterCount} supporters
                  </div>
                  {!issue.id.startsWith("demo-") && (
                    <Link
                      href={`/issues/${issue.id}`}
                      className="mt-2 inline-flex items-center text-xs font-semibold text-teal-600 hover:text-teal-700"
                    >
                      Open issue details →
                    </Link>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {pickedCoords && (
          <Marker position={[pickedCoords.lat, pickedCoords.lng]} icon={pickedIcon}>
            <Popup>
              Selected pin: {pickedCoords.lat.toFixed(5)}, {pickedCoords.lng.toFixed(5)}
            </Popup>
          </Marker>
        )}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] rounded-lg bg-white/90 px-2.5 py-1 text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-slate-300">
        Alliance University, Bengaluru · Sample Campus Coordinates
      </div>
    </div>
  );
}
