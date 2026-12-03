import PageSkeleton from "@/components/ui/page-skeleton";

/** First load: skeletons shaped like the real content, never a blank screen. */
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-content px-4 pt-4.5 pb-10 sm:px-6 sm:pt-7">
      <PageSkeleton />
    </main>
  );
}
