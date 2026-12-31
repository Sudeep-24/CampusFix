"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Upload,
  X,
  ThumbsUp,
  MapPin,
  Mic,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/app-context";
import { VoiceInputButton } from "@/components/voice-controls";
import { CampusMap } from "@/components/campus-map";
import { SUPPORTED_LOCALES } from "@/lib/i18n";
import { DEMO_BUILDINGS } from "@/lib/demo-data";

interface BuildingOption {
  id: string;
  code: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
}

interface CategoryOption {
  id: string;
  slug: string;
  name: string;
  color: string;
}

interface DuplicateMatch {
  id: string;
  ticketNumber: string;
  title: string;
  buildingName?: string;
  supporterCount: number;
  similarityScore: number;
  matchReasons: string[];
}

export default function NewIssuePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { locale, voiceLang, setVoiceLang, t } = useApp();

  const [step, setStep] = useState(1);
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [cloudinaryOk, setCloudinaryOk] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [buildingId, setBuildingId] = useState("");
  const [floor, setFloor] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [urgency, setUrgency] = useState<"LOW" | "MEDIUM" | "HIGH" | "EMERGENCY">("MEDIUM");
  const [isImmediateDanger, setIsImmediateDanger] = useState(false);

  const [photos, setPhotos] = useState<{ url: string; publicId?: string; caption?: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<{ id: string; ticketNumber: string } | null>(null);

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.buildings)) setBuildings(d.buildings);
        if (Array.isArray(d.categories)) setCategories(d.categories);
        if (typeof d.cloudinaryConfigured === "boolean") setCloudinaryOk(d.cloudinaryConfigured);
      })
      .catch(() => {});
  }, []);

  // Debounced duplicate check
  useEffect(() => {
    if (title.trim().length < 4 && !buildingId) return;
    const timer = setTimeout(() => {
      fetch("/api/issues/duplicates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, buildingId, categoryId, floor, locationDetail }),
      })
        .then((r) => r.json())
        .then((d) => setDuplicates(Array.isArray(d.matches) ? d.matches : []))
        .catch(() => {});
    }, 550);
    return () => clearTimeout(timer);
  }, [title, description, buildingId, categoryId, floor, locationDetail]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setUploadProgress(25);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "campus-fix/issues");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      setUploadProgress(85);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Upload unavailable — you can still submit text-only.");
        return;
      }
      setPhotos((prev) => [...prev, { url: data.url, publicId: data.publicId, caption: file.name }]);
      toast.success("Photo uploaded to Cloudinary!");
    } catch {
      toast.error("Upload failed. Continue with a text-only report.");
    } finally {
      setUploadProgress(0);
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!session?.user) {
      toast.error("Please sign in to submit a live campus report.");
      router.push("/auth/login");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          categoryId,
          buildingId,
          floor: floor || null,
          locationDetail: locationDetail || null,
          latitude: pickedCoords?.lat ?? null,
          longitude: pickedCoords?.lng ?? null,
          urgency,
          isImmediateDanger,
          originalLanguage: locale,
          photos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to submit report.");
        return;
      }
      setSubmittedTicket({ id: data.issue.id, ticketNumber: data.issue.ticketNumber });
      toast.success(`Report ${data.issue.ticketNumber} submitted!`);
    } catch {
      toast.error("Network error submitting report.");
    } finally {
      setSubmitting(false);
    }
  };

  const mapBuildings = buildings.length
    ? buildings
    : DEMO_BUILDINGS.map((b) => ({
        id: b.id,
        code: b.code,
        name: b.name,
        type: b.type,
        latitude: b.latitude,
        longitude: b.longitude,
      }));

  if (submittedTicket) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-lg dark:border-emerald-900 dark:bg-[#0e1a2e]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">Report Submitted</h1>
          <p className="mt-2 text-sm text-slate-500">
            Your ticket <span className="font-mono font-bold text-teal-600">{submittedTicket.ticketNumber}</span> has been logged and prioritized automatically.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={`/issues/${submittedTicket.id}`}
              className="rounded-full bg-[#0b1628] px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600"
            >
              Track Issue
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:border-teal-400"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-5">
          <h1 className="text-2xl font-extrabold tracking-tight">Report a Campus Issue</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Multi-step guided form with voice reporting, duplicate detection, and Cloudinary photos.
          </p>
        </div>

        {/* Immediate Danger Notice */}
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{t("form.dangerWarning")}</span>
        </div>

        {/* Stepper */}
        <div className="mb-6 grid grid-cols-4 gap-2">
          {["Details", "Location", "Photos & Urgency", "Preview"].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`rounded-2xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? "border-teal-500 bg-teal-500 text-white shadow-sm"
                    : done
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : "border-[var(--border)] bg-[var(--surface)] text-slate-500"
                }`}
              >
                <div className="text-[10px] opacity-80">Step {num}</div>
                <div className="truncate">{label}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs">
          {step === 1 && (
            <div className="space-y-5">
              {/* Spoken Language Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-900/70">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Mic className="h-4 w-4 text-teal-500" />
                  Voice Reporting Language (never auto-submits)
                </div>
                <select
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  {SUPPORTED_LOCALES.map((l) => (
                    <option key={l.code} value={l.voiceLang}>
                      {l.nativeName} ({l.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">{t("form.title")} *</label>
                <div className="flex gap-2">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Flickering projector in Lecture Hall 204"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <VoiceInputButton
                    label="Speak"
                    onTranscript={(txt) => setTitle(txt)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">{t("form.category")} *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Select a category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold">{t("form.description")} *</label>
                  <VoiceInputButton
                    label="Dictate"
                    onTranscript={(txt) =>
                      setDescription((prev) => (prev ? `${prev} ${txt}` : txt))
                    }
                  />
                </div>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the problem clearly so maintenance staff can prepare tools before arriving..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              {/* Live Duplicate Detection Suggestions */}
              {duplicates.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
                  <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    Possible duplicate reports found ({duplicates.length})
                  </div>
                  <p className="mt-0.5 text-[11px] text-amber-700/80 dark:text-amber-300/80">
                    Consider supporting an existing report instead of creating a duplicate.
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {duplicates.map((dup) => (
                      <div
                        key={dup.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white p-2.5 text-xs shadow-xs dark:bg-slate-900"
                      >
                        <div>
                          <div className="font-semibold">{dup.title}</div>
                          <div className="text-[10px] text-slate-500">
                            {dup.ticketNumber} · {dup.buildingName} · {dup.similarityScore}% match ({dup.matchReasons.join(", ")})
                          </div>
                        </div>
                        <Link
                          href={`/issues/${dup.id}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700 hover:bg-teal-100"
                        >
                          <ThumbsUp className="h-3 w-3" /> Support ({dup.supporterCount})
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">{t("form.building")} *</label>
                  <select
                    value={buildingId}
                    onChange={(e) => setBuildingId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Select building...</option>
                    {buildings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Floor</label>
                  <input
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="e.g., 3rd Floor"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">Room / Exact Location Detail</label>
                <input
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g., East Wing Corridor near Lab 302"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-teal-500" /> Optional Map Pin (click map to drop pin)
                  </span>
                  {pickedCoords && (
                    <span className="font-mono text-[11px] text-teal-600">
                      {pickedCoords.lat.toFixed(5)}, {pickedCoords.lng.toFixed(5)}
                    </span>
                  )}
                </div>
                <CampusMap
                  buildings={mapBuildings}
                  issues={[]}
                  selectedBuildingId={buildingId || null}
                  pickLocationMode={true}
                  pickedCoords={pickedCoords}
                  onPickLocation={setPickedCoords}
                  heightClass="h-[280px]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold">{t("form.urgency")}</label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(["LOW", "MEDIUM", "HIGH", "EMERGENCY"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setUrgency(level)}
                      className={`rounded-2xl border py-3 text-xs font-bold transition ${
                        urgency === level
                          ? level === "EMERGENCY"
                            ? "border-rose-500 bg-rose-500 text-white"
                            : "border-teal-500 bg-teal-500 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
                <input
                  type="checkbox"
                  checked={isImmediateDanger}
                  onChange={(e) => setIsImmediateDanger(e.target.checked)}
                  className="h-4 w-4 accent-rose-600"
                />
                Flag as immediate safety hazard (prioritized as Critical)
              </label>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Upload Evidence Photos (Cloudinary · max 5 MB each)
                </label>
                {!cloudinaryOk && (
                  <p className="mb-2 text-xs text-amber-600">
                    Cloudinary is unavailable — you can still submit a text-only report.
                  </p>
                )}
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900/50">
                  <Upload className="h-6 w-6 text-teal-500" />
                  <span className="mt-2 text-xs font-semibold">
                    {uploading ? `Uploading... ${uploadProgress}%` : "Click to choose JPG, PNG, or WebP"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {photos.map((p, idx) => (
                      <div key={idx} className="relative overflow-hidden rounded-xl border border-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt={p.caption ?? "Issue photo"} className="h-24 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 text-sm">
              <h2 className="text-base font-bold">Review before submitting</h2>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <div><span className="text-xs text-slate-500">Title:</span> <span className="font-semibold">{title || "—"}</span></div>
                <div><span className="text-xs text-slate-500">Description:</span> <p className="text-xs mt-0.5">{description || "—"}</p></div>
                <div><span className="text-xs text-slate-500">Category:</span> <span className="font-semibold">{categories.find((c) => c.id === categoryId)?.name ?? "—"}</span></div>
                <div><span className="text-xs text-slate-500">Building:</span> <span className="font-semibold">{buildings.find((b) => b.id === buildingId)?.name ?? "—"}</span></div>
                <div><span className="text-xs text-slate-500">Location:</span> <span className="font-medium">{[floor, locationDetail].filter(Boolean).join(" · ") || "Not specified"}</span></div>
                <div><span className="text-xs text-slate-500">Urgency:</span> <span className="font-bold text-teal-600">{urgency}</span></div>
                <div><span className="text-xs text-slate-500">Photos attached:</span> <span className="font-semibold">{photos.length}</span></div>
              </div>
              {!session?.user && (
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  You must <Link href="/auth/login" className="underline font-semibold">sign in</Link> to submit to the live database.
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" /> {t("form.back")}
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && (!title.trim() || !description.trim() || !categoryId)) {
                    toast.error("Please fill in title, category, and description.");
                    return;
                  }
                  if (step === 2 && !buildingId) {
                    toast.error("Please select a building.");
                    return;
                  }
                  setStep((s) => Math.min(4, s + 1));
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#0b1628] px-5 py-2 text-xs font-semibold text-white hover:bg-teal-600 dark:bg-teal-500"
              >
                {t("form.next")} <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-teal-500/20 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : t("form.submit")}
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
