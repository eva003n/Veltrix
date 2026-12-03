"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <TriangleAlert size={22} aria-hidden="true" className="text-warn" />
      <h1 className="m-0 text-heading">Something went wrong</h1>
      <p className="m-0 max-w-105 text-muted">
        This page hit an error while loading. Your paper portfolio is saved in this browser and is safe.
      </p>
      <button type="button" onClick={reset} className="btn">
        Try again
      </button>
    </main>
  );
}
