/**
 * Runs `html` while the browser parses the page, before first paint.
 * On the client it renders as text/plain so React doesn't warn about
 * (or re-run) the script. See next/dist/docs "Preventing Flash".
 */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
