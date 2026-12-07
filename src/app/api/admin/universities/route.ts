import { adminRoute, parseBody } from "@/lib/http";
import { OfferingModel, UniversityModel } from "@/lib/models";
import { toUniversity } from "@/lib/serialize";
import { universitySchema } from "@/lib/validation";

export const GET = adminRoute(async () => {
  const [universities, counts] = await Promise.all([
    UniversityModel.find().sort({ name: 1 }).lean(),
    OfferingModel.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$university", count: { $sum: 1 } } }]),
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c.count]));
  return Response.json(universities.map((u) => ({ ...toUniversity(u), offerings: byId.get(String(u._id)) ?? 0 })));
});

export const POST = adminRoute(async (request) => {
  const input = await parseBody(request, universitySchema);
  const university = await UniversityModel.create(input);
  return Response.json(toUniversity(university.toObject()), { status: 201 });
});
