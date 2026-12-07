"use client";

import { ArrowRight, BookOpenCheck, Building2, MonitorSmartphone, type LucideIcon } from "lucide-react";
import { MODE_LABEL, MODES, type Mode } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MODE_INFO: Record<Mode, { icon: LucideIcon; text: string }> = {
  REGULAR: { icon: Building2, text: "Full-time classes on campus" },
  DISTANCE: { icon: BookOpenCheck, text: "Self-study with exams at centres" },
  ONLINE: { icon: MonitorSmartphone, text: "Live & recorded classes, online exams" },
};

export function SpecializationStep({ programme, options, onSelect }: { programme: string; options: string[]; onSelect: (s: string) => void }) {
  return (
    <section>
      <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Choose a specialization</h1>
      <p className="mt-1 text-slate-500">Available specializations for {programme}.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options.map((s) => (
          <button
            key={s || "general"}
            onClick={() => onSelect(s)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left font-medium text-navy-900 transition hover:border-brand-300 hover:shadow-lift"
          >
            <span>{s || "General (no specialization)"}</span>
            <ArrowRight className="size-5 text-slate-300 group-hover:text-brand-600" />
          </button>
        ))}
      </div>
    </section>
  );
}

export function ModeStep({ programme, modes, onSelect }: { programme: string; modes: Mode[]; onSelect: (m: Mode) => void }) {
  return (
    <section>
      <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">How would you like to study?</h1>
      <p className="mt-1 text-slate-500">Study modes available for {programme}.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {MODES.map((m) => {
          const { icon: Icon, text } = MODE_INFO[m];
          const available = modes.includes(m);
          return (
            <button
              key={m}
              disabled={!available}
              onClick={() => onSelect(m)}
              className={cn(
                "flex items-center gap-4 rounded-2xl border bg-white p-5 text-left transition sm:flex-col sm:items-start",
                available ? "border-slate-200 hover:border-brand-300 hover:shadow-lift" : "cursor-not-allowed border-dashed border-slate-200 opacity-50",
              )}
            >
              <div className={cn("grid size-12 shrink-0 place-items-center rounded-xl", available ? "bg-brand-50 text-brand-600" : "bg-slate-100 text-slate-400")}>
                <Icon className="size-6" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-navy-900">{MODE_LABEL[m]}</p>
                <p className="text-sm text-slate-500">{available ? text : "Not available for this course"}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
