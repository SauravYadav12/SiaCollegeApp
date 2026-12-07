export const MODES = ["REGULAR", "DISTANCE", "ONLINE"] as const;
export const LEVELS = ["UG", "PG", "DIPLOMA", "CERTIFICATE"] as const;
export const LEAD_STATUSES = ["NEW", "CONTACTED", "ADMITTED", "CLOSED"] as const;
export const OWNERSHIPS = ["GOVT", "PRIVATE", "DEEMED"] as const;
export const SUPPORT_LEVELS = ["YES", "LIMITED", "NO"] as const;
export const EXAM_MODES = ["OFFLINE", "ONLINE", "BOTH"] as const;

export type Mode = (typeof MODES)[number];
export type Level = (typeof LEVELS)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type Ownership = (typeof OWNERSHIPS)[number];
export type SupportLevel = (typeof SUPPORT_LEVELS)[number];
export type ExamMode = (typeof EXAM_MODES)[number];

export const OWNERSHIP_LABEL: Record<Ownership, string> = { GOVT: "Govt.", PRIVATE: "Private", DEEMED: "Deemed" };
export const SUPPORT_LABEL: Record<SupportLevel, string> = { YES: "Yes", LIMITED: "Limited", NO: "No" };
export const EXAM_MODE_LABEL: Record<ExamMode, string> = { OFFLINE: "Offline", ONLINE: "Online", BOTH: "Online & Offline" };

export const MODE_LABEL: Record<Mode, string> = {
  REGULAR: "Regular",
  DISTANCE: "Distance",
  ONLINE: "Online",
};

export const LEVEL_LABEL: Record<Level, string> = {
  UG: "Undergraduate",
  PG: "Postgraduate",
  DIPLOMA: "Diploma",
  CERTIFICATE: "Certificate",
};

export const CONTACT = {
  phone: process.env.NEXT_PUBLIC_PHONE ?? "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "",
  address: process.env.NEXT_PUBLIC_ADDRESS ?? "",
};
