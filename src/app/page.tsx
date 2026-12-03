import { Suspense } from "react";
import MarketsView, { MARKETS_FOOTER } from "@/components/markets/markets-view";
import Footer from "@/components/ui/footer";
import PageSkeleton from "@/components/ui/page-skeleton";

export default function MarketsPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-content px-4 pt-4.5 pb-10 sm:px-6 sm:pt-7">
        {/* MarketsView reads the URL (search, sort, watchlist) */}
        <Suspense fallback={<PageSkeleton />}>
          <MarketsView />
        </Suspense>
      </main>
      <Footer>{MARKETS_FOOTER}</Footer>
    </>
  );
}
