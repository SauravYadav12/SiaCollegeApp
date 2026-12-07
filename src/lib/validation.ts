import { z } from "zod";
import { EXAM_MODES, LEAD_STATUSES, LEVELS, MODES, OWNERSHIPS, SUPPORT_LEVELS } from "./constants";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const money = z.coerce.number().min(0).max(10_000_000);

export const enquirySchema = z.object({
  name: z.string().trim().regex(/^[A-Za-z ]{2,60}$/, "Please enter a valid name"),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Please enter a valid 10 digit mobile number"),
  offeringIds: z.array(objectId).min(1, "Select at least one university").max(20),
  website: z.string().max(0).optional(),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const universitySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160),
  shortName: z.string().trim().max(30).default(""),
  location: z.string().trim().max(120).default(""),
  ownership: z.enum(["", ...OWNERSHIPS]).default(""),
  recognition: z.string().trim().max(80).default(""),
  studyMaterial: z.enum(["", ...SUPPORT_LEVELS]).default(""),
  onlineSupport: z.enum(["", ...SUPPORT_LEVELS]).default(""),
  examMode: z.enum(["", ...EXAM_MODES]).default(""),
  active: z.boolean().default(true),
});

export const offeringSchema = z.object({
  programme: z.string().trim().min(1, "Programme is required").max(80),
  level: z.enum(LEVELS).default("UG"),
  specialization: z.string().trim().max(80).default(""),
  mode: z.enum(MODES),
  universityId: objectId,
  admissionFee: money,
  programmeFeePerSem: money,
  examFeePerSem: money,
  durationSemesters: z.coerce.number().int().min(1).max(20),
  totalFee: money.optional(),
  courseCode: z.string().trim().max(60).default(""),
  profit: z.coerce.number().default(0),
  active: z.boolean().default(true),
});

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  notes: z.string().max(2000).optional(),
});

export const settingsSchema = z.object({ showFees: z.boolean() });

export const importSchema = z.object({ csv: z.string().min(1).max(2_000_000) });

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type UniversityInput = z.input<typeof universitySchema>;
export type OfferingInput = z.input<typeof offeringSchema>;
