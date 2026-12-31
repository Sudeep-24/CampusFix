"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      toast.error("Invalid email or password.");
      return;
    }
    toast.success("Welcome back to Campus Fix!");
    router.push("/dashboard");
    router.refresh();
  };

  const quickFill = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword("CampusFix@2026");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7fa] p-4 dark:bg-[#070e1b]">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-[#0e1a2e]">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold">Campus Fix</div>
            <div className="text-[11px] text-teal-600">Alliance University, Bengaluru</div>
          </div>
        </Link>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">Sign in to your account</h1>
        <p className="mt-1 text-xs text-slate-500">Access reporting, staff task queues, or admin operations.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campusfix.edu"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-slate-50 p-3.5 text-xs dark:bg-slate-900">
          <div className="mb-2 font-bold text-slate-600 dark:text-slate-300">Quick-fill seeded accounts:</div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => quickFill("aarav.student@campusfix.edu")} className="rounded-full bg-white border px-2.5 py-1 hover:border-teal-500 dark:bg-slate-800 dark:border-slate-700">Student</button>
            <button type="button" onClick={() => quickFill("rajesh.staff@campusfix.edu")} className="rounded-full bg-white border px-2.5 py-1 hover:border-teal-500 dark:bg-slate-800 dark:border-slate-700">Staff</button>
            <button type="button" onClick={() => quickFill("admin@campusfix.edu")} className="rounded-full bg-white border px-2.5 py-1 hover:border-teal-500 dark:bg-slate-800 dark:border-slate-700">Admin</button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          New student?{" "}
          <Link href="/auth/register" className="font-semibold text-teal-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
