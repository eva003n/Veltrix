import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COINS, getCoin } from "@/lib/market";
import CoinView from "@/components/coins/coin-view";
import Footer from "@/components/ui/footer";

export function generateStaticParams() {
  return COINS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/coins/[id]">): Promise<Metadata> {
  const { id } = await params;
  const coin = getCoin(id);
  return { title: coin ? `${coin.name} (${coin.symbol})` : "Coin not found" };
}

export default async function CoinPage({ params }: PageProps<"/coins/[id]">) {
  const { id } = await params;
  const coin = getCoin(id);
  if (!coin) notFound();

  return (
    <>
      <main className="mx-auto w-full max-w-content px-4 pt-4.5 pb-10 sm:px-6 sm:pt-6">
        <CoinView coin={coin} />
      </main>
      <Footer>Market data: CoinGecko, CoinPaprika fallback</Footer>
      {/* Room on phones for the sticky Buy / Sell bar */}
      <div aria-hidden="true" className="h-19 sm:hidden" />
    </>
  );
}
