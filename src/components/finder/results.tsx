"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, MapPin, SearchX } from "lucide-react";
import { CatalogGate } from "./catalog-gate";
import { Button, buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, Skeleton } from "@/components/ui/misc";
import { formatDuration, getOptions, initials } from "@/lib/catalog";
import { MODE_LABEL, OWNERSHIP_LABEL } from "@/lib/constants";
import type { Offering } from "@/lib/types";
import { cn } from "@/lib/utils";

function ResultList({ options }: { options: Offering[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(() => new Set(options.length <= 3 ? options.map((o) => o.id) : []));
  const allSelected = selected.size === options.length;
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm text-slate-500">Select universities to compare</span>
        <button onClick={() => setSelected(new Set(allSelected ? [] : options.map((o) => o.id)))} className="text-sm font-semibold text-brand-600 hover:underline">
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>

      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((o) => {
          const active = selected.has(o.id);
          return (
            <li key={o.id}>
              <button
                onClick={() => toggle(o.id)}
                aria-pressed={active}
                className={cn(
                  "flex h-full w-full items-center gap-4 rounded-2xl border bg-white p-4 text-left shadow-card transition",
                  active ? "border-brand-500 ring-4 ring-brand-100" : "border-slate-200 hover:border-brand-300",
                )}
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-brand-100 font-display text-lg font-bold text-brand-700 ring-1 ring-brand-200">
                  {initials(o.university)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display leading-snug font-semibold text-navy-900">{o.university}</p>
                  {o.location && (
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                      <MapPin className="size-3 shrink-0" /> {o.location}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone="slate">{MODE_LABEL[o.mode]}</Badge>
                    {o.ownership && <Badge tone="slate">{OWNERSHIP_LABEL[o.ownership]}</Badge>}
                    <Badge tone="slate">{formatDuration(o.durationSemesters)}</Badge>
                  </div>
                </div>
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg border-2 transition", active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300")}>
                  {active && <Check className="size-4" strokeWidth={3} />}
                </span>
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
          <Button disabled={!selected.size} onClick={() => router.push(`/compare?ids=${options.filter((o) => selected.has(o.id)).map((o) => o.id).join(",")}`)}>
            Compare <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </>
  );
}

function ResultsBody({ offerings }: { offerings: Offering[] }) {
  const params = useSearchParams();
  const programme = params.get("p") ?? "";
  const specialization = params.get("s") ?? "";
  const mode = params.get("m") ?? "";
  const options = useMemo(() => getOptions(offerings, programme, specialization, mode), [offerings, programme, specialization, mode]);
  const label = `${programme}${specialization ? ` (${specialization})` : ""} – ${MODE_LABEL[mode as keyof typeof MODE_LABEL] ?? mode} Mode`;
  const back = `/courses?${params}`;

  return (
    <div className="pb-28 md:pb-24">
      <Link href={back} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline">
        <ArrowLeft className="size-4" /> Modify search
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-navy-900 sm:text-3xl">Search Results</h1>

      {options.length ? (
        <>
          <p className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3.5 text-navy-900 ring-1 ring-emerald-200 ring-inset">
            <CheckCircle2 className="size-6 shrink-0 fill-emerald-500 text-white" />
            <span>
              We found {options.length} {options.length === 1 ? "university" : "universities"} for <b>“{label}”</b>
            </span>
          </p>
          <ResultList key={options.map((o) => o.id).join()} options={options} />
        </>
      ) : (
        <EmptyState icon={<SearchX className="size-7" />} title="No universities found">
          <p>Try a different specialization or study mode.</p>
          <Link href={back} className={buttonClass({ className: "mt-4" })}>
            Modify search
          </Link>
        </EmptyState>
      )}
    </div>
  );
}

export function Results() {
  return <CatalogGate fallback={<Skeleton className="h-96" />}>{(catalog) => <ResultsBody offerings={catalog.offerings} />}</CatalogGate>;
}
