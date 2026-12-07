"use client";

import { useState, type FormEvent } from "react";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "./page-header";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/sheet";
import { useDeleteUniversity, useSaveUniversity, useUniversities } from "@/lib/queries";
import type { University } from "@/lib/types";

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
                <div className="mt-2 flex gap-1.5">
                  <Badge tone="slate">{u.offerings} courses</Badge>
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
  const [form, setForm] = useState({ name: university?.name ?? "", shortName: university?.shortName ?? "", location: university?.location ?? "", active: university?.active ?? true });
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
