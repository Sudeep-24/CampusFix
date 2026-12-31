"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, department, studentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Registration failed.");
        return;
      }
      toast.success("Account created! Please sign in.");
      router.push("/auth/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7fa] p-4 dark:bg-[#070e1b]">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-[#0e1a2e]">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-base font-bold">Campus Fix</span>
        </Link>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">Create student account</h1>
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="University Email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <div className="grid grid-cols-2 gap-2.5">
            <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900" />
            <input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="Student ID" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 py-2.5 text-sm font-semibold text-white"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-500">
          Already registered? <Link href="/auth/login" className="font-semibold text-teal-600 hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
