import type { Metadata } from "next";
import { Suspense } from "react";
import { Finder } from "@/components/finder/finder";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Find a course",
  description: "Search courses, choose a specialization and study mode, and compare university fees.",
};

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Finder />
      </Suspense>
    </div>
  );
}
