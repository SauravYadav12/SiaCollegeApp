"use client";

import { useDeferredValue, useState } from "react";
import { Download, Inbox, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "./page-header";
import { STATUS_META, formatDate } from "./status";
import { Button, buttonClass } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/sheet";
import { WhatsAppIcon } from "@/components/site/icons";
import { downloadCsv } from "@/lib/csv";
import { LEAD_STATUSES, MODE_LABEL, type LeadStatus } from "@/lib/constants";
import { useDeleteLead, useLeads, useUpdateLead } from "@/lib/queries";
import type { Lead } from "@/lib/types";
import { cn, formatINR, whatsappLink } from "@/lib/utils";

const exportLeads = (leads: Lead[]) =>
  downloadCsv(`sia-leads-${new Date().toISOString().slice(0, 10)}.csv`, [
    ["DATE", "NAME", "MOBILE", "STATUS", "PROGRAMME", "SPECIALIZATION", "MODE", "UNIVERSITY", "TOTAL FEE", "COURSE CODE", "NOTES"],
    ...leads.flatMap((l) =>
      l.items.map((i) => [new Date(l.createdAt).toLocaleString("en-IN"), l.name, l.mobile, l.status, i.programme, i.specialization, i.mode, i.university, i.totalFee, i.courseCode, l.notes]),
    ),
  ]);

export function LeadsManager() {
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);
  const leads = useLeads({ status, q });
  const update = useUpdateLead();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = leads.data?.find((l) => l.id === openId);

  const changeStatus = (id: string, next: LeadStatus) =>
    update.mutate({ id, status: next }, { onSuccess: () => toast.success(`Marked as ${STATUS_META[next].label}`), onError: (e) => toast.error(e.message) });

  return (
    <>
      <PageHeader
        title="Leads"
        description="Students who enquired through the app."
        actions={
          <Button variant="outline" size="sm" disabled={!leads.data?.length} onClick={() => leads.data && exportLeads(leads.data)}>
            <Download className="size-4" /> Export CSV
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, mobile, course, university" className="pl-10" />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {(["", ...LEAD_STATUSES] as const).map((s) => (
            <button
              key={s || "all"}
              onClick={() => setStatus(s)}
              className={cn(
                "h-11 shrink-0 rounded-xl border px-3.5 text-sm font-medium",
                status === s ? "border-navy-800 bg-navy-800 text-white" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              {s ? STATUS_META[s].label : "All"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {leads.isPending ? (
          Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-24" />)
        ) : !leads.data?.length ? (
          <Card>
            <EmptyState icon={<Inbox className="size-7" />} title="No leads found">
              {status || q ? "Try a different filter." : "Enquiries submitted on the website will show up here."}
            </EmptyState>
          </Card>
        ) : (
          leads.data.map((lead) => {
            const [first] = lead.items;
            return (
              <Card key={lead.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <button onClick={() => setOpenId(lead.id)} className="min-w-0 flex-1 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-navy-900">{lead.name}</span>
                    <span className="text-sm text-slate-500">+91 {lead.mobile}</span>
                    {lead.notes && <Badge tone="slate">Note</Badge>}
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-600">
                    {[first?.programme, first?.specialization, first && MODE_LABEL[first.mode]].filter(Boolean).join(" · ")}
                    <span className="text-slate-400"> — {lead.items.map((i) => i.university).join(", ")}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatDate(lead.createdAt)}</p>
                </button>
                <div className="flex items-center gap-2">
                  <a href={`tel:+91${lead.mobile}`} aria-label="Call" className={buttonClass({ variant: "outline", size: "icon" })}>
                    <Phone className="size-4" />
                  </a>
                  <a href={whatsappLink(`Hi ${lead.name}, this is SIA College regarding your enquiry for ${first?.programme}.`, `91${lead.mobile}`)} target="_blank" rel="noopener" aria-label="WhatsApp" className={buttonClass({ variant: "outline", size: "icon", className: "text-[#1faa53]" })}>
                    <WhatsAppIcon className="size-4" />
                  </a>
                  <Select value={lead.status} onChange={(e) => changeStatus(lead.id, e.target.value as LeadStatus)} className="h-10 w-36" aria-label="Status">
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </Select>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {open && <LeadDetail key={open.id} lead={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

function LeadDetail({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const [notes, setNotes] = useState(lead.notes);
  const update = useUpdateLead();
  const remove = useDeleteLead();

  return (
    <Sheet open onClose={onClose} title={lead.name} description={`+91 ${lead.mobile} · ${formatDate(lead.createdAt)}`}>
      <div className="space-y-4">
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
          {lead.items.map((i) => (
            <li key={i.offeringId} className="p-3.5 text-sm">
              <div className="flex justify-between gap-3">
                <b className="text-navy-900">{i.university}</b>
                <b className="shrink-0 text-navy-900">{formatINR(i.totalFee)}</b>
              </div>
              <p className="mt-0.5 text-slate-500">
                {[i.programme, i.specialization, MODE_LABEL[i.mode]].filter(Boolean).join(" · ")} · {i.durationSemesters} sem
                {i.courseCode && ` · ${i.courseCode}`}
              </p>
            </li>
          ))}
        </ul>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-slate-700">Counsellor notes</span>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call outcome, follow-up date…" />
        </label>
        <div className="flex gap-2">
          <Button
            className="flex-1"
            disabled={update.isPending || notes === lead.notes}
            onClick={() => update.mutate({ id: lead.id, notes }, { onSuccess: () => toast.success("Notes saved"), onError: (e) => toast.error(e.message) })}
          >
            Save notes
          </Button>
          <Button
            variant="outline"
            className="text-rose-600"
            aria-label="Delete lead"
            disabled={remove.isPending}
            onClick={() => confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`) && remove.mutate(lead.id, { onSuccess: onClose })}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
