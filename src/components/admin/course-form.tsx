"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { LEVEL_LABEL, LEVELS, MODE_LABEL, MODES, type Level, type Mode } from "@/lib/constants";
import { useSaveOffering, useUniversities } from "@/lib/queries";
import type { AdminOffering } from "@/lib/types";
import { computeTotal, formatINR } from "@/lib/utils";

const blank = {
  programme: "",
  level: "UG" as Level,
  specialization: "",
  mode: "REGULAR" as Mode,
  universityId: "",
  admissionFee: "",
  programmeFeePerSem: "",
  examFeePerSem: "",
  durationSemesters: "",
  totalFee: "",
  courseCode: "",
  profit: "",
  active: true,
};

type FormState = typeof blank;

const fromOffering = (o: AdminOffering): FormState => ({
  ...o,
  admissionFee: String(o.admissionFee),
  programmeFeePerSem: String(o.programmeFeePerSem),
  examFeePerSem: String(o.examFeePerSem),
  durationSemesters: String(o.durationSemesters),
  totalFee: o.totalFee === computeTotal(o) ? "" : String(o.totalFee),
  profit: String(o.profit || ""),
});

export function CourseForm({ offering, programmes, onDone }: { offering?: AdminOffering; programmes: string[]; onDone: () => void }) {
  const [form, setForm] = useState<FormState>(() => (offering ? fromOffering(offering) : blank));
  const universities = useUniversities();
  const save = useSaveOffering();
  const set = <K extends keyof FormState>(key: K) => (value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const num = (value: string) => Number(value) || 0;
  const autoTotal = computeTotal({
    admissionFee: num(form.admissionFee),
    programmeFeePerSem: num(form.programmeFeePerSem),
    examFeePerSem: num(form.examFeePerSem),
    durationSemesters: num(form.durationSemesters),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(
      {
        id: offering?.id,
        ...form,
        programme: form.programme.toUpperCase(),
        specialization: form.specialization.toUpperCase(),
        totalFee: form.totalFee ? num(form.totalFee) : undefined,
      },
      {
        onSuccess: () => {
          toast.success(offering ? "Course updated" : "Course added");
          onDone();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  const money = (key: "admissionFee" | "programmeFeePerSem" | "examFeePerSem" | "profit", label: string) => (
    <Field label={label}>
      <Input inputMode="numeric" value={form[key]} onChange={(e) => set(key)(e.target.value.replace(/[^\d]/g, ""))} placeholder="0" />
    </Field>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <datalist id="programmes">
        {programmes.map((p) => <option key={p} value={p} />)}
      </datalist>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Programme" className="col-span-2 sm:col-span-1">
          <Input required list="programmes" value={form.programme} onChange={(e) => set("programme")(e.target.value)} placeholder="e.g. MBA" />
        </Field>
        <Field label="Level" className="col-span-2 sm:col-span-1">
          <Select value={form.level} onChange={(e) => set("level")(e.target.value as Level)}>
            {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
          </Select>
        </Field>
        <Field label="Specialization" hint="Leave blank if none" className="col-span-2">
          <Input value={form.specialization} onChange={(e) => set("specialization")(e.target.value)} placeholder="e.g. FINANCE" />
        </Field>
        <Field label="Mode">
          <Select value={form.mode} onChange={(e) => set("mode")(e.target.value as Mode)}>
            {MODES.map((m) => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}
          </Select>
        </Field>
        <Field label="Duration (semesters)">
          <Input required inputMode="numeric" value={form.durationSemesters} onChange={(e) => set("durationSemesters")(e.target.value.replace(/\D/g, ""))} />
        </Field>
        <Field label="University" className="col-span-2">
          <Select required value={form.universityId} onChange={(e) => set("universityId")(e.target.value)}>
            <option value="">Select university</option>
            {universities.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        {money("admissionFee", "Admission fee (one-time)")}
        {money("programmeFeePerSem", "Programme fee / sem")}
        {money("examFeePerSem", "Exam fee / sem")}
        <Field label="Complete fee" hint={`Auto: ${formatINR(autoTotal)}`}>
          <Input inputMode="numeric" value={form.totalFee} onChange={(e) => set("totalFee")(e.target.value.replace(/\D/g, ""))} placeholder={String(autoTotal)} />
        </Field>
        <Field label="Course code" hint="Generated automatically when you save">
          <Input value={form.courseCode} readOnly disabled placeholder="Auto" />
        </Field>
        {money("profit", "Profit (internal)")}
      </div>
      <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
        <input type="checkbox" checked={form.active} onChange={(e) => set("active")(e.target.checked)} className="size-4 accent-brand-600" />
        Show on website
      </label>
      <Button type="submit" className="w-full" disabled={save.isPending}>
        {offering ? "Save changes" : "Add course"}
      </Button>
    </form>
  );
}
