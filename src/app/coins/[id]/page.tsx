import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DEFAULT_COIN_ID, isCoinId } from "@/lib/market";
import CoinView from "@/components/coins/coin-view";
import Footer from "@/components/ui/footer";
import PageSkeleton from "@/components/ui/page-skeleton";

// Coins load live in the browser, so any CoinGecko id works. One id is
// listed so the route's shell can be prerendered.
export function generateStaticParams() {
  return [{ id: DEFAULT_COIN_ID }];
}

/** "avalanche-2" → "Avalanche 2": the title without an API call */
function titleFromId(id: string) {
  return id.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export async function generateMetadata({ params }: PageProps<"/coins/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: isCoinId(id) ? titleFromId(id) : "Coin not found" };
}

/**
 * Static shell (layout, skeleton, footer) renders without the URL, so
 * navigations are instant; `params` is only read inside the Suspense boundary.
 */
export default function CoinPage({ params }: PageProps<"/coins/[id]">) {
  return (
    <>
      <main className="mx-auto w-full max-w-content px-4 pt-4.5 pb-10 sm:px-6 sm:pt-6">
        <Suspense fallback={<PageSkeleton />}>
          <CoinFromParams params={params} />
        </Suspense>
      </main>
      <Footer>Market data: CoinGecko · prices refresh every minute</Footer>
      {/* Room on phones for the sticky Buy / Sell bar */}
      <div aria-hidden="true" className="h-19 sm:hidden" />
    </>
  );
}

async function CoinFromParams({ params }: { params: PageProps<"/coins/[id]">["params"] }) {
  const { id } = await params;
  if (!isCoinId(id)) notFound();
  return <CoinView id={id} />;
}
