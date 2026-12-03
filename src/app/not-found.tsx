import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <p className="num m-0 text-caption text-muted">404</p>
      <h1 className="m-0 text-heading">Page not found</h1>
      <p className="m-0 max-w-105 text-muted">That page or coin isn&apos;t on Veltrix.</p>
      <Link href="/" className="btn">
        Browse markets
      </Link>
    </main>
  );
}
