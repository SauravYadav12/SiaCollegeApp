import { HttpError, adminRoute, parseBody } from "@/lib/http";
import { OfferingModel, UniversityModel } from "@/lib/models";
import { LEVELS, MODES, type Level, type Mode } from "@/lib/constants";
import { parseCsv } from "@/lib/csv";
import { importSchema } from "@/lib/validation";
import { computeTotal } from "@/lib/utils";
import { makeCourseCode } from "@/lib/course-code";

const ALIASES: Record<string, string[]> = {
  programme: ["PROGRAMME NAME", "PROGRAMME", "COURSE"],
  level: ["LEVEL"],
  mode: ["MODE"],
  specialization: ["SPECIALIZATION", "SPECIALISATION"],
  university: ["UNIVERSITY NAME", "UNIVERSITY"],
  admissionFee: ["ADMISSION FEE (ONE-TIME)", "ADMISSION FEE"],
  programmeFeePerSem: ["PROGRAMME FEE (PER SEM)", "PROGRAMME FEE"],
  examFeePerSem: ["EXAM FEE (PER SEM)", "EXAM FEE"],
  durationSemesters: ["DURATION (SEMESTERS)", "DURATION"],
  totalFee: ["COMPLETE FEE", "TOTAL FEE"],
  profit: ["PROFIT", "PRFIT"],
};

const toNumber = (value?: string) => Number(String(value ?? "").replace(/[^\d.]/g, "")) || 0;

export const POST = adminRoute(async (request) => {
  const { csv } = await parseBody(request, importSchema);
  const [header, ...rows] = parseCsv(csv);
  if (!header || !rows.length) throw new HttpError(422, "The file has no data rows");
  const headers = header.map((h) => h.trim().toUpperCase());
  const column = Object.fromEntries(
    Object.entries(ALIASES).map(([key, names]) => [key, headers.findIndex((h) => names.includes(h))]),
  ) as Record<keyof typeof ALIASES, number>;
  for (const required of ["programme", "mode", "university", "durationSemesters"] as const) {
    if (column[required] < 0) throw new HttpError(422, `Missing column: ${ALIASES[required][0]}`);
  }

  const universities = new Map((await UniversityModel.find({}, "name shortName").lean()).map((u) => [u.name.toLowerCase(), u]));
  const errors: string[] = [];
  const operations = [];

  for (const [index, row] of rows.entries()) {
    const cell = (key: keyof typeof ALIASES) => (column[key] >= 0 ? (row[column[key]] ?? "").trim() : "");
    const mode = cell("mode").toUpperCase() as Mode;
    const level = (cell("level").toUpperCase() || "UG") as Level;
    const programme = cell("programme").toUpperCase();
    const universityName = cell("university");
    if (!programme || !universityName || !MODES.includes(mode) || !LEVELS.includes(level)) {
      errors.push(`Row ${index + 2}: missing programme/university or invalid mode/level`);
      continue;
    }
    let university = universities.get(universityName.toLowerCase());
    if (!university) {
      university = (await UniversityModel.create({ name: universityName })).toObject();
      universities.set(universityName.toLowerCase(), university);
    }
    const fees = {
      admissionFee: toNumber(cell("admissionFee")),
      programmeFeePerSem: toNumber(cell("programmeFeePerSem")),
      examFeePerSem: toNumber(cell("examFeePerSem")),
      durationSemesters: Math.max(1, toNumber(cell("durationSemesters"))),
    };
    const key = { programme, specialization: cell("specialization").toUpperCase(), mode, university: university._id };
    const totalFee = toNumber(cell("totalFee")) || computeTotal(fees);
    operations.push({
      updateOne: {
        filter: key,
        update: {
          $set: {
            ...key,
            ...fees,
            level,
            totalFee,
            courseCode: makeCourseCode({ ...key, totalFee }, university),
            profit: toNumber(cell("profit")),
            active: true,
          },
        },
        upsert: true,
      },
    });
  }

  const result = operations.length ? await OfferingModel.bulkWrite(operations) : null;
  return Response.json({
    created: result?.upsertedCount ?? 0,
    updated: result?.modifiedCount ?? 0,
    skipped: errors.length,
    errors: errors.slice(0, 20),
  });
});
