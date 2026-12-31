"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  LayoutDashboard,
  PlusCircle,
  ListChecks,
  MapPin,
  FileText,
  Bell,
  BarChart3,
  Settings,
  Search,
  Globe,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Wrench,
  ShieldCheck,
  Building2,
  Volume2,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useApp } from "@/components/app-context";
import { SUPPORTED_LOCALES, type LocaleCode } from "@/lib/i18n";
import { VoiceInputButton } from "@/components/voice-controls";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const {
    locale,
    setLocale,
    t,
    isDemoMode,
    setDemoMode,
    selectedCampus,
    setSelectedCampus,
    speak,
    isRtl,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (localStorage.getItem("cf-sidebar-collapsed") === "true") {
        setCollapsed(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("cf-sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    if (!session?.user) {
      setUnreadCount(isDemoMode ? 3 : 0);
      return;
    }
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setUnreadCount(d.unreadCount ?? 0))
      .catch(() => {});
  }, [session, isDemoMode, pathname]);

  const handleSignOut = async () => {
    try {
      await signOut({ redirect: false });
      toast.success("You have been signed out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/issues?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navItems = [
    { href: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { href: "/issues/new", label: t("nav.reportIssue"), icon: PlusCircle },
    { href: "/issues", label: t("nav.allIssues"), icon: ListChecks },
    { href: "/map", label: t("nav.campusMap"), icon: MapPin },
    { href: "/my-reports", label: t("nav.myReports"), icon: FileText },
    { href: "/notifications", label: t("nav.notifications"), icon: Bell, badge: unreadCount },
    { href: "/analytics", label: t("nav.analytics"), icon: BarChart3 },
    { href: "/settings", label: t("nav.settings"), icon: Settings },
  ];

  // Keep Staff Queue and Admin Console visible to their existing roles
  // (also visible when signed out for easy discovery, matching prior behavior)
  const role = session?.user?.role;
  const secondaryItems = [
    { href: "/staff", label: t("nav.staff"), icon: Wrench, visible: !role || role === "STAFF" || role === "ADMIN" },
    { href: "/admin", label: t("nav.admin"), icon: ShieldCheck, visible: !role || role === "ADMIN" },
  ].filter((item) => item.visible);

  const sidebarWidth = collapsed ? "w-[74px]" : "w-[248px]";
  const mainPadding = collapsed
    ? isRtl
      ? "lg:pr-[74px]"
      : "lg:pl-[74px]"
    : isRtl
    ? "lg:pr-[248px]"
    : "lg:pl-[248px]";

  return (
    <div className={cn("min-h-screen bg-[var(--canvas)] text-[var(--text-primary)]", isRtl && "font-sans")}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Deep Navy Sidebar */}
      <aside
        className={cn(
          "fixed top-0 z-50 flex h-screen flex-col bg-[#0b1628] text-slate-300 transition-all duration-200 lg:translate-x-0",
          sidebarWidth,
          isRtl ? "right-0 border-l border-slate-800/80" : "left-0 border-r border-slate-800/80",
          mobileOpen
            ? "translate-x-0"
            : isRtl
            ? "translate-x-full"
            : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className={cn("flex h-16 items-center border-b border-slate-800/70", collapsed ? "justify-center px-2" : "justify-between px-4")}>
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Building2 className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-white">Campus Fix</div>
                <div className="truncate text-[10px] font-medium text-teal-400">Alliance University</div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-4">
          {!collapsed && (
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Platform
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group relative flex items-center rounded-lg text-[13px] font-medium transition-colors",
                  collapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2",
                  active
                    ? "bg-teal-500/15 text-teal-300"
                    : "text-slate-300/80 hover:bg-[#13223b] hover:text-white"
                )}
              >
                {active && (
                  <span
                    className={cn(
                      "absolute top-1.5 bottom-1.5 w-[3px] rounded-full bg-teal-400",
                      isRtl ? "right-0" : "left-0"
                    )}
                  />
                )}
                <span className={cn("flex items-center", collapsed ? "justify-center" : "gap-2.5 min-w-0")}>
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-teal-300" : "text-slate-400 group-hover:text-slate-200"
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      active ? "bg-teal-400/20 text-teal-200" : "bg-slate-800 text-teal-300"
                    )}
                  >
                    {item.badge}
                  </span>
                ) : null}
                {collapsed && item.badge ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-400" />
                ) : null}
              </Link>
            );
          })}

          {secondaryItems.length > 0 && (
            <div className="pt-4">
              {!collapsed && (
                <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Operations
                </div>
              )}
              {collapsed && <div className="mx-2 my-2 border-t border-slate-800" />}
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "group relative flex items-center rounded-lg text-[13px] font-medium transition-colors",
                      collapsed ? "justify-center px-0 py-2.5" : "gap-2.5 px-3 py-2",
                      active
                        ? "bg-teal-500/15 text-teal-300"
                        : "text-slate-300/80 hover:bg-[#13223b] hover:text-white"
                    )}
                  >
                    {active && (
                      <span
                        className={cn(
                          "absolute top-1.5 bottom-1.5 w-[3px] rounded-full bg-teal-400",
                          isRtl ? "right-0" : "left-0"
                        )}
                      />
                    )}
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-teal-300" : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        {/* Bottom Compact Footer & Collapse Toggle */}
        <div className="border-t border-slate-800/70 p-2.5">
          {!collapsed && (
            <Link
              href="/issues/new"
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-500"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              {t("hero.ctaReport")}
            </Link>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden w-full items-center rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 transition hover:bg-[#13223b] hover:text-white lg:flex",
              collapsed ? "justify-center" : "justify-between"
            )}
          >
            {!collapsed && <span>Collapse sidebar</span>}
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={cn("min-h-screen transition-all duration-200", mainPadding)}>
        {/* Refined Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border)] bg-white/90 px-4 backdrop-blur-md dark:bg-[#0b1628]/90 sm:px-6">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleSearch} className="relative flex w-full max-w-sm items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("topbar.searchPlaceholder")}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-1.5 pl-9 pr-10 text-[13px] text-[var(--text-primary)] outline-none transition focus:border-teal-600 focus:bg-[var(--surface)]"
              />
              <div className="absolute right-1">
                <VoiceInputButton
                  onTranscript={(txt) => {
                    setSearchQuery(txt);
                    router.push(`/issues?q=${encodeURIComponent(txt)}`);
                  }}
                  className="rounded-md bg-transparent p-1 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                />
              </div>
            </form>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Campus Selector */}
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              aria-label="Select campus"
              className="hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none hover:border-teal-500 xl:block"
            >
              <option value="Alliance University, Bengaluru">Alliance Univ · BLR</option>
              <option value="Alliance City Campus (Sample)">City Campus (Sample)</option>
            </select>

            {/* Live / Demo Toggle */}
            <button
              type="button"
              onClick={() => setDemoMode(!isDemoMode)}
              className={cn(
                "hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition sm:inline-flex",
                isDemoMode
                  ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full animate-pulse-soft",
                  isDemoMode ? "bg-amber-500" : "bg-emerald-500"
                )}
              />
              {isDemoMode ? t("topbar.demoMode") : t("topbar.liveMode")}
            </button>

            {/* Language Selector */}
            <div className="relative hidden items-center md:flex">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                aria-label="Select language"
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-7 pr-2 text-xs font-medium text-[var(--text-primary)] outline-none hover:border-teal-500"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.nativeName} ({loc.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Read Aloud */}
            <button
              type="button"
              onClick={() =>
                speak(
                  `Campus Fix dashboard for ${selectedCampus}. You are viewing ${
                    isDemoMode ? "Demo Sandbox" : "Live Database"
                  } mode.`
                )
              }
              title={t("topbar.readAloud")}
              className="rounded-lg border border-[var(--border)] p-1.5 text-slate-500 hover:border-teal-500 hover:text-teal-600 dark:text-slate-400"
            >
              <Volume2 className="h-4 w-4" />
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
              className="rounded-lg border border-[var(--border)] p-1.5 text-slate-500 hover:border-teal-500 hover:text-teal-600 dark:text-slate-400"
            >
              {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <Link
              href="/notifications"
              className="relative rounded-lg border border-[var(--border)] p-1.5 text-slate-500 hover:border-teal-500 hover:text-teal-600 dark:text-slate-400"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white tabular-nums">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Profile */}
            {session?.user ? (
              <div className="flex items-center gap-2 border-l border-[var(--border)] pl-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b1628] text-[11px] font-semibold text-white dark:bg-teal-600">
                  {(session.user.name || session.user.email || "U")[0].toUpperCase()}
                </div>
                <div className="hidden text-left leading-tight xl:block">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">{session.user.name}</div>
                  <div className="text-[10px] font-medium uppercase tracking-wide text-teal-600 dark:text-teal-400">
                    {session.user.role}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={t("common.signOut")}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-lg bg-[#0b1628] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                {t("common.signIn")}
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-4 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
