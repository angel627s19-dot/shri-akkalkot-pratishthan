"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    let visitorKey = "";
    try {
      visitorKey = localStorage.getItem("sap_visitor_key") || "";
      if (!visitorKey) {
        visitorKey = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem("sap_visitor_key", visitorKey);
      }
    } catch {
      visitorKey = "v-anon";
    }

    fetch("/api/analytics/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        pageTitle: document.title,
        visitorKey,
      }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
