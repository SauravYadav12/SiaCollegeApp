import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db";
import { AdminModel, OfferingModel, UniversityModel } from "../src/lib/models";
import type { Level, Mode } from "../src/lib/constants";
import type { UniversityDetails } from "../src/lib/types";
import { computeTotal } from "../src/lib/utils";
import { makeCourseCode } from "../src/lib/course-code";

const universities = [
  { name: "Aravali University (Sample)", shortName: "AU", location: "Jaipur, Rajasthan", details: { ownership: "PRIVATE", recognition: "UGC", studyMaterial: "YES", onlineSupport: "YES", examMode: "OFFLINE" }, factor: 1.0, modes: ["REGULAR", "DISTANCE", "ONLINE"] },
  { name: "Chambal Valley University (Sample)", shortName: "CVU", location: "Kota, Rajasthan", details: { ownership: "GOVT", recognition: "UGC, DEB", studyMaterial: "YES", onlineSupport: "LIMITED", examMode: "OFFLINE" }, factor: 0.85, modes: ["REGULAR", "DISTANCE"] },
  { name: "Northern India Open University (Sample)", shortName: "NIOU", location: "New Delhi", details: { ownership: "GOVT", recognition: "UGC, DEB", studyMaterial: "YES", onlineSupport: "YES", examMode: "BOTH" }, factor: 0.7, modes: ["DISTANCE", "ONLINE"] },
  { name: "Capital Institute of Distance Learning (Sample)", shortName: "CIDL", location: "Noida, Uttar Pradesh", details: { ownership: "PRIVATE", recognition: "UGC, DEB", studyMaterial: "YES", onlineSupport: "YES", examMode: "ONLINE" }, factor: 0.78, modes: ["DISTANCE", "ONLINE"] },
  { name: "Desert State University (Sample)", shortName: "DSU", location: "Jodhpur, Rajasthan", details: { ownership: "GOVT", recognition: "UGC, NAAC A", studyMaterial: "NO", onlineSupport: "LIMITED", examMode: "OFFLINE" }, factor: 1.15, modes: ["REGULAR", "ONLINE"] },
  { name: "Gwalior Technical University (Sample)", shortName: "GTU", location: "Gwalior, Madhya Pradesh", details: { ownership: "DEEMED", recognition: "UGC, AICTE", studyMaterial: "YES", onlineSupport: "YES", examMode: "BOTH" }, factor: 1.3, modes: ["REGULAR", "DISTANCE", "ONLINE"] },
] as const satisfies readonly { name: string; shortName: string; location: string; details: Partial<UniversityDetails>; factor: number; modes: readonly Mode[] }[];

const programmes: { name: string; level: Level; semesters: number; base: number; specializations: string[] }[] = [
  { name: "BA", level: "UG", semesters: 6, base: 5000, specializations: [""] },
  { name: "B.COM", level: "UG", semesters: 6, base: 6000, specializations: ["", "ACCOUNTING & FINANCE"] },
  { name: "B.SC", level: "UG", semesters: 6, base: 8000, specializations: ["MATHEMATICS", "BIOLOGY", "COMPUTER SCIENCE"] },
  { name: "BBA", level: "UG", semesters: 6, base: 12000, specializations: ["", "MARKETING", "FINANCE"] },
  { name: "BCA", level: "UG", semesters: 6, base: 14000, specializations: [""] },
  { name: "B.LIB", level: "UG", semesters: 2, base: 9000, specializations: [""] },
  { name: "MA", level: "PG", semesters: 4, base: 7000, specializations: ["HINDI", "ENGLISH", "HISTORY", "POLITICAL SCIENCE"] },
  { name: "M.COM", level: "PG", semesters: 4, base: 8000, specializations: [""] },
  { name: "M.SC", level: "PG", semesters: 4, base: 11000, specializations: ["MATHEMATICS", "PHYSICS", "CHEMISTRY"] },
  { name: "MBA", level: "PG", semesters: 4, base: 22000, specializations: ["FINANCE", "MARKETING", "HUMAN RESOURCE", "INFORMATION TECHNOLOGY"] },
  { name: "MCA", level: "PG", semesters: 4, base: 20000, specializations: [""] },
  { name: "PGDCA", level: "DIPLOMA", semesters: 2, base: 9000, specializations: [""] },
  { name: "DCA", level: "DIPLOMA", semesters: 2, base: 5000, specializations: [""] },
  { name: "D.PHARMA", level: "DIPLOMA", semesters: 4, base: 30000, specializations: [""] },
  { name: "CERTIFICATE IN TALLY", level: "CERTIFICATE", semesters: 1, base: 4000, specializations: [""] },
];

const MODE_FACTOR: Record<Mode, number> = { REGULAR: 1.35, DISTANCE: 0.75, ONLINE: 1 };
const round = (value: number) => Math.round(value / 100) * 100;

async function seed() {
  await connectDb();
  await Promise.all([UniversityModel.deleteMany({}), OfferingModel.deleteMany({})]);
  const docs = await UniversityModel.insertMany(universities.map(({ name, shortName, location, details }) => ({ name, shortName, location, ...details })));

  const offerings = docs.flatMap((doc, uIndex) => {
    const university = universities[uIndex];
    return programmes.flatMap((programme, pIndex) =>
      programme.specializations.flatMap((specialization) =>
        university.modes
          .filter((mode) => (pIndex + uIndex) % 4 !== 0 || mode !== "REGULAR")
          .filter((mode) => !(programme.name === "D.PHARMA" && mode !== "REGULAR"))
          .map((mode) => {
            const programmeFeePerSem = round(programme.base * university.factor * MODE_FACTOR[mode]);
            const fees = {
              admissionFee: round(800 + programmeFeePerSem * 0.15),
              programmeFeePerSem,
              examFeePerSem: round(1200 + programme.base * 0.1),
              durationSemesters: programme.semesters,
            };
            return {
              programme: programme.name,
              level: programme.level,
              specialization,
              mode,
              university: doc._id,
              ...fees,
              totalFee: computeTotal(fees),
              courseCode: makeCourseCode({ programme: programme.name, specialization, mode, totalFee: computeTotal(fees) }, university),
              profit: round(computeTotal(fees) * 0.12),
            };
          }),
      ),
    );
  });
  await OfferingModel.insertMany(offerings);

  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    await AdminModel.updateOne(
      { email },
      { $set: { email, name: "SIA Admin", passwordHash: await bcrypt.hash(password, 10) } },
      { upsert: true },
    );
  }
  console.log(`Seeded ${docs.length} universities and ${offerings.length} courses${email ? `, admin ${email}` : ""}`);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
