"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MODE_LABEL } from "@/lib/constants";
import type { Offering } from "@/lib/types";
import { cn } from "@/lib/utils";

export function UniversityStep({ options, onCompare }: { options: Offering[]; onCompare: (ids: string[]) => void }) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(options.length <= 3 ? options.map((o) => o.id) : []));
  const allSelected = selected.size === options.length;
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const [first] = options;

  return (
    <section className="pb-28 md:pb-24">
      <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Select universities to compare</h1>
      <p className="mt-1 text-slate-500">
        {options.length} {options.length === 1 ? "university offers" : "universities offer"} {first?.programme}
        {first?.specialization && ` (${first.specialization})`} in {first && MODE_LABEL[first.mode]} mode.
      </p>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm text-slate-500">{selected.size} selected</span>
        <button onClick={() => setSelected(new Set(allSelected ? [] : options.map((o) => o.id)))} className="text-sm font-semibold text-brand-600 hover:underline">
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>

      <ul className="mt-3 space-y-3">
        {options.map((o) => {
          const active = selected.has(o.id);
          return (
            <li key={o.id}>
              <button
                onClick={() => toggle(o.id)}
                aria-pressed={active}
                className={cn(
                  "flex w-full items-start gap-4 rounded-2xl border bg-white p-4 text-left transition sm:items-center",
                  active ? "border-brand-500 ring-4 ring-brand-100" : "border-slate-200 hover:border-brand-300",
                )}
              >
                <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition sm:mt-0", active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300")}>
                  {active && <Check className="size-4" strokeWidth={3} />}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-display font-semibold text-navy-900">{o.university}</span>
                  <p className="mt-1 text-sm text-slate-500">
                    {o.durationSemesters} {o.durationSemesters === 1 ? "semester" : "semesters"}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-slate-200 bg-white/95 backdrop-blur-lg md:bottom-0">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm text-slate-600">
            <b className="text-navy-900">{selected.size}</b> of {options.length} selected
          </p>
          <Button disabled={!selected.size} onClick={() => onCompare(options.filter((o) => selected.has(o.id)).map((o) => o.id))}>
            Compare fees <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
