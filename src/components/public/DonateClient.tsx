"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HandCoins,
  ShieldCheck,
  CheckCircle2,
  Download,
  CreditCard,
  Smartphone,
  Landmark,
  AlertTriangle,
  Loader2,
  UserCheck,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { DONATION_CATEGORY_LABELS, formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const PRESET_AMOUNTS = [101, 251, 501, 1100, 2501, 5100];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DonateClient({
  enabled,
  allowAnonymous,
  razorpayConfigured,
  initialCategory = "ANNADAN_SEVA",
  initialAmount = 501,
  user,
}: {
  enabled: boolean;
  allowAnonymous: boolean;
  razorpayConfigured: boolean;
  initialCategory?: string;
  initialAmount?: number;
  user?: { name: string; email: string; phone?: string | null } | null;
}) {
  const { showToast } = useToast();
  const [category, setCategory] = useState(
    DONATION_CATEGORY_LABELS[initialCategory] ? initialCategory : "ANNADAN_SEVA"
  );
  const [amountRupees, setAmountRupees] = useState<number>(initialAmount || 501);
  const [customAmount, setCustomAmount] = useState<string>(String(initialAmount || 501));
  const [paymentMode, setPaymentMode] = useState<"UPI" | "RAZORPAY" | "CARD" | "NET_BANKING">("UPI");
  const [fullName, setFullName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [gatewayWarning, setGatewayWarning] = useState<string | null>(null);

  const [verifiedReceipt, setVerifiedReceipt] = useState<{
    receiptNumber: string;
    receiptToken: string;
    transactionId: string;
    amountPaise: number;
  } | null>(null);

  if (!enabled) {
    return (
      <div className="devotional-card p-8 text-center space-y-2">
        <HandCoins className="w-10 h-10 text-[#8B0000] mx-auto" />
        <h3 className="font-devotional font-bold text-xl text-[#650000]">
          Online Donations Temporarily Paused
        </h3>
        <p className="text-sm text-[#6E4736]">
          Please visit Swami Samarth Math, Sangli in person or contact the Math office for direct
          trust offerings.
        </p>
      </div>
    );
  }

  const handlePreset = (amt: number) => {
    setAmountRupees(amt);
    setCustomAmount(String(amt));
  };

  const handleCustomChange = (val: string) => {
    setCustomAmount(val);
    const parsed = Number(val);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setAmountRupees(Math.floor(parsed));
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGatewayWarning(null);

    if (amountRupees < 11) {
      showToast("Minimum sacred offering is ₹11.", "error");
      return;
    }

    setLoading(true);
    try {
      const orderRes = await fetch("/api/donations/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: isAnonymous ? "Anonymous Devotee" : fullName,
          email,
          phone,
          address,
          panNumber,
          amountRupees,
          category,
          paymentMode,
          isAnonymous,
          notes,
        }),
      });

      const orderData = (await orderRes.json()) as {
        configured?: boolean;
        error?: string;
        keyId?: string;
        orderId?: string;
        amountPaise?: number;
        currency?: string;
        receiptNumber?: string;
      };

      if (!orderRes.ok) {
        if (orderData.configured === false) {
          setGatewayWarning(
            orderData.error ||
              "Razorpay credentials are not configured on the server yet. Live payment processing requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
          );
        } else {
          showToast(orderData.error || "Unable to initiate payment", "error");
        }
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        showToast("Could not load Razorpay Checkout script. Check internet connectivity.", "error");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || "INR",
        name: "Shri Akkalkot Pratishthan",
        description: `${DONATION_CATEGORY_LABELS[category]} (${orderData.receiptNumber})`,
        order_id: orderData.orderId,
        prefill: {
          name: isAnonymous ? "Anonymous Devotee" : fullName,
          email,
          contact: phone,
        },
        theme: { color: "#8B0000" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/donations/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as {
              ok?: boolean;
              error?: string;
              receiptNumber?: string;
              receiptToken?: string;
              transactionId?: string;
              amountPaise?: number;
            };

            if (!verifyRes.ok || !verifyData.ok) {
              showToast(verifyData.error || "Payment verification failed", "error");
            } else {
              showToast("Offering verified! Thank you for your devotion.", "success");
              setVerifiedReceipt({
                receiptNumber: verifyData.receiptNumber!,
                receiptToken: verifyData.receiptToken!,
                transactionId: verifyData.transactionId!,
                amountPaise: verifyData.amountPaise!,
              });
            }
          } catch {
            showToast("Server verification error after payment", "error");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            showToast("Payment window closed before completion.", "info");
          },
        },
      });

      rzp.open();
    } catch {
      showToast("Network error initiating donation", "error");
      setLoading(false);
    }
  };

  if (verifiedReceipt) {
    return (
      <div className="devotional-card p-8 text-center space-y-4">
        <CheckCircle2 className="w-14 h-14 text-emerald-700 mx-auto" />
        <p className="font-marathi text-base font-bold text-[#8B0000]">|| श्री स्वामी समर्थ ||</p>
        <h3 className="font-devotional text-2xl font-bold text-[#650000]">
          Sacred Offering Verified
        </h3>
        <p className="text-sm text-[#4A2518] max-w-md mx-auto">
          Your contribution of{" "}
          <strong>{formatINR(Math.round(verifiedReceipt.amountPaise / 100))}</strong> has been
          verified server-side.
        </p>
        <div className="max-w-sm mx-auto rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] p-4 text-xs text-left space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[#6E4736]">Receipt Number:</span>
            <strong className="text-[#650000]">{verifiedReceipt.receiptNumber}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E4736]">Transaction ID:</span>
            <strong className="text-[#650000]">{verifiedReceipt.transactionId}</strong>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={`/api/donations/receipt/${verifiedReceipt.receiptNumber}?token=${verifiedReceipt.receiptToken}`}
            className="btn-maroon px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[#F4B400]" />
            <span>Download Official Receipt (PDF)</span>
          </a>
          <button
            type="button"
            onClick={() => setVerifiedReceipt(null)}
            className="btn-cream px-5 py-2.5 rounded-full text-sm font-semibold"
          >
            Offer Another Seva
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
      <div className="lg:col-span-8 devotional-card p-6 sm:p-7">
        {!razorpayConfigured && (
          <div className="mb-5 rounded-xl bg-[#FFF3CD] border border-[#D99506] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#5C3100]">
            <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <strong>Payment Gateway Configuration Notice:</strong> Live Razorpay keys (
              <code>RAZORPAY_KEY_ID</code> / <code>RAZORPAY_KEY_SECRET</code>) are not configured
              yet in the server environment. Real payments cannot be captured until valid Razorpay
              keys are supplied.
            </div>
          </div>
        )}

        {gatewayWarning && (
          <div className="mb-5 rounded-xl bg-[#7A0C0C] text-[#FFF4DF] p-4 text-xs sm:text-sm border border-[#F4B400]/50">
            {gatewayWarning}
          </div>
        )}

        <form onSubmit={handleDonate} className="space-y-6">
          {/* Step 1: Seva Category */}
          <div>
            <label className="block font-devotional font-bold text-base text-[#650000] mb-2">
              1. Select Seva / Donation Nidhi
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {Object.entries(DONATION_CATEGORY_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`p-3 rounded-xl text-left text-xs sm:text-sm font-medium border transition-all ${
                    category === key
                      ? "bg-[#7D0808] text-[#FFF4DF] border-[#7D0808] shadow-sm"
                      : "bg-[#FFFDF8] text-[#4A1C12] border-[#E2BA6F] hover:bg-[#FBE8C8]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Amount */}
          <div>
            <label className="block font-devotional font-bold text-base text-[#650000] mb-2">
              2. Choose Sacred Offering Amount (INR)
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handlePreset(amt)}
                  className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
                    amountRupees === amt
                      ? "bg-[#F4B400] text-[#530000] border-[#C78200]"
                      : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F] hover:bg-[#FBE8C8]"
                  }`}
                >
                  {formatINR(amt)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 max-w-xs">
              <span className="font-bold text-lg text-[#650000]">₹</span>
              <input
                type="number"
                min={11}
                required
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                placeholder="Enter custom amount"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm font-bold text-[#650000]"
              />
            </div>
          </div>

          {/* Step 3: Donor Details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="font-devotional font-bold text-base text-[#650000]">
                3. Donor Information
              </label>
              {allowAnonymous && (
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#650000] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-[#C9963B] accent-[#8B0000]"
                  />
                  <span>Donate Anonymously (Hide public name)</span>
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required={!isAnonymous}
                disabled={isAnonymous}
                value={isAnonymous ? "Anonymous Devotee" : fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name *"
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm disabled:opacity-60"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address (for Receipt) *"
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number *"
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="PAN Number (Optional)"
                className="rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm uppercase"
              />
            </div>

            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City / Address (Optional)"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sankalp / Prayer Note (Optional)"
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E2BA6F] px-3.5 py-2 text-sm"
            />
          </div>

          {/* Step 4: Payment Method */}
          <div>
            <label className="block font-devotional font-bold text-base text-[#650000] mb-2">
              4. Preferred Payment Method (Razorpay Verified)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "UPI", label: "UPI / GPay / PhonePe", icon: <Smartphone className="w-4 h-4" /> },
                  { id: "CARD", label: "Debit / Credit Card", icon: <CreditCard className="w-4 h-4" /> },
                  { id: "NET_BANKING", label: "Net Banking", icon: <Landmark className="w-4 h-4" /> },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMode(m.id)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 text-center transition-colors ${
                    paymentMode === m.id
                      ? "bg-[#7D0808] text-[#FFF4DF] border-[#7D0808]"
                      : "bg-[#FFFDF8] text-[#650000] border-[#E2BA6F]"
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-maroon w-full py-3.5 rounded-full text-base font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <HandCoins className="w-5 h-5 text-[#F4B400]" />}
            <span>Proceed to Verified Payment ({formatINR(amountRupees)})</span>
          </button>
        </form>
      </div>

      {/* Right Column Info */}
      <div className="lg:col-span-4 space-y-5">
        <div className="devotional-card overflow-hidden">
          <img
            src="/images/donation-kalash.jpg"
            alt="Temple Donation Hundi"
            className="w-full h-44 object-cover"
          />
          <div className="p-5 space-y-3">
            <h3 className="font-devotional font-bold text-lg text-[#650000]">
              Sacred Utilization of Nidhi
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2518] leading-relaxed">
              Every rupee offered to Shri Akkalkot Pratishthan goes directly toward daily Annadan
              Mahaprasad, Sanctum Aarti &amp; Pooja, temple upkeep, and charitable Sevabhav drives.
            </p>
            <div className="pt-2 border-t border-[#E6C78A] flex items-center gap-2 text-xs text-emerald-800 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Server-side HMAC signature &amp; Razorpay webhook verification</span>
            </div>
          </div>
        </div>

        <div className="devotional-card p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#650000]">
            <UserCheck className="w-5 h-5" />
            <h4 className="font-devotional font-bold text-base">Devotee Donation History</h4>
          </div>
          <p className="text-xs text-[#6E4736]">
            {user
              ? "View all your verified receipts and past offerings anytime."
              : "Sign in to your devotee account to view and re-download past donation receipts."}
          </p>
          <Link
            href={user ? "/my-donations" : "/login?redirect=/my-donations"}
            className="btn-cream w-full py-2 rounded-full text-xs font-semibold text-center block"
          >
            {user ? "View My Donation History" : "Sign In for History"}
          </Link>
        </div>
      </div>
    </div>
  );
}
