import { HttpError, adminRoute, parseBody } from "@/lib/http";
import { LeadModel } from "@/lib/models";
import { toLead } from "@/lib/serialize";
import { leadUpdateSchema } from "@/lib/validation";

type Context = RouteContext<"/api/admin/leads/[id]">;

export const PATCH = adminRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  const input = await parseBody(request, leadUpdateSchema);
  const lead = await LeadModel.findByIdAndUpdate(id, input, { new: true }).lean();
  if (!lead) throw new HttpError(404, "Lead not found");
  return Response.json(toLead(lead));
});

export const DELETE = adminRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await LeadModel.findByIdAndDelete(id);
  return Response.json({ ok: true });
});
