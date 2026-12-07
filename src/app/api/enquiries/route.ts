import { after } from "next/server";
import { HttpError, parseBody, publicRoute } from "@/lib/http";
import { LeadModel, OfferingModel, type UniversityDoc } from "@/lib/models";
import { notifyLead } from "@/lib/notify";
import { toLeadItem, toOffering } from "@/lib/serialize";
import { enquirySchema } from "@/lib/validation";

const hits = new Map<string, number[]>();

function rateLimit(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) throw new HttpError(429, "Too many enquiries. Please try again later.");
  hits.set(ip, [...recent, now]);
}

export const POST = publicRoute(async (request) => {
  const input = await parseBody(request, enquirySchema);
  if (input.website) return Response.json({ ok: true });
  rateLimit(request);
  const docs = await OfferingModel.find({ _id: { $in: input.offeringIds }, active: true })
    .populate<{ university: UniversityDoc }>("university")
    .lean();
  if (!docs.length) throw new HttpError(422, "Selected courses are no longer available");
  const items = docs.map((doc) => toLeadItem(toOffering(doc))).sort((a, b) => a.totalFee - b.totalFee);
  const lead = await LeadModel.create({ name: input.name.toUpperCase(), mobile: input.mobile, items });
  after(() => notifyLead({ name: lead.name, mobile: lead.mobile, items }));
  return Response.json({ ok: true, id: String(lead._id) }, { status: 201 });
});
