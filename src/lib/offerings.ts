import { HttpError } from "./http";
import { OfferingModel, UniversityModel, type UniversityDoc } from "./models";
import { toAdminOffering } from "./serialize";
import { computeTotal } from "./utils";
import { makeCourseCode } from "./course-code";
import type { offeringSchema } from "./validation";
import type { z } from "zod";

type OfferingValues = z.output<typeof offeringSchema>;

export async function toOfferingDoc({ universityId, totalFee, ...rest }: OfferingValues) {
  const university = await UniversityModel.findById(universityId, "name shortName").lean();
  if (!university) throw new HttpError(422, "University not found");
  const total = totalFee || computeTotal(rest);
  return { ...rest, university: universityId, totalFee: total, courseCode: makeCourseCode({ ...rest, totalFee: total }, university) };
}

export async function findAdminOffering(id: string) {
  const doc = await OfferingModel.findById(id).select("+profit").populate<{ university: UniversityDoc }>("university", "name active").lean();
  if (!doc) throw new HttpError(404, "Course not found");
  return toAdminOffering(doc);
}
