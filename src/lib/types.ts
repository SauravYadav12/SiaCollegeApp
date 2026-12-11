import type { ExamMode, LeadStatus, Level, Mode, Ownership, SupportLevel } from "./constants";

export interface UniversityDetails {
  location: string;
  ownership: Ownership | "";
  recognition: string;
  studyMaterial: SupportLevel | "";
  onlineSupport: SupportLevel | "";
  examMode: ExamMode | "";
}

export interface University extends UniversityDetails {
  id: string;
  name: string;
  shortName: string;
  active: boolean;
}

export interface Offering extends UniversityDetails {
  id: string;
  programme: string;
  level: Level;
  specialization: string;
  mode: Mode;
  universityId: string;
  university: string;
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

export type LeadItem = Omit<Offering, "id" | "universityId" | keyof UniversityDetails> & { offeringId: string };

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
