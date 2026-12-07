import type { LeadDoc, OfferingDoc, UniversityDoc } from "./models";
import type { AdminOffering, Lead, LeadItem, Offering, University } from "./types";
import type { LeadStatus, Level, Mode } from "./constants";

type PopulatedOffering = Omit<OfferingDoc, "university"> & { university: UniversityDoc };

export const toUniversity = (u: UniversityDoc): University => ({
  id: String(u._id),
  name: u.name,
  shortName: u.shortName ?? "",
  location: u.location ?? "",
  active: u.active ?? true,
});

export const toOffering = (o: PopulatedOffering): Offering => ({
  id: String(o._id),
  programme: o.programme,
  level: (o.level ?? "UG") as Level,
  specialization: o.specialization ?? "",
  mode: o.mode as Mode,
  universityId: String(o.university._id),
  university: o.university.name,
  location: o.university.location ?? "",
  admissionFee: o.admissionFee ?? 0,
  programmeFeePerSem: o.programmeFeePerSem ?? 0,
  examFeePerSem: o.examFeePerSem ?? 0,
  durationSemesters: o.durationSemesters,
  totalFee: o.totalFee,
  courseCode: o.courseCode ?? "",
});

export const toAdminOffering = (o: PopulatedOffering): AdminOffering => ({
  ...toOffering(o),
  profit: o.profit ?? 0,
  active: o.active ?? true,
});

export const toLead = (l: LeadDoc): Lead => ({
  id: String(l._id),
  name: l.name,
  mobile: l.mobile,
  status: l.status as LeadStatus,
  notes: l.notes ?? "",
  createdAt: new Date(l.createdAt).toISOString(),
  items: l.items.map((i) => ({
    offeringId: String(i.offeringId),
    programme: i.programme ?? "",
    level: (i.level ?? "UG") as Level,
    specialization: i.specialization ?? "",
    mode: i.mode as Mode,
    university: i.university ?? "",
    admissionFee: i.admissionFee ?? 0,
    programmeFeePerSem: i.programmeFeePerSem ?? 0,
    examFeePerSem: i.examFeePerSem ?? 0,
    durationSemesters: i.durationSemesters ?? 0,
    totalFee: i.totalFee ?? 0,
    courseCode: i.courseCode ?? "",
  })),
});

export const toLeadItem = ({ id, ...offering }: Offering): LeadItem => ({ ...offering, offeringId: id });
