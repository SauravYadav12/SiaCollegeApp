import { publicRoute } from "@/lib/http";
import { OfferingModel, type UniversityDoc } from "@/lib/models";
import { toOffering } from "@/lib/serialize";
import { getSettings } from "@/lib/settings";
import type { Catalog, Offering } from "@/lib/types";

const withoutFees = (o: Offering): Offering => ({ ...o, admissionFee: 0, programmeFeePerSem: 0, examFeePerSem: 0, totalFee: 0, courseCode: "" });

export const GET = publicRoute(async () => {
  const [docs, { showFees }] = await Promise.all([
    OfferingModel.find({ active: true }).batchSize(5000).populate<{ university: UniversityDoc }>("university").lean(),
    getSettings(),
  ]);
  const offerings = docs.filter((d) => d.university?.active).map(toOffering);
  const catalog: Catalog = { showFees, offerings: showFees ? offerings : offerings.map(withoutFees) };
  return Response.json(catalog, {
    headers: { "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=600" },
  });
});
