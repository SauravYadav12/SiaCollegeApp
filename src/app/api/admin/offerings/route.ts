import { adminRoute, parseBody } from "@/lib/http";
import { OfferingModel, type UniversityDoc } from "@/lib/models";
import { assertUniversity, findAdminOffering, toOfferingDoc } from "@/lib/offerings";
import { toAdminOffering } from "@/lib/serialize";
import { offeringSchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const docs = await OfferingModel.find()
    .batchSize(5000)
    .select("+profit")
    .populate<{ university: UniversityDoc }>("university", "name active")
    .sort({ programme: 1, specialization: 1, mode: 1 })
    .lean();
  return Response.json(docs.filter((d) => d.university).map(toAdminOffering));
});

export const POST = adminRoute(async (request) => {
  const input = await parseBody(request, offeringSchema);
  await assertUniversity(input.universityId);
  const doc = await OfferingModel.create(toOfferingDoc(input));
  return Response.json(await findAdminOffering(String(doc._id)), { status: 201 });
});
