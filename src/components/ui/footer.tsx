import type { ReactNode } from "react";

/** Page footer: data note on the left, the disclaimer every page carries on the right. */
export default function Footer({ children }: { children: ReactNode }) {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-content flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-4 text-caption text-muted sm:px-6">
        <span>{children}</span>
        <span>Educational paper trading. Not financial advice.</span>
      </div>
    </footer>
  );
}
