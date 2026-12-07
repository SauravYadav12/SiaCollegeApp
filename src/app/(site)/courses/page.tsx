import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Finder } from "@/components/finder/finder";
import { FormSkeleton } from "@/components/finder/catalog-gate";

export const metadata: Metadata = {
  title: "Find a course",
  description: "Search a course, choose a specialization and study mode, and compare universities.",
};

export default function CoursesPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 sm:px-6 sm:py-10 md:grid-cols-[1fr_minmax(0,28rem)] md:items-start md:gap-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-700 px-6 py-7 text-white shadow-lift md:sticky md:top-24 md:min-h-[32rem] md:px-10 md:py-12">
        <div className="absolute inset-0 bg-pattern opacity-[0.08]" />
        <Image
          src="/images/students.webp"
          alt=""
          width={1000}
          height={1500}
          sizes="(min-width: 768px) 30vw, 40vw"
          className="absolute right-0 bottom-0 h-full w-2/5 object-cover object-top opacity-25 [mask-image:linear-gradient(to_left,black,transparent)] md:w-1/2 md:opacity-40"
        />
        <div className="relative max-w-sm">
          <span className="inline-block -rotate-3 rounded-lg bg-white px-3 py-1 font-script text-sm text-navy-900 shadow-lg md:text-base">Education for a Better Tomorrow</span>
          <h1 className="mt-4 text-3xl leading-tight font-extrabold md:text-5xl">
            Find Your <span className="text-accent-400">Right Course</span>
          </h1>
          <p className="mt-2 text-sm font-medium tracking-wide text-white/80 md:text-base">Search | Compare | Choose | Grow</p>
          <p className="mt-6 hidden max-w-xs text-white/75 md:block">
            Pick your course, specialization and study mode — we will show every university that offers it so you can compare side by side.
          </p>
          <p className="mt-10 hidden font-script text-2xl text-white/90 md:block">“Right Information Leads to a Brighter Future”</p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-7">
        <Suspense fallback={<FormSkeleton />}>
          <Finder />
        </Suspense>
      </section>
    </div>
  );
}
