"use client";

import { useState, type FormEvent } from "react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "./page-header";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/sheet";
import { useDeleteUniversity, useSaveUniversity, useUniversities } from "@/lib/queries";
import { EXAM_MODE_LABEL, EXAM_MODES, OWNERSHIP_LABEL, OWNERSHIPS, SUPPORT_LABEL, SUPPORT_LEVELS } from "@/lib/constants";
import type { University } from "@/lib/types";

const blankDetails = { ownership: "", recognition: "", studyMaterial: "", onlineSupport: "", examMode: "" } as const;

function Choice<T extends string>({ label, value, options, labels, onChange }: { label: string; value: T | ""; options: readonly T[]; labels: Record<T, string>; onChange: (value: T | "") => void }) {
  return (
    <Field label={label}>
      <Select value={value} onChange={(e) => onChange(e.target.value as T | "")}>
        <option value="">Not set</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {labels[o]}
          </option>
        ))}
      </Select>
    </Field>
  );
}

type Row = University & { offerings: number };

export function UniversitiesManager() {
  const universities = useUniversities();
  const remove = useDeleteUniversity();
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const destroy = (u: Row) =>
    confirm(`Delete ${u.name}? This cannot be undone.`) &&
    remove.mutate(u.id, { onSuccess: () => toast.success("University deleted"), onError: (e) => toast.error(e.message) });

  return (
    <>
      <PageHeader
        title="Universities"
        description="Partner universities shown to students."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="size-4" /> Add university
          </Button>
        }
      />
      {universities.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !universities.data?.length ? (
        <Card>
          <EmptyState icon={<Landmark className="size-7" />} title="No universities yet">Add your first partner university.</EmptyState>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {universities.data.map((u) => (
            <Card key={u.id} className="flex items-start gap-4 p-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-800 font-display text-xs font-bold text-white">
                {u.shortName || u.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy-900">{u.name}</p>
                <p className="text-sm text-slate-500">{u.location || "—"}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone="slate">{u.offerings} courses</Badge>
                  {u.ownership && <Badge tone="brand">{OWNERSHIP_LABEL[u.ownership]}</Badge>}
                  {u.recognition && <Badge tone="green">{u.recognition}</Badge>}
                  {!u.active && <Badge tone="rose">Hidden</Badge>}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditing(u)} aria-label="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600">
                  <Pencil className="size-4" />
                </button>
                <button onClick={() => destroy(u)} aria-label="Delete" className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add university" : "Edit university"}>
        {editing !== null && <UniversityForm key={editing === "new" ? "new" : editing.id} university={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
      </Sheet>
    </>
  );
}

function UniversityForm({ university, onDone }: { university?: University; onDone: () => void }) {
  const [form, setForm] = useState<Omit<University, "id">>(() => ({
    name: "",
    shortName: "",
    location: "",
    active: true,
    ...blankDetails,
    ...university,
  }));
  const save = useSaveUniversity();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(
      { id: university?.id, ...form },
      {
        onSuccess: () => {
          toast.success(university ? "University updated" : "University added");
          onDone();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Name">
        <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Short name">
          <Input value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value.toUpperCase() })} placeholder="e.g. DBU" />
        </Field>
        <Field label="Location">
          <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, State" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Choice label="University type" value={form.ownership} options={OWNERSHIPS} labels={OWNERSHIP_LABEL} onChange={(ownership) => setForm({ ...form, ownership })} />
        <Field label="Recognition">
          <Input value={form.recognition} onChange={(e) => setForm({ ...form, recognition: e.target.value })} placeholder="e.g. UGC, DEB" />
        </Field>
        <Choice label="Study material" value={form.studyMaterial} options={SUPPORT_LEVELS} labels={SUPPORT_LABEL} onChange={(studyMaterial) => setForm({ ...form, studyMaterial })} />
        <Choice label="Online support" value={form.onlineSupport} options={SUPPORT_LEVELS} labels={SUPPORT_LABEL} onChange={(onlineSupport) => setForm({ ...form, onlineSupport })} />
        <Choice label="Exam mode" value={form.examMode} options={EXAM_MODES} labels={EXAM_MODE_LABEL} onChange={(examMode) => setForm({ ...form, examMode })} />
      </div>
      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="size-4 accent-brand-600" />
        Show on website
      </label>
      <Button type="submit" className="w-full" disabled={save.isPending}>
        {university ? "Save changes" : "Add university"}
      </Button>
    </form>
  );
}
