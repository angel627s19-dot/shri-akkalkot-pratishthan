"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useToast } from "@/components/shared/ToastProvider";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const redirectTarget = searchParams.get("redirect");
  const verifiedParam = searchParams.get("verified");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: string; name: string };
      };

      if (!res.ok || !data.user) {
        setErrorMsg(data.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      showToast(`Namaskar ${data.user.name}! Signed in successfully.`, "success");
      if (redirectTarget) {
        router.push(redirectTarget);
      } else if (data.user.role === "DEVOTEE") {
        router.push("/my-donations");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch {
      setErrorMsg("Network error while signing in");
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Account Login" subtitle="Admin, Coordinator & Devotee Sign In">
      {verifiedParam === "success" && (
        <div className="mb-3 rounded-lg bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs px-3 py-2">
          Email verified successfully! You may now log in.
        </div>
      )}

      {errorMsg && (
        <div className="mb-3 rounded-lg bg-[#7A0C0C] text-[#FFF4DF] text-xs px-3 py-2.5">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="relative">
          <User className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm text-[#3B1A12] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type={showPwd ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-10 py-2.5 text-sm text-[#3B1A12] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            aria-label={showPwd ? "Hide password" : "Show password"}
            className="absolute right-3 top-3 text-[#7A3B1E] hover:text-[#650000]"
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="inline-flex items-center gap-2 text-[#4A1C12] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#C9963B] accent-[#8B0000]"
            />
            <span>Remember Me</span>
          </label>
          <Link href="/forgot-password" className="text-[#8B0000] font-semibold hover:underline">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-maroon w-full py-2.5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Login</span>
        </button>
      </form>

      <p className="text-center text-xs text-[#6E4736] mt-4">
        New devotee at Sangli Math?{" "}
        <Link href="/register" className="font-bold text-[#8B0000] hover:underline">
          Create Devotee Account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen devotional-body-bg" />}>
      <LoginFormInner />
    </Suspense>
  );
}
