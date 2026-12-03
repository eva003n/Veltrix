"use client";

import { WifiOff } from "lucide-react";
import { useOnline } from "@/lib/online";

/** Offline banner under the top bar (DESIGN.md §7.4). Hidden while online. */
export default function ConnectionBanner() {
  const online = useOnline();
  if (online) return null;

  return (
    <div role="status" className="border-b border-line bg-bad-bg">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-small sm:px-6 sm:text-body">
        <WifiOff size={18} strokeWidth={2} aria-hidden="true" className="flex-none text-loss" />
        <strong className="font-semibold text-loss">You&apos;re offline.</strong>
        <span>Showing the last saved prices. Paper trades still save to this browser.</span>
      </div>
    </div>
  );
}
