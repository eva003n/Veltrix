"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";

export const THEME_STORAGE_KEY = "veltrix-theme";

/**
 * Put in <head>: applies the saved theme before first paint, so there's no
 * flash. With nothing saved, globals.css follows the OS setting.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="light")document.documentElement.classList.add(t)}catch(e){}})()`;

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("dark", "light");
  root.classList.add(theme);
}

function currentTheme(): Theme {
  const root = document.documentElement;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Theme toggle for the top bar: sun in dark mode, moon in light mode.
 * The icon and label switch with the `dark:` variant in CSS, not React
 * state, so the server HTML is always right and hydration never mismatches.
 */
export default function ToggleTheme() {
  // React's dev Strict Mode remount clears classes the inline script set on
  // <html>; put the saved one back. A no-op in production.
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") applyTheme(saved);
    } catch {}
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn w-11 p-0 sm:w-10"
    >
      <Moon size={18} aria-hidden="true" className="dark:hidden" />
      <Sun size={18} aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only hidden dark:inline">Switch to light theme</span>
    </button>
  );
}
