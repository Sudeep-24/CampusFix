"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  MapPin,
  Mic,
  ShieldCheck,
  Sparkles,
  Wrench,
  Clock,
  Activity,
} from "lucide-react";
import { useApp } from "@/components/app-context";
import { SegmentedHealthBar } from "@/components/ui-badges";

export default function LandingPage() {
  const router = useRouter();
  const { setDemoMode } = useApp();

  const handleExploreDemo = () => {
    setDemoMode(true);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f4f7fa] text-slate-900 dark:bg-[#070e1b] dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1628]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/20">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">Campus Fix</span>
              <span className="ml-2 hidden rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300 sm:inline">
                Alliance University
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#how-it-works" className="hover:text-teal-600 transition">How it works</a>
            <a href="#benefits" className="hover:text-teal-600 transition">Benefits</a>
            <a href="#workflow" className="hover:text-teal-600 transition">Workflow</a>
            <Link href="/map" className="hover:text-teal-600 transition">Campus Map</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth/login"
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="rounded-full bg-[#0b1628] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-teal-600 dark:bg-teal-500 dark:hover:bg-teal-400"
            >
              Explore Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(20,184,166,0.16),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.12),_transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/80 px-3.5 py-1 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                Live Campus Operations · Alliance University, Bengaluru
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white leading-[1.08]">
                Make your campus work better.
              </h1>
              <p className="mt-5 text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Report problems, track resolutions and improve campus life together. Built with
                real-time maps, smart priority scoring, 16-language support, and voice reporting.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/issues/new"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition hover:opacity-95"
                >
                  Report an Issue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleExploreDemo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0b1628] px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                >
                  Explore Demo
                </button>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-teal-600" /> 16 Languages + RTL</span>
                <span className="flex items-center gap-1.5"><Mic className="h-3.5 w-3.5 text-teal-600" /> Voice Reporting</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-teal-600" /> OpenStreetMap Live Pins</span>
              </div>
            </div>

            {/* Dashboard Preview Card (fused CampusHub + Helios style) */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xl shadow-slate-900/10 dark:border-slate-800 dark:bg-[#0e1a2e]">
                <div className="rounded-2xl bg-gradient-to-br from-[#0b1628] via-[#0d283b] to-[#0d544c] p-5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                      Operations Snapshot
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                      <div className="text-xs text-slate-300">Open</div>
                      <div className="mt-1 text-2xl font-bold">07</div>
                      <div className="text-[10px] text-amber-300">2 high priority</div>
                    </div>
                    <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                      <div className="text-xs text-slate-300">In Progress</div>
                      <div className="mt-1 text-2xl font-bold">04</div>
                      <div className="text-[10px] text-teal-300">Staff active</div>
                    </div>
                    <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                      <div className="text-xs text-slate-300">Resolved</div>
                      <div className="mt-1 text-2xl font-bold">94%</div>
                      <div className="text-[10px] text-emerald-300">SLA on target</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-3 p-1">
                  {[
                    { code: "AB-1", name: "Academic Block 1", pct: 82, color: "bg-teal-500" },
                    { code: "LIB", name: "Central Library", pct: 94, color: "bg-emerald-500" },
                    { code: "HST-A", name: "Hostel Block A", pct: 74, color: "bg-amber-500" },
                  ].map((b) => (
                    <div
                      key={b.code}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div>
                        <div className="text-xs font-bold">{b.name}</div>
                        <div className="text-[10px] text-slate-500">{b.code} · Sample Zone</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <SegmentedHealthBar percent={b.pct} colorClass={b.color} segments={14} />
                        <span className="w-8 text-right text-xs font-bold">{b.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-[#0b1628]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight">How Campus Fix Works</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              From spotting a problem to verified resolution in three simple steps.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Report with photo or voice",
                desc: "Select the building, floor, and category in any of 16 languages. Duplicate detection suggests existing reports you can support.",
                icon: Mic,
              },
              {
                step: "02",
                title: "Smart priority & dispatch",
                desc: "Campus Fix calculates priority from urgency, impact, supporter count, and age, then routes tickets to the right maintenance crew.",
                icon: Activity,
              },
              {
                step: "03",
                title: "Track & verify completion",
                desc: "Follow the 7-stage lifecycle timeline, review completion photos, receive real-time alerts, and rate the resolution.",
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 transition hover:border-teal-300 dark:border-slate-800 dark:bg-[#0e1a2e]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">STEP {item.step}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits & Workflow */}
      <section id="benefits" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0e1a2e]">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Student Benefits
            </div>
            <h3 className="mt-4 text-2xl font-bold">Faster fixes. Full transparency.</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex gap-2.5"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" /> Upvote existing issues instead of filing duplicate tickets.</li>
              <li className="flex gap-2.5"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" /> Voice reporting and read-aloud support across 16 languages.</li>
              <li className="flex gap-2.5"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" /> Instant notifications when staff are assigned or work finishes.</li>
              <li className="flex gap-2.5"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" /> Feedback and reopen controls if a repair didn&apos;t stick.</li>
            </ul>
          </div>

          <div id="workflow" className="rounded-3xl border border-slate-200 bg-[#0b1628] p-8 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-semibold text-teal-300">
              <Wrench className="h-3.5 w-3.5" /> Maintenance & Admin Workflow
            </div>
            <h3 className="mt-4 text-2xl font-bold">Built for campus operations teams.</h3>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              {[
                { label: "Submitted → Review", icon: Clock },
                { label: "Staff Assignment", icon: ShieldCheck },
                { label: "Progress & Work Notes", icon: Wrench },
                { label: "Photo Verification", icon: CheckCircle2 },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="flex items-center gap-2.5 rounded-xl bg-white/10 p-3">
                    <Icon className="h-4 w-4 text-teal-300 shrink-0" />
                    <span className="font-medium">{step.label}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-5 text-xs text-slate-300 leading-relaxed">
              Administrators manage building coordinates, review priority explanations, track staff workload, and export CSV reports with one click.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#0b1628]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <Building2 className="h-4 w-4 text-teal-600" />
            Campus Fix · Alliance University, Bengaluru (Demo Campus)
          </div>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-teal-600">Dashboard</Link>
            <Link href="/issues/new" className="hover:text-teal-600">Report Issue</Link>
            <Link href="/map" className="hover:text-teal-600">Campus Map</Link>
            <Link href="/analytics" className="hover:text-teal-600">Analytics</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
