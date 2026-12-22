"use client";

import React, { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";

export function EventRegistrationForm({
  eventId,
  eventTitle,
  enabled,
}: {
  eventId: string;
  eventTitle: string;
  enabled: boolean;
}) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [devoteesCount, setDevoteesCount] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  if (!enabled) {
    return (
      <div className="devotional-card p-6 text-center text-sm text-[#6E4736]">
        Registration is currently closed for this event. All devotees are welcome for open Darshan.
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, fullName, email, phone, devoteesCount, notes }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        showToast(data.error || "Unable to register", "error");
      } else {
        showToast(data.message || "Registration confirmed!", "success");
        setConfirmed(true);
      }
    } catch {
      showToast("Network error during registration", "error");
    } finally {
      setLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="devotional-card p-6 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
        <h3 className="font-devotional font-bold text-xl text-[#650000]">
          Registration Confirmed!
        </h3>
        <p className="text-sm text-[#4A2518]">
          We have recorded your registration for <strong>{eventTitle}</strong> ({devoteesCount}{" "}
          devotee(s)). || श्री स्वामी समर्थ ||
        </p>
        <button
          type="button"
          onClick={() => {
            setConfirmed(false);
            setFullName("");
            setEmail("");
            setPhone("");
            setNotes("");
          }}
          className="btn-cream px-5 py-2 rounded-full text-xs font-semibold"
        >
          Register Another Devotee
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="devotional-card p-6 space-y-4">
      <h3 className="font-devotional font-bold text-xl text-[#650000]">
        Register for this Utsav / Pooja
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full Name *"
          className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email Address *"
          className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Mobile Number *"
          className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
        />
        <input
          type="number"
          min={1}
          max={25}
          value={devoteesCount}
          onChange={(e) => setDevoteesCount(Number(e.target.value) || 1)}
          placeholder="Number of Devotees"
          className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
        />
      </div>
      <textarea
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Family Gotra / Sankalp or Special Notes (Optional)"
        className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="btn-maroon w-full py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>Confirm Event Registration</span>
      </button>
    </form>
  );
}
