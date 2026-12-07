import { Schema, model, models, type InferSchemaType, type Model, type Types } from "mongoose";
import { EXAM_MODES, LEAD_STATUSES, LEVELS, MODES, OWNERSHIPS, SUPPORT_LEVELS } from "./constants";

const universitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    shortName: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    ownership: { type: String, enum: ["", ...OWNERSHIPS], default: "" },
    recognition: { type: String, trim: true, default: "" },
    studyMaterial: { type: String, enum: ["", ...SUPPORT_LEVELS], default: "" },
    onlineSupport: { type: String, enum: ["", ...SUPPORT_LEVELS], default: "" },
    examMode: { type: String, enum: ["", ...EXAM_MODES], default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const offeringSchema = new Schema(
  {
    programme: { type: String, required: true, trim: true },
    level: { type: String, enum: LEVELS, default: "UG" },
    specialization: { type: String, trim: true, default: "" },
    mode: { type: String, enum: MODES, required: true },
    university: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
    admissionFee: { type: Number, default: 0, min: 0 },
    programmeFeePerSem: { type: Number, default: 0, min: 0 },
    examFeePerSem: { type: Number, default: 0, min: 0 },
    durationSemesters: { type: Number, required: true, min: 1 },
    totalFee: { type: Number, required: true, min: 0 },
    courseCode: { type: String, trim: true, default: "" },
    profit: { type: Number, default: 0, select: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
offeringSchema.index({ programme: 1, specialization: 1, mode: 1, university: 1 }, { unique: true });

const leadItemSchema = new Schema(
  {
    offeringId: { type: Schema.Types.ObjectId, ref: "Offering" },
    programme: String,
    level: String,
    specialization: String,
    mode: String,
    university: String,
    admissionFee: Number,
    programmeFeePerSem: Number,
    examFeePerSem: Number,
    durationSemesters: Number,
    totalFee: Number,
    courseCode: String,
  },
  { _id: false },
);

const leadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true, index: true },
    items: { type: [leadItemSchema], default: [] },
    status: { type: String, enum: LEAD_STATUSES, default: "NEW", index: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);
leadSchema.index({ createdAt: -1 });

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "Admin" },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    showFees: { type: Boolean, default: true },
  },
  { timestamps: true },
);

type WithId<T> = T & { _id: Types.ObjectId; createdAt: Date; updatedAt: Date };
export type UniversityDoc = WithId<InferSchemaType<typeof universitySchema>>;
export type OfferingDoc = WithId<InferSchemaType<typeof offeringSchema>>;
export type LeadDoc = WithId<InferSchemaType<typeof leadSchema>>;
export type AdminDoc = WithId<InferSchemaType<typeof adminSchema>>;
export type SettingDoc = WithId<InferSchemaType<typeof settingSchema>>;

export const UniversityModel = (models.University as Model<UniversityDoc>) ?? model<UniversityDoc>("University", universitySchema);
export const OfferingModel = (models.Offering as Model<OfferingDoc>) ?? model<OfferingDoc>("Offering", offeringSchema);
export const LeadModel = (models.Lead as Model<LeadDoc>) ?? model<LeadDoc>("Lead", leadSchema);
export const AdminModel = (models.Admin as Model<AdminDoc>) ?? model<AdminDoc>("Admin", adminSchema);
export const SettingModel = (models.Setting as Model<SettingDoc>) ?? model<SettingDoc>("Setting", settingSchema);
