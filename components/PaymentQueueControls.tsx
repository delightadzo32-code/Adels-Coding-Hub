"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function PaymentQueueControls() {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  function refresh() {
    startRefresh(() => router.refresh());
  }

  useEffect(() => {
    const timer = window.setInterval(() => startRefresh(() => router.refresh()), 15_000);
    return () => window.clearInterval(timer);
  }, [router]);

  return <button className="refresh-button" type="button" onClick={refresh} disabled={isRefreshing}>
    <RefreshCw size={16} className={isRefreshing ? "spinning" : ""}/><span>{isRefreshing ? "Refreshing" : "Refresh"}</span>
  </button>;
}
