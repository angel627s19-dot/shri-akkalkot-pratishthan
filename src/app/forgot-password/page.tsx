"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      setStatusMsg(data.message || data.error || "Request processed.");
    } catch {
      setStatusMsg("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot Password" subtitle="Enter your registered email to reset password">
      {statusMsg && (
        <div className="mb-3 rounded-lg bg-[#FDF2DB] border border-[#E2BA6F] text-[#4A1C12] text-xs px-3 py-2.5">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Registered Email Address"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-maroon w-full py-2.5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Send Reset Link</span>
        </button>
      </form>

      <p className="text-center text-xs text-[#6E4736] mt-4">
        Remembered your password?{" "}
        <Link href="/login" className="font-bold text-[#8B0000] hover:underline">
          Back to Login
        </Link>
      </p>
    </AuthShell>
  );
}
