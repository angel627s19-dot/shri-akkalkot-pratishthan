"use client";

import React, { useState } from "react";
import { User, Mail, Phone, List, MessageSquare, Send, Loader2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";

export function VolunteerFormClient({ enabled = true }: { enabled?: boolean }) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [initiative, setInitiative] = useState("ANNADAN_SEVA");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (!enabled) {
    return (
      <div className="p-5 rounded-xl bg-[#FDF2DB] border border-[#E2BA6F] text-center text-sm text-[#6E4736]">
        Volunteer registrations are temporarily paused by the administrator.
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, initiative, message }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        showToast(data.error || "Unable to submit volunteer registration", "error");
      } else {
        showToast(data.message || "Welcome to our Sevabhav Family!", "success");
        setFullName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      showToast("Network error submitting registration", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-3">
          <div className="relative">
            <User className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name *"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm"
            />
          </div>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address *"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm"
            />
          </div>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number *"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <List className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
            <select
              value={initiative}
              onChange={(e) => setInitiative(e.target.value)}
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm"
            >
              <option value="ANNADAN_SEVA">Annadan Seva</option>
              <option value="TEMPLE_SEVA">Temple Seva</option>
              <option value="BLOOD_DONATION">Blood Donation Camp</option>
              <option value="EDUCATION_SUPPORT">Education Support</option>
              <option value="EVENT_SUPPORT">Utsav &amp; Palkhi Seva</option>
            </select>
          </div>
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your Message *"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="text-center pt-1">
        <button
          type="submit"
          disabled={loading}
          className="btn-maroon px-8 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Register Now</span>
        </button>
      </div>
    </form>
  );
}
