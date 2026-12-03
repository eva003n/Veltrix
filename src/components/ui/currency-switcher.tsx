"use client";

import { useCurrency, type Currency } from "@/lib/currency";

const OPTIONS: Currency[] = ["USD", "PKR"];

/** USD / PKR segmented control for the top bar (DESIGN.md: Segmented control). */
export default function CurrencySwitcher() {
  const [currency, setCurrency] = useCurrency();

  return (
    <div role="group" aria-label="Display currency" className="seg">
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={currency === option}
          onClick={() => setCurrency(option)}
          className="seg-btn"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
