"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, Inbox, Landmark, Layers } from "lucide-react";
import { PageHeader } from "./page-header";
import { STATUS_META, formatDate } from "./status";
import { Badge, Card, Skeleton } from "@/components/ui/misc";
import { LEAD_STATUSES } from "@/lib/constants";
import { useStats } from "@/lib/queries";

export function Dashboard() {
  const { data, isPending } = useStats();

  if (isPending || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  }

  const tiles = [
    { label: "Total leads", value: data.leads.TOTAL, icon: Inbox, href: "/admin/leads" },
    { label: "Leads today", value: data.leads.TODAY, icon: CalendarClock, href: "/admin/leads" },
    { label: "Active courses", value: data.offerings, icon: BookOpen, href: "/admin/courses" },
    { label: "Programmes", value: data.programmes, icon: Layers, href: "/admin/courses" },
    { label: "Universities", value: data.universities, icon: Landmark, href: "/admin/universities" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of courses and enquiries." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {tiles.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="p-4 transition hover:border-brand-300">
              <Icon className="size-5 text-brand-600" />
              <p className="mt-3 font-display text-3xl font-bold text-navy-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="font-semibold text-navy-900">Lead pipeline</h2>
          <ul className="mt-4 space-y-3">
            {LEAD_STATUSES.map((s) => {
              const count = data.leads[s];
              const percent = data.leads.TOTAL ? Math.round((count / data.leads.TOTAL) * 100) : 0;
              return (
                <li key={s}>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">{STATUS_META[s].label}</span>
                    <b className="text-navy-900">{count}</b>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy-900">Recent enquiries</h2>
            <Link href="/admin/leads" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          {data.recent.length ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {data.recent.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-navy-900">{lead.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {lead.items[0]?.programme} · {lead.items.length} {lead.items.length === 1 ? "university" : "universities"} · {formatDate(lead.createdAt)}
                    </p>
                  </div>
                  <Badge tone={STATUS_META[lead.status].tone}>{STATUS_META[lead.status].label}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-slate-500">No enquiries yet. They will appear here as students apply.</p>
          )}
        </Card>
      </div>
    </>
  );
}
