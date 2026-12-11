import type { Metadata } from "next";
import { Suspense } from "react";
import { Results } from "@/components/finder/results";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Search results", robots: { index: false } };

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-10">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Results />
      </Suspense>
    </div>
  );
}
