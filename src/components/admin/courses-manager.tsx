"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { BookOpen, Download, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { CourseForm } from "./course-form";
import { ImportForm } from "./import-form";
import { PageHeader } from "./page-header";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/sheet";
import { OFFERING_COLUMNS, downloadCsv } from "@/lib/csv";
import { MODE_LABEL, MODES, type Mode } from "@/lib/constants";
import { useDeleteOffering, useOfferings, useToggleOffering, useUniversities } from "@/lib/queries";
import type { AdminOffering } from "@/lib/types";
import { cn, formatINR, normalize } from "@/lib/utils";

const PAGE = 50;

export function CoursesManager() {
  const offerings = useOfferings();
  const universities = useUniversities();
  const toggleActive = useToggleOffering();
  const remove = useDeleteOffering();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode | "">("");
  const [universityId, setUniversityId] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [editing, setEditing] = useState<AdminOffering | "new" | null>(null);
  const [importing, setImporting] = useState(false);
  const q = normalize(useDeferredValue(query));

  const programmes = useMemo(() => [...new Set(offerings.data?.map((o) => o.programme))].sort(), [offerings.data]);
  const filtered = useMemo(
    () =>
      (offerings.data ?? []).filter(
        (o) =>
          (!mode || o.mode === mode) &&
          (!universityId || o.universityId === universityId) &&
          (!q || normalize(`${o.programme}${o.specialization}${o.university}${o.courseCode}`).includes(q)),
      ),
    [offerings.data, mode, universityId, q],
  );

  const exportAll = () =>
    downloadCsv("sia-courses.csv", [
      [...OFFERING_COLUMNS],
      ...filtered.map((o) => [o.programme, o.level, o.mode, o.specialization, o.university, o.admissionFee, o.programmeFeePerSem, o.examFeePerSem, o.durationSemesters, o.totalFee, o.courseCode, o.profit]),
    ]);

  const toggle = (o: AdminOffering) => toggleActive.mutate({ id: o.id, active: !o.active }, { onError: (e) => toast.error(e.message) });
  const destroy = (o: AdminOffering) =>
    confirm(`Delete ${o.programme} ${o.specialization} (${MODE_LABEL[o.mode]}) at ${o.university}? This cannot be undone.`) &&
    remove.mutate(o.id, { onSuccess: () => toast.success("Course deleted"), onError: (e) => toast.error(e.message) });

  return (
    <>
      <PageHeader
        title="Courses"
        description={`${offerings.data?.length ?? 0} course offerings across ${universities.data?.length ?? 0} universities`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={exportAll} disabled={!filtered.length}>
              <Download className="size-4" /> Export
            </Button>
            <Button variant="outline" size="sm" onClick={() => setImporting(true)}>
              <Upload className="size-4" /> Import
            </Button>
            <Button size="sm" onClick={() => setEditing("new")}>
              <Plus className="size-4" /> Add course
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_10rem_16rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search programme, specialization, code" className="pl-10" />
        </div>
        <Select value={mode} onChange={(e) => setMode(e.target.value as Mode | "")} aria-label="Mode">
          <option value="">All modes</option>
          {MODES.map((m) => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}
        </Select>
        <Select value={universityId} onChange={(e) => setUniversityId(e.target.value)} aria-label="University">
          <option value="">All universities</option>
          {universities.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </Select>
      </div>

      <Card className="mt-4 overflow-hidden">
        {offerings.isPending ? (
          <div className="space-y-2 p-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : !filtered.length ? (
          <EmptyState icon={<BookOpen className="size-7" />} title="No courses found">
            Add a course or import your sheet to get started.
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">University</th>
                  <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Per sem</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="hidden px-4 py-3 text-right font-medium md:table-cell">Profit</th>
                  <th className="px-4 py-3 text-center font-medium">Live</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.slice(0, limit).map((o) => (
                  <tr key={o.id} className={cn("hover:bg-slate-50", !o.active && "opacity-60")}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">
                        {o.programme} {o.specialization && <span className="font-normal text-slate-500">· {o.specialization}</span>}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge tone="slate">{MODE_LABEL[o.mode]}</Badge>
                        <span className="text-xs text-slate-500 lg:hidden">{o.university}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{o.university}</td>
                    <td className="hidden px-4 py-3 text-right text-slate-600 sm:table-cell">{formatINR(o.programmeFeePerSem)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-navy-900">{formatINR(o.totalFee)}</td>
                    <td className="hidden px-4 py-3 text-right text-emerald-700 md:table-cell">{formatINR(o.profit)}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        role="switch"
                        aria-checked={o.active}
                        aria-label="Show on website"
                        onClick={() => toggle(o)}
                        className={cn("relative inline-flex h-6 w-11 rounded-full transition", o.active ? "bg-brand-600" : "bg-slate-300")}
                      >
                        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", o.active ? "left-5.5" : "left-0.5")} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setEditing(o)} aria-label="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600">
                          <Pencil className="size-4" />
                        </button>
                        <button onClick={() => destroy(o)} aria-label="Delete" className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > limit && (
              <div className="border-t border-slate-100 p-3 text-center">
                <Button variant="ghost" size="sm" onClick={() => setLimit((l) => l + PAGE)}>
                  Show more ({filtered.length - limit} remaining)
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add course" : "Edit course"}>
        {editing !== null && (
          <CourseForm key={editing === "new" ? "new" : editing.id} offering={editing === "new" ? undefined : editing} programmes={programmes} onDone={() => setEditing(null)} />
        )}
      </Sheet>
      <Sheet open={importing} onClose={() => setImporting(false)} title="Import courses">
        <ImportForm onDone={() => setImporting(false)} />
      </Sheet>
    </>
  );
}
