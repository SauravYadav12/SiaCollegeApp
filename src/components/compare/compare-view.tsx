"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, LayoutGrid, Lightbulb, Scale, Send, Table2, Trophy, X } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { CatalogGate } from "@/components/finder/catalog-gate";
import { EnquirySheet } from "./enquiry-sheet";
import { formatDuration, initials, lowestBy } from "@/lib/catalog";
import { EXAM_MODE_LABEL, MODE_LABEL, OWNERSHIP_LABEL, SUPPORT_LABEL } from "@/lib/constants";
import type { Catalog, Offering } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

type Row = { key: keyof Offering; label: string; hint?: string; money?: boolean; strong?: boolean };

const ROWS: Row[] = [
  { key: "programme", label: "Course" },
  { key: "specialization", label: "Specialization" },
  { key: "mode", label: "Mode" },
  { key: "ownership", label: "University type" },
  { key: "location", label: "Location" },
  { key: "admissionFee", label: "Admission fee", hint: "One-time", money: true },
  { key: "programmeFeePerSem", label: "Programme fee", hint: "Per semester", money: true },
  { key: "examFeePerSem", label: "Exam fee", hint: "Per semester", money: true },
  { key: "totalFee", label: "Total fees", hint: "Approx.", money: true, strong: true },
  { key: "durationSemesters", label: "Course duration" },
  { key: "recognition", label: "Recognition" },
  { key: "studyMaterial", label: "Study material" },
  { key: "onlineSupport", label: "Online support" },
  { key: "examMode", label: "Exam mode" },
  { key: "courseCode", label: "Course code" },
];

const display = (row: Row, o: Offering) => {
  if (row.money) return formatINR(Number(o[row.key]));
  if (row.key === "durationSemesters") return formatDuration(o.durationSemesters);
  if (row.key === "mode") return MODE_LABEL[o.mode];
  if (row.key === "ownership") return o.ownership ? OWNERSHIP_LABEL[o.ownership] : "—";
  if (row.key === "studyMaterial" || row.key === "onlineSupport") return o[row.key] ? SUPPORT_LABEL[o[row.key] as keyof typeof SUPPORT_LABEL] : "—";
  if (row.key === "examMode") return o.examMode ? EXAM_MODE_LABEL[o.examMode] : "—";
  return String(o[row.key] || "—");
};

const APPLY_TONES = ["bg-brand-600 hover:bg-brand-700", "bg-emerald-600 hover:bg-emerald-700", "bg-accent-500 hover:bg-accent-600"];
const applyTone = (index: number) => APPLY_TONES[index % APPLY_TONES.length];

type View = "table" | "cards";

