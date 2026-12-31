"use client";

import dynamic from "next/dynamic";
import type { MapMarkerItem, MapBuildingItem } from "@/components/campus-map-inner";

const CampusMapInner = dynamic(() => import("@/components/campus-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full min-h-[280px] items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-500 dark:bg-slate-900">
      Loading Alliance University map...
    </div>
  ),
});

export interface CampusMapProps {
  buildings: MapBuildingItem[];
  issues: MapMarkerItem[];
  heightClass?: string;
  selectedBuildingId?: string | null;
  pickLocationMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (coords: { lat: number; lng: number }) => void;
}

export function CampusMap(props: CampusMapProps) {
  return <CampusMapInner {...props} />;
}
