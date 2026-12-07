import { initials } from "./catalog";

const twoDigits = () => String(10 + Math.floor(Math.random() * 90));

export const makeCourseCode = (
  offering: { programme: string; specialization: string; mode: string; totalFee: number },
  university: { name: string; shortName?: string | null },
) =>
  [
    offering.programme.toUpperCase().replace(/[^A-Z0-9]/g, ""),
    offering.specialization.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3),
    `${twoDigits()}${Math.round(offering.totalFee)}${twoDigits()}`,
    `${university.shortName || initials(university.name)}${offering.mode[0]}`,
  ]
    .filter(Boolean)
    .join("-");
