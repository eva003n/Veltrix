"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, ChartLine, Database, type LucideIcon } from "lucide-react";

export const NAV_LINKS: { name: string; path: string; icon: LucideIcon }[] = [
  { name: "Markets", path: "/", icon: ChartLine },
  { name: "Portfolio", path: "/portfolio", icon: BriefcaseBusiness },
  { name: "Coins", path: "/coins", icon: Database },
];

/** "/" matches only itself; other links also match their sub-pages (/coins/solana). */
export function isActive(pathname: string, path: string) {
  return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(path + "/");
}

/** Desktop top nav. Phones use <TabBar /> instead. */
export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="hidden sm:block">
      <ul className="flex flex-wrap items-center gap-0.5">
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.path);
          return (
            <li key={link.path}>
              <Link
                href={link.path}
                aria-current={active ? "page" : undefined}
                className={`block rounded-icon px-3 py-2.5 font-medium transition-colors hover:bg-raised hover:text-text ${
                  active ? "bg-raised text-text" : "text-muted"
                }`}
              >
                {link.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
