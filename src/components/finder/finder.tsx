"use client";

import { Check, ChevronRight, RefreshCw, SearchX, WifiOff } from "lucide-react";
import { useFinder, type Step } from "./use-finder";
import { CourseStep } from "./course-step";
import { ModeStep, SpecializationStep } from "./choice-steps";
import { UniversityStep } from "./university-step";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { MODE_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";

const STEPS: { id: Step; label: string }[] = [
  { id: "course", label: "Course" },
  { id: "specialization", label: "Specialization" },
  { id: "mode", label: "Mode" },
  { id: "university", label: "Universities" },
];

export function Finder() {
  const finder = useFinder();
  const hydrated = useHydrated();
  const { catalog, step } = finder;
  const current = STEPS.findIndex((s) => s.id === step);
  const values: Record<Step, string | null> = {
    course: finder.programme || null,
    specialization: finder.specialization === null ? null : finder.specialization || "General",
    mode: finder.mode ? MODE_LABEL[finder.mode] : null,
    university: null,
  };

  if (!hydrated || catalog.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-14" />
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  if (catalog.isError && !catalog.data) {
    return (
      <EmptyState icon={<WifiOff className="size-7" />} title="Couldn't load courses">
        <p>Please check your internet connection and try again.</p>
        <Button className="mt-4" onClick={() => catalog.refetch()}>
          <RefreshCw className="size-4" /> Try again
        </Button>
      </EmptyState>
    );
  }

  if (!finder.programmes.length) {
    return <EmptyState icon={<SearchX className="size-7" />} title="No courses yet">Courses will appear here as soon as they are added.</EmptyState>;
  }

  return (
    <div>
      <ol className="no-scrollbar -mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {STEPS.map((s, index) => {
          const done = index < current;
          return (
            <li key={s.id} className="flex shrink-0 items-center gap-1.5">
              <button
                disabled={!done}
                onClick={() => finder.goTo(s.id)}
                className={cn(
                  "flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-sm font-medium transition",
                  index === current && "bg-navy-800 text-white",
                  done && "bg-brand-50 text-brand-700 hover:bg-brand-100",
                  index > current && "text-slate-400",
                )}
              >
                <span className={cn("grid size-6 place-items-center rounded-full text-xs font-bold", index === current ? "bg-white/20" : done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500")}>
                  {done ? <Check className="size-3.5" /> : index + 1}
                </span>
                <span className="max-w-40 truncate">{done && values[s.id] ? values[s.id] : s.label}</span>
              </button>
              {index < STEPS.length - 1 && <ChevronRight className="size-4 text-slate-300" />}
            </li>
          );
        })}
      </ol>

      <div key={step} className="animate-fade-up">
        {step === "course" && <CourseStep offerings={finder.offerings} onSelect={finder.selectCourse} />}
        {step === "specialization" && <SpecializationStep programme={finder.programme} options={finder.specializations} onSelect={finder.selectSpecialization} />}
        {step === "mode" && <ModeStep programme={finder.programme} modes={finder.modes} onSelect={finder.selectMode} />}
        {step === "university" && <UniversityStep key={finder.options.map((o) => o.id).join()} options={finder.options} onCompare={finder.compare} />}
      </div>
    </div>
  );
}
