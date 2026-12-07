export const MODES = ["REGULAR", "DISTANCE", "ONLINE"] as const;
export const LEVELS = ["UG", "PG", "DIPLOMA", "CERTIFICATE"] as const;
export const LEAD_STATUSES = ["NEW", "CONTACTED", "ADMITTED", "CLOSED"] as const;

export type Mode = (typeof MODES)[number];
export type Level = (typeof LEVELS)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];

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
