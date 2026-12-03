import CurrencySwitcher from "./currency-switcher";
import ThemeToggle from "./theme-toggle";
import Logo from "./logo";
import Navbar from "./navbar";
import { USD_PKR } from "@/lib/market";

/**
 * Top bar (DESIGN.md §6): logo → nav → spacer → rate → USD/PKR → theme.
 * On phones the nav moves to the bottom tab bar and the rate is hidden.
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface sm:static">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        <Logo />
        <Navbar />
        <div className="flex-1" />
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="num hidden text-caption text-muted sm:inline">
            1 USD = Rs {USD_PKR.rate.toFixed(2)}
          </span>
          <CurrencySwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
