"use client";

import { IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "./page-header";
import { Card, Skeleton } from "@/components/ui/misc";
import { useSaveSettings, useSettings } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function SettingsManager() {
  const settings = useSettings();
  const save = useSaveSettings();
  const showFees = save.isPending ? !!save.variables?.showFees : !!settings.data?.showFees;

  const toggle = () =>
    save.mutate(
      { showFees: !showFees },
      {
        onSuccess: (s) => toast.success(s.showFees ? "Fees are now shown on the compare page" : "Fees are now hidden from the website"),
        onError: (e) => toast.error(e.message),
      },
    );

  return (
    <>
      <PageHeader title="Settings" description="Control what students see on the website." />
      {settings.isPending ? (
        <Skeleton className="h-28" />
      ) : (
        <Card className="flex items-start gap-4 p-5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <IndianRupee className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-navy-900">Show fees on compare page</p>
            <p className="mt-0.5 text-sm text-slate-500">
              Fees are never shown while students search and pick universities. When this is on, they appear on the compare page. When off, no fee amounts are shown or sent to the browser, and enquiries still record them for your team.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={showFees}
            aria-label="Show fees on compare page"
            disabled={save.isPending}
            onClick={toggle}
            className={cn("relative mt-1 inline-flex h-7 w-12 shrink-0 rounded-full transition disabled:opacity-60", showFees ? "bg-brand-600" : "bg-slate-300")}
          >
            <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", showFees ? "left-5.5" : "left-0.5")} />
          </button>
        </Card>
      )}
    </>
  );
}
