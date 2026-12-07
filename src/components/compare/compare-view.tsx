"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Scale, Send, Trophy, X } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { EnquirySheet } from "./enquiry-sheet";
import { lowestBy } from "@/lib/catalog";
import { MODE_LABEL } from "@/lib/constants";
import { useCatalog } from "@/lib/queries";
import type { Offering } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";

type Row = { key: keyof Offering; label: string; hint?: string; money?: boolean; strong?: boolean };

const ROWS: Row[] = [
  { key: "admissionFee", label: "Admission fee", hint: "One-time", money: true },
  { key: "programmeFeePerSem", label: "Programme fee", hint: "Per semester", money: true },
  { key: "examFeePerSem", label: "Exam fee", hint: "Per semester", money: true },
  { key: "durationSemesters", label: "Duration" },
  { key: "totalFee", label: "Complete fee", money: true, strong: true },
  { key: "courseCode", label: "Course code" },
];

const display = (row: Row, o: Offering) =>
  row.money ? formatINR(Number(o[row.key])) : row.key === "durationSemesters" ? `${o.durationSemesters} sem` : String(o[row.key] || "—");

export function CompareView() {
  const router = useRouter();
  const params = useSearchParams();
  const catalog = useCatalog();
  const hydrated = useHydrated();
  const [enquiring, setEnquiring] = useState(false);
  const ids = useMemo(() => (params.get("ids") ?? "").split(",").filter(Boolean), [params]);
  const items = useMemo(
    () => (catalog.data?.offerings ?? []).filter((o) => ids.includes(o.id)).sort((a, b) => a.totalFee - b.totalFee || a.university.localeCompare(b.university)),
    [catalog.data, ids],
  );
  const showFees = catalog.data?.showFees ?? false;
  const rows = useMemo(() => ROWS.filter((r) => showFees || !r.money), [showFees]);
  const best = showFees && items.length > 1;
  const lowest = useMemo(() => Object.fromEntries(ROWS.filter((r) => r.money).map((r) => [r.key, lowestBy(items, r.key)])), [items]);

  if (!hydrated || catalog.isPending) return <Skeleton className="h-96" />;

  if (!items.length) {
    return (
      <EmptyState icon={<Scale className="size-7" />} title="Nothing to compare yet">
        <p>Pick a course and select universities to compare their fees.</p>
        <Link href="/courses" className={buttonClass({ className: "mt-4" })}>
          Find a course
        </Link>
      </EmptyState>
    );
  }

  const [first] = items;
  const back = `/courses?${new URLSearchParams({ p: first.programme, s: first.specialization, m: first.mode })}`;
  const remove = (id: string) => router.replace(`/compare?ids=${items.filter((o) => o.id !== id).map((o) => o.id).join(",")}`, { scroll: false });
  const isLowest = (row: Row, o: Offering) => row.money && lowest[row.key] === o[row.key];

  return (
    <div className="pb-28 md:pb-24">
      <Link href={back} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline">
        <ArrowLeft className="size-4" /> Change selection
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-navy-900 sm:text-3xl">{showFees ? "Compare fees" : "Compare universities"}</h1>
      <div className="mt-2 flex flex-wrap gap-2">
        <Badge tone="navy">{first.programme}</Badge>
        {first.specialization && <Badge>{first.specialization}</Badge>}
        <Badge tone="slate">{MODE_LABEL[first.mode]}</Badge>
      </div>

      <div className="mt-6 space-y-4 md:hidden">
        {items.map((o, index) => (
          <Card key={o.id} className={cn("overflow-hidden", index === 0 && best && "ring-2 ring-emerald-400")}>
            <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-navy-800 to-brand-600 px-4 py-3 text-white">
              <div>
                <p className="font-display font-semibold">{o.university}</p>
                {index === 0 && best && (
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
            <dl className="divide-y divide-slate-100 px-4">
              {rows.map((row) => (
                <div key={row.key} className={cn("flex items-center justify-between gap-3 py-2.5", row.strong && "bg-brand-50/60 -mx-4 px-4")}>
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
          </Card>
        ))}
      </div>

      <Card className="mt-6 hidden overflow-x-auto md:block">
        <table className="w-full min-w-max text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="sticky left-0 z-10 w-48 bg-white p-4 font-medium text-slate-500">University</th>
              {items.map((o, index) => (
                <th key={o.id} className="min-w-52 p-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-base font-semibold text-navy-900">{o.university}</span>
                    {items.length > 1 && (
                      <button onClick={() => remove(o.id)} aria-label={`Remove ${o.university}`} className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                  {index === 0 && best && (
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
              <tr key={row.key} className={cn("border-b border-slate-100 last:border-0", row.strong && "bg-brand-50/60")}>
                <th className={cn("sticky left-0 z-10 p-4 font-medium text-slate-600", row.strong ? "bg-brand-50" : "bg-white")}>
                  {row.label}
                  {row.hint && <span className="block text-xs font-normal text-slate-400">{row.hint}</span>}
                </th>
                {items.map((o) => (
                  <td key={o.id} className={cn("p-4 font-semibold text-navy-900", row.strong && "font-display text-lg", isLowest(row, o) && "text-emerald-600")}>
                    {display(row, o)}
                    {isLowest(row, o) && <span className="ml-1.5 text-xs font-medium">lowest</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <p className="mt-4 text-xs text-slate-500">
        {showFees
          ? "Complete fee = admission fee + (programme fee + exam fee) × semesters. Fees are indicative and may change as per university norms."
          : "Apply to get the latest fee details from our admission counsellor."}
      </p>

      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-slate-200 bg-white/95 backdrop-blur-lg md:bottom-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="hidden text-sm text-slate-600 sm:block">Like what you see? Our counsellor will guide you through admission.</p>
          <Button size="lg" variant="accent" className="w-full sm:w-auto" onClick={() => setEnquiring(true)}>
            <Send className="size-5" /> Interested / Apply
          </Button>
        </div>
      </div>

      <EnquirySheet open={enquiring} onClose={() => setEnquiring(false)} offerings={items} showFees={showFees} />
    </div>
  );
}
