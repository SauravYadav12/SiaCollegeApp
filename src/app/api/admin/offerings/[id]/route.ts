import { HttpError, adminRoute, parseBody } from "@/lib/http";
import { OfferingModel } from "@/lib/models";
import { assertUniversity, findAdminOffering, toOfferingDoc } from "@/lib/offerings";
import { offeringSchema } from "@/lib/validation";

type Context = RouteContext<"/api/admin/offerings/[id]">;

export const PATCH = adminRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  const body = await request.clone().json().catch(() => ({}));
  if (Object.keys(body).length === 1 && typeof body.active === "boolean") {
    if (!(await OfferingModel.findByIdAndUpdate(id, { active: body.active }))) throw new HttpError(404, "Course not found");
    return Response.json(await findAdminOffering(id));
  }
  const input = await parseBody(request, offeringSchema);
  await assertUniversity(input.universityId);
  if (!(await OfferingModel.findByIdAndUpdate(id, toOfferingDoc(input), { runValidators: true }))) {
    throw new HttpError(404, "Course not found");
  }
  return Response.json(await findAdminOffering(id));
});

export const DELETE = adminRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await OfferingModel.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
