"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Globe, Mic, Sun, Moon, Monitor } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/app-context";
import { SUPPORTED_LOCALES, type LocaleCode } from "@/lib/i18n";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, voiceLang, setVoiceLang, isDemoMode, setDemoMode, t, hasFallbackForCurrentLocale } = useApp();

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{t("settings.title")}</h1>
          <p className="text-sm text-slate-500">
            Configure language (16 languages + RTL), voice input, theme, and sandbox mode.
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-bold">
              <Globe className="h-4 w-4 text-teal-500" /> {t("settings.language")}
            </label>
            <select
              value={locale}
              onChange={(e) => {
                setLocale(e.target.value as LocaleCode);
                toast.success("Language preference updated!");
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeName} — {loc.name} {loc.dir === "rtl" ? "(RTL)" : ""}
                </option>
              ))}
            </select>
            {hasFallbackForCurrentLocale && (
              <p className="mt-2 text-xs text-amber-600">
                {t("notice.fallback")} · Original user-submitted issue text is always preserved.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-bold">
              <Mic className="h-4 w-4 text-teal-500" /> {t("settings.voiceLanguage")}
            </label>
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.voiceLang}>
                  {loc.name} ({loc.voiceLang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold">{t("settings.theme")}</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "light", label: "Light", icon: Sun },
                { key: "dark", label: "Dark", icon: Moon },
                { key: "system", label: "System", icon: Monitor },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setTheme(opt.key)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                      theme === opt.key ? "border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300" : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-800">
            <div>
              <div className="font-bold">Explore Demo Sandbox</div>
              <div className="text-xs text-slate-500">Keep demo browsing completely separate from live database records.</div>
            </div>
            <input
              type="checkbox"
              checked={isDemoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              className="h-5 w-5 accent-teal-600"
            />
          </label>
        </div>
      </div>
    </AppShell>
  );
}
