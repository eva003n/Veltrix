"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, isActive } from "./navbar";

/** Phone navigation (DESIGN.md §8.1): fixed bottom bar, lime pill on the active tab. */
export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-surface px-2 pt-1.5 sm:hidden"
    >
      {NAV_LINKS.map(({ name, path, icon: Icon }) => {
        const active = isActive(pathname, path);
        return (
          <Link
            key={path}
            href={path}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-13 flex-col items-center justify-center gap-0.75 rounded-box py-1.5 text-micro font-medium ${
              active ? "text-text" : "text-muted"
            }`}
          >
            <span
              className={`grid h-7 w-11 place-items-center rounded-full ${
                active ? "bg-accent text-on-accent" : ""
              }`}
            >
              <Icon size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
