"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useToast } from "@/components/shared/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      showToast(data.message || "Welcome to Shri Akkalkot Pratishthan!", "success");
      router.push("/my-donations");
      router.refresh();
    } catch {
      setErrorMsg("Network error during registration");
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Devotee Signup" subtitle="Create an account to track offerings & seva">
      {errorMsg && (
        <div className="mb-3 rounded-lg bg-[#7A0C0C] text-[#FFF4DF] text-xs px-3 py-2.5">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <User className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name *"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="relative">
          <Phone className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#8B0000] absolute left-3.5 top-3.5" />
          <input
            type={showPwd ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 chars, 1 uppercase, 1 number)"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-10 pr-10 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPwd((v) => !v)}
            className="absolute right-3 top-3 text-[#7A3B1E]"
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-maroon w-full py-2.5 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span>Create Account</span>
        </button>
      </form>

      <p className="text-center text-xs text-[#6E4736] mt-4">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[#8B0000] hover:underline">
          Login Here
        </Link>
      </p>
    </AuthShell>
  );
}
