"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hasRefreshed = useRef(false);

  useEffect(() => {
    if (hasRefreshed.current) return;
    hasRefreshed.current = true;

    const refreshKey = `notehub-auth-layout-refreshed:${window.location.pathname}`;
    if (window.sessionStorage.getItem(refreshKey) === "true") return;
    window.sessionStorage.setItem(refreshKey, "true");

    router.refresh();
  }, [router]);

  return children;
}
