import { adminRoute } from "@/lib/http";
import { LeadModel } from "@/lib/models";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/constants";
import { toLead } from "@/lib/serialize";

export const GET = adminRoute(async (request) => {
  const params = new URL(request.url).searchParams;
  const status = params.get("status") as LeadStatus | null;
  const query = params.get("q")?.trim();
  const filter: Record<string, unknown> = {};
  if (status && LEAD_STATUSES.includes(status)) filter.status = status;
  if (query) {
    const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: pattern }, { mobile: pattern }, { "items.programme": pattern }, { "items.university": pattern }];
  }
  const leads = await LeadModel.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  return Response.json(leads.map(toLead));
});
