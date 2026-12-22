"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useToast } from "@/components/shared/ToastProvider";

function ResetPasswordInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { showToast } = useToast();
  const token = sp.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setErrorMsg("Passwords do not match");
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to reset password");
      } else {
        showToast("Password reset! Please sign in.", "success");
        router.push("/login");
      }
    } catch {
      setErrorMsg("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset Password" subtitle="Choose a strong new password">
      {errorMsg && (
        <div className="mb-3 rounded-lg bg-[#7A0C0C] text-[#FFF4DF] text-xs px-3 py-2.5">
          {errorMsg}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative">
          <Lock className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New Password"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm New Password"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !token}
          className="btn-maroon w-full py-2.5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Reset Password</span>
        </button>
      </form>
      <p className="text-center text-xs text-[#6E4736] mt-4">
        <Link href="/login" className="font-bold text-[#8B0000] hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen devotional-body-bg" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
