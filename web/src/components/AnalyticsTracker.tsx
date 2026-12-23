"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const GA_ID = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || !GA_ID) return;
    window.gtag?.("config", GA_ID, { page_path: pathname });
  }, [pathname]);

  return null;
}
