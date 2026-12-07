import { adminRoute } from "@/lib/http";
import { LeadModel, OfferingModel, UniversityModel } from "@/lib/models";
import { LEAD_STATUSES } from "@/lib/constants";
import { toLead } from "@/lib/serialize";
import type { Stats } from "@/lib/types";

export const GET = adminRoute(async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [offerings, universities, programmes, byStatus, todayCount, recent] = await Promise.all([
    OfferingModel.countDocuments({ active: true }),
    UniversityModel.countDocuments({ active: true }),
    OfferingModel.distinct("programme", { active: true }),
    LeadModel.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    LeadModel.countDocuments({ createdAt: { $gte: today } }),
    LeadModel.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  const counts = Object.fromEntries(LEAD_STATUSES.map((s) => [s, byStatus.find((b) => b._id === s)?.count ?? 0]));
  const stats: Stats = {
    offerings,
    universities,
    programmes: programmes.length,
    leads: { ...counts, TOTAL: byStatus.reduce((sum, b) => sum + b.count, 0), TODAY: todayCount } as Stats["leads"],
    recent: recent.map(toLead),
  };
  return Response.json(stats);
});
