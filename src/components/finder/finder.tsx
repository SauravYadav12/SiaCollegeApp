"use client";

import { ArrowRight, BookOpen, Info, SearchX } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CatalogGate, FormSkeleton } from "./catalog-gate";
import { CourseSearch } from "./course-search";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";
import { getModes, getProgrammeNames, getSpecializations } from "@/lib/catalog";
import { MODE_LABEL, MODES, type Mode } from "@/lib/constants";
import type { Offering } from "@/lib/types";
import { cn } from "@/lib/utils";

function Step({ index, title, hint, className, children }: { index: number; title: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex animate-fade-up gap-3.5", className)}>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-800 text-sm font-bold text-white">{index}</span>
      <div className="min-w-0 flex-1">
        <p className="font-display font-semibold text-navy-900">{title}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
        <div className="mt-2.5">{children}</div>
      </div>
    </div>
  );
}

function FinderForm({ offerings }: { offerings: Offering[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const names = useMemo(() => getProgrammeNames(offerings), [offerings]);
  const [programme, setProgramme] = useState(() => (names.includes(params.get("p") ?? "") ? (params.get("p") as string) : ""));
  const [pickedSpec, setPickedSpec] = useState<string | null>(() => params.get("s"));
  const [pickedMode, setPickedMode] = useState<string | null>(() => params.get("m"));

  const specializations = useMemo(() => (programme ? getSpecializations(offerings, programme) : []), [offerings, programme]);
  const hasSpecs = specializations.some(Boolean);
  const specialization = !programme ? null : !hasSpecs ? specializations[0] : pickedSpec !== null && specializations.includes(pickedSpec) ? pickedSpec : null;

  const modes = useMemo(() => (specialization !== null ? getModes(offerings, programme, specialization) : []), [offerings, programme, specialization]);
  const mode = modes.find((m) => m === pickedMode) ?? (modes.length === 1 ? modes[0] : null);

  const chooseCourse = (name: string) => {
    setProgramme(name);
    setPickedSpec(null);
    setPickedMode(null);
  };

  const submit = () => {
    if (!programme || specialization === null || !mode) return;
    router.push(`/courses/results?${new URLSearchParams({ p: programme, s: specialization, m: mode })}`);
  };

  if (!names.length) {
    return <EmptyState icon={<SearchX className="size-7" />} title="No courses yet">Courses will appear here as soon as they are added.</EmptyState>;
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <Step index={1} title="Course Search" hint="e.g. BA, BBA, MBA, B.Com" className="relative z-20">
        <CourseSearch names={names} value={programme} onChange={chooseCourse} />
      </Step>

      {programme && (
        <Step index={2} title="Specialization" hint={hasSpecs ? "e.g. HR, Marketing, IT" : undefined}>
          {hasSpecs ? (
            <div className="relative">
              <BookOpen className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-brand-600" />
              <select
                aria-label="Specialization"
                value={specialization ?? ""}
                onChange={(e) => {
                  setPickedSpec(e.target.value === "__none" ? null : e.target.value);
                  setPickedMode(null);
                }}
                className={cn(inputClass, "h-13 rounded-2xl pl-12 text-base", specialization === null && "text-slate-400")}
              >
                {specialization === null && <option value="__none">Select specialization</option>}
                {specializations.map((s) => (
                  <option key={s || "general"} value={s} className="text-navy-900">
                    {s || "General (no specialization)"}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-4 py-3.5 text-sm text-slate-600 ring-1 ring-slate-200 ring-inset">
              <Info className="size-4 shrink-0 text-brand-600" /> No specialization available for this course.
            </p>
          )}
        </Step>
      )}

      {specialization !== null && (
        <Step index={3} title="Mode">
          <div role="radiogroup" aria-label="Study mode" className="grid grid-cols-3 gap-2">
            {MODES.map((m: Mode) => {
              const available = modes.includes(m);
              const checked = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  disabled={!available}
                  onClick={() => setPickedMode(m)}
                  className={cn(
                    "flex h-12 items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] font-medium transition sm:gap-2 sm:text-sm",
                    checked ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200" : "border-slate-200 bg-white text-slate-700 hover:border-brand-300",
                    !available && "cursor-not-allowed border-dashed opacity-40",
                  )}
                >
                  <span className={cn("grid size-4 shrink-0 place-items-center rounded-full border-2", checked ? "border-brand-600" : "border-slate-300")}>
                    {checked && <span className="size-2 rounded-full bg-brand-600" />}
                  </span>
                  {MODE_LABEL[m]}
                </button>
              );
            })}
          </div>
          {modes.length < MODES.length && <p className="mt-2 text-xs text-slate-500">Greyed-out modes are not offered for this course.</p>}
        </Step>
      )}

      <Button type="submit" size="lg" disabled={!mode} className="w-full bg-gradient-to-r from-brand-600 to-navy-800 text-lg">
        Submit <ArrowRight className="size-5" />
      </Button>
    </form>
  );
}

export function Finder() {
  return <CatalogGate fallback={<FormSkeleton />}>{(catalog) => <FinderForm offerings={catalog.offerings} />}</CatalogGate>;
}
