import type { LeadStatus, Level, Mode } from "./constants";

export interface University {
  id: string;
  name: string;
  shortName: string;
  location: string;
  active: boolean;
}

export interface Offering {
  id: string;
  programme: string;
  level: Level;
  specialization: string;
  mode: Mode;
  universityId: string;
  university: string;
  location: string;
  admissionFee: number;
  programmeFeePerSem: number;
  examFeePerSem: number;
  durationSemesters: number;
  totalFee: number;
  courseCode: string;
}

export interface AdminOffering extends Offering {
  profit: number;
  active: boolean;
}

export type LeadItem = Omit<Offering, "id" | "universityId" | "location"> & { offeringId: string };

export interface Lead {
  id: string;
  name: string;
  mobile: string;
  items: LeadItem[];
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface Settings {
  showFees: boolean;
}

export interface Catalog extends Settings {
  offerings: Offering[];
}

export interface Stats {
  offerings: number;
  universities: number;
  programmes: number;
  leads: Record<LeadStatus | "TOTAL" | "TODAY", number>;
  recent: Lead[];
}
