import { HttpError, adminRoute, parseBody } from "@/lib/http";
import { OfferingModel, UniversityModel } from "@/lib/models";
import { toUniversity } from "@/lib/serialize";
import { universitySchema } from "@/lib/validation";

type Context = RouteContext<"/api/admin/universities/[id]">;

export const PATCH = adminRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  const input = await parseBody(request, universitySchema.partial());
  const university = await UniversityModel.findByIdAndUpdate(id, input, { new: true, runValidators: true }).lean();
  if (!university) throw new HttpError(404, "University not found");
  return Response.json(toUniversity(university));
});

export const DELETE = adminRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  if (await OfferingModel.exists({ university: id })) {
    throw new HttpError(409, "Remove or move this university's courses first, or mark it inactive");
  }
  await UniversityModel.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
