import type { Metadata } from "next";
import { Suspense } from "react";
import PortfolioView from "@/components/portfolio/portfolio-view";
import Footer from "@/components/ui/footer";
import PageSkeleton from "@/components/ui/page-skeleton";

export const metadata: Metadata = { title: "Paper portfolio" };

export default function PortfolioPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-content px-4 pt-4.5 pb-24 sm:px-6 sm:pt-7 sm:pb-10">
        <Suspense fallback={<PageSkeleton />}>
          <PortfolioView />
        </Suspense>
      </main>
      <Footer>No fees or slippage simulated. Clearing site data erases this portfolio.</Footer>
    </>
  );
}
