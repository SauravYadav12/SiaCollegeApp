import type { LeadStatus } from "@/lib/constants";
import type { Tone } from "@/components/ui/misc";

export const STATUS_META: Record<LeadStatus, { label: string; tone: Tone }> = {
  NEW: { label: "New", tone: "brand" },
  CONTACTED: { label: "Contacted", tone: "amber" },
  ADMITTED: { label: "Admitted", tone: "green" },
  CLOSED: { label: "Closed", tone: "slate" },
};

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
