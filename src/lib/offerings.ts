import { HttpError } from "./http";
import { OfferingModel, UniversityModel, type UniversityDoc } from "./models";
import { toAdminOffering } from "./serialize";
import { computeTotal } from "./utils";
import type { offeringSchema } from "./validation";
import type { z } from "zod";

type OfferingValues = z.output<typeof offeringSchema>;

export function toOfferingDoc({ universityId, totalFee, ...rest }: OfferingValues) {
  return { ...rest, university: universityId, totalFee: totalFee || computeTotal(rest) };
}

export async function findAdminOffering(id: string) {
  const doc = await OfferingModel.findById(id).select("+profit").populate<{ university: UniversityDoc }>("university", "name active").lean();
  if (!doc) throw new HttpError(404, "Course not found");
  return toAdminOffering(doc);
}

export async function assertUniversity(id: string) {
  if (!(await UniversityModel.exists({ _id: id }))) throw new HttpError(422, "University not found");
}
