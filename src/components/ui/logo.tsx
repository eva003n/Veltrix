import Link from "next/link";

/** Lime rounded square with a dark chevron "V" (DESIGN.md §2). */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" className="flex-none">
      <rect width="30" height="30" rx="8" className="fill-accent" />
      <path
        d="M8 9l7 13 7-13"
        className="fill-none stroke-on-accent"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" aria-label="Veltrix home" className="flex items-center gap-2 sm:gap-2.5">
      <span className="sm:hidden">
        <LogoMark size={28} />
      </span>
      <span className="hidden sm:block">
        <LogoMark />
      </span>
      <span className="font-display text-lg font-bold tracking-tight-display sm:text-wordmark">
        Veltrix
      </span>
    </Link>
  );
}
