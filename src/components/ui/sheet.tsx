"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Mobile bottom sheet (DESIGN.md §8.3) on a native <dialog>, which gives the
 * scrim, focus trap and Escape-to-close for free.
 */
export default function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="m-0 text-heading">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="btn w-11 p-0">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
