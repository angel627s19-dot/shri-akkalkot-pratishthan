"use client";

import React, { useState } from "react";
import { User, Mail, List, MessageSquare, Send, Loader2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";

export function ContactFormClient({ compact = false }: { compact?: boolean }) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, subject, message }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        showToast(data.error || "Unable to send message", "error");
      } else {
        showToast(data.message || "Your message has been sent!", "success");
        setFullName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      showToast("Network error submitting message", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <User className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your Name *"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm text-[#3B1A12] placeholder:text-[#8E6D52] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
        </div>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email *"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm text-[#3B1A12] placeholder:text-[#8E6D52] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? "" : "sm:grid-cols-2"} gap-3`}>
        {!compact && (
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (Optional)"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm text-[#3B1A12] placeholder:text-[#8E6D52] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
        )}
        <div className="relative">
          <List className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject *"
            className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm text-[#3B1A12] placeholder:text-[#8E6D52] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
          />
        </div>
      </div>

      <div className="relative">
        <MessageSquare className="w-4 h-4 text-[#8B0000] absolute left-3 top-3" />
        <textarea
          required
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Your Message *"
          className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] pl-9 pr-3 py-2.5 text-sm text-[#3B1A12] placeholder:text-[#8E6D52] focus:outline-none focus:ring-2 focus:ring-[#F4B400]"
        />
      </div>

      <div className="text-center pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="btn-maroon px-8 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Send Message</span>
        </button>
      </div>
    </form>
  );
}
