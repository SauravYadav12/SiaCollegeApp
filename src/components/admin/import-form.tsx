"use client";

import { useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { OFFERING_COLUMNS, downloadCsv } from "@/lib/csv";
import { useImportOfferings } from "@/lib/queries";

export function ImportForm({ onDone }: { onDone: () => void }) {
  const [csv, setCsv] = useState("");
  const importer = useImportOfferings();

  const run = () =>
    importer.mutate(csv, {
      onSuccess: (r) => {
        toast.success(`${r.created} added, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ""}`);
        if (!r.skipped) onDone();
      },
      onError: (e) => toast.error(e.message),
    });

  return (
    <div className="space-y-4 text-sm">
      <p className="text-slate-600">
        Upload a CSV exported from Excel or Google Sheets, or paste rows copied from the sheet. Existing courses with the same programme, specialization, mode and university are updated. New universities are created automatically.
      </p>
      <button
        onClick={() => downloadCsv("sia-courses-template.csv", [[...OFFERING_COLUMNS], ["MBA", "PG", "ONLINE", "FINANCE", "Example University", 2000, 25000, 2000, 4, "", "MBA-FIN-01", 5000]])}
        className="font-semibold text-brand-600 hover:underline"
      >
        Download template
      </button>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-5 font-medium text-slate-600 hover:border-brand-400 hover:bg-brand-50">
        <FileUp className="size-5" /> Choose CSV file
        <input type="file" accept=".csv,text/csv,.tsv,.txt" className="sr-only" onChange={async (e) => setCsv((await e.target.files?.[0]?.text()) ?? "")} />
      </label>
      <Textarea value={csv} onChange={(e) => setCsv(e.target.value)} placeholder="…or paste rows here (with header row)" className="min-h-40 font-mono text-xs" />
      {importer.data?.errors.length ? (
        <ul className="max-h-32 overflow-y-auto rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
          {importer.data.errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      ) : null}
      <Button className="w-full" disabled={!csv.trim() || importer.isPending} onClick={run}>
        {importer.isPending && <Loader2 className="size-4 animate-spin" />} Import courses
      </Button>
    </div>
  );
}