function CompareBody({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const params = useSearchParams();
  const [enquiry, setEnquiry] = useState<Offering[] | null>(null);
  const view: View = params.get("view") === "cards" ? "cards" : "table";
  const ids = useMemo(() => (params.get("ids") ?? "").split(",").filter(Boolean), [params]);
  const items = useMemo(
    () => catalog.offerings.filter((o) => ids.includes(o.id)).sort((a, b) => a.totalFee - b.totalFee || a.university.localeCompare(b.university)),
    [catalog.offerings, ids],
  );
  const { showFees } = catalog;
  const rows = useMemo(
    () => ROWS.filter((r) => (showFees || !r.money) && items.some((o) => o[r.key] !== "" && o[r.key] !== undefined)),
    [showFees, items],
  );
  const best = showFees && items.length > 1;
  const lowest = useMemo(() => Object.fromEntries(ROWS.filter((r) => r.money).map((r) => [r.key, lowestBy(items, r.key)])), [items]);

  if (!items.length) {
    return (
      <EmptyState icon={<Scale className="size-7" />} title="Nothing to compare yet">
        <p>Search a course and select universities to compare them.</p>
        <Link href="/courses" className={buttonClass({ className: "mt-4" })}>
          Find a course
        </Link>
      </EmptyState>
    );
  }

  const [first] = items;
  const back = `/courses/results?${new URLSearchParams({ p: first.programme, s: first.specialization, m: first.mode })}`;
  const url = (next: { ids?: string[]; view?: View }) => {
    const query = new URLSearchParams({ ids: (next.ids ?? ids).join(",") });
    if ((next.view ?? view) === "cards") query.set("view", "cards");
    return `/compare?${query}`;
  };
  const remove = (id: string) => router.replace(url({ ids: items.filter((o) => o.id !== id).map((o) => o.id) }), { scroll: false });
  const isLowest = (row: Row, o: Offering) => row.money && lowest[row.key] === o[row.key];
  const isBest = (index: number) => index === 0 && best;

  return (
    <div className="pb-28 md:pb-24">
      <Link href={back} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline">
        <ArrowLeft className="size-4" /> Change selection
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Compare Universities</h1>
          <p className="mt-1 text-slate-500">Compare &amp; choose the best for you.</p>
        </div>
        <div role="tablist" aria-label="Comparison view" className="inline-flex rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "table", label: "Table", icon: Table2 },
              { id: "cards", label: "Cards", icon: LayoutGrid },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              onClick={() => router.replace(url({ view: id }), { scroll: false })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition",
                view === id ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700",
              )}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {view === "table" ? (
        <Card className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-brand-50">
                <th className="sticky left-0 z-10 w-28 border-r border-b border-brand-100 bg-brand-50 p-3 font-semibold text-navy-900 sm:w-44 sm:p-4">Particulars</th>
                {items.map((o, index) => (
                  <th key={o.id} className="min-w-28 border-b border-brand-100 p-3 align-top sm:min-w-44 sm:p-4">
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-display font-semibold text-navy-900 sm:text-base">{o.university}</span>
                      {items.length > 1 && (
                        <button onClick={() => remove(o.id)} aria-label={`Remove ${o.university}`} className="-m-1 rounded-full p-1 text-slate-400 hover:bg-white">
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                    {isBest(index) && (
                      <Badge tone="green" className="mt-1.5">
                        <Trophy className="size-3" /> Best value
                      </Badge>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className={cn("border-b border-slate-100", row.strong && "bg-brand-50/60")}>
                  <th className={cn("sticky left-0 z-10 border-r border-slate-100 p-3 font-medium text-slate-700 sm:p-4", row.strong ? "bg-brand-50" : "bg-white")}>
                    {row.label}
                    {row.hint && <span className="block text-[11px] font-normal text-slate-400">{row.hint}</span>}
                  </th>
                  {items.map((o) => (
                    <td key={o.id} className={cn("p-3 text-navy-900 sm:p-4", row.strong && "font-display font-semibold sm:text-base", isLowest(row, o) && "font-semibold text-emerald-600")}>
                      {display(row, o)}
                      {isLowest(row, o) && <span className="ml-1 text-[11px] font-medium">lowest</span>}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th className="sticky left-0 z-10 border-r border-slate-100 bg-white p-3 sm:p-4" />
                {items.map((o, index) => (
                  <td key={o.id} className="p-3 sm:p-4">
                    <Button size="sm" className={cn("w-full text-white shadow-none", applyTone(index))} onClick={() => setEnquiry([o])}>
                      Apply
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((o, index) => (
            <Card key={o.id} className={cn("flex flex-col overflow-hidden", isBest(index) && "ring-2 ring-emerald-400")}>
              <div className="flex items-start gap-3 bg-gradient-to-r from-navy-800 to-brand-600 px-4 py-3 text-white">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/15 font-display text-sm font-bold">{initials(o.university)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-display leading-snug font-semibold">{o.university}</p>
                  {isBest(index) && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-bold text-emerald-950">
                      <Trophy className="size-3" /> Best value
                    </span>
                  )}
                </div>
                {items.length > 1 && (
                  <button onClick={() => remove(o.id)} aria-label={`Remove ${o.university}`} className="-m-1 rounded-full p-1.5 text-white/70 hover:bg-white/10">
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <dl className="flex-1 divide-y divide-slate-100 px-4">
                {rows.map((row) => (
                  <div key={row.key} className={cn("flex items-center justify-between gap-3 py-2.5", row.strong && "-mx-4 bg-brand-50/60 px-4")}>
                    <dt className="text-sm text-slate-500">
                      {row.label}
                      {row.hint && <span className="block text-xs text-slate-400">{row.hint}</span>}
                    </dt>
                    <dd className={cn("text-right font-semibold text-navy-900", row.strong && "font-display text-lg", isLowest(row, o) && "text-emerald-600")}>
                      {display(row, o)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="p-4 pt-2">
                <Button className={cn("w-full text-white shadow-none", applyTone(index))} onClick={() => setEnquiry([o])}>
                  Apply
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
        <Lightbulb className="size-6 shrink-0 text-brand-600" />
        <div>
          <p className="font-script text-xl text-navy-800">Compare Better, Choose Smarter</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {showFees
              ? "Total fees = admission fee + (programme fee + exam fee) × semesters. Fees are indicative and may change as per university norms."
              : "Apply to get the latest fee details from our admission counsellor."}
          </p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-slate-200 bg-white/95 backdrop-blur-lg md:bottom-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="hidden text-sm text-slate-600 sm:block">Like what you see? Our counsellor will guide you through admission.</p>
          <Button size="lg" variant="accent" className="w-full sm:w-auto" onClick={() => setEnquiry(items)}>
            <Send className="size-5" /> Interested / Apply
          </Button>
        </div>
      </div>

      <EnquirySheet open={enquiry !== null} onClose={() => setEnquiry(null)} offerings={enquiry ?? items} showFees={showFees} />
    </div>
  );
}

export function CompareView() {
  return <CatalogGate fallback={<Skeleton className="h-96" />}>{(catalog) => <CompareBody catalog={catalog} />}</CatalogGate>;
}
