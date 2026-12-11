import { MODES } from "./constants";
import type { Offering } from "./types";
import { normalize } from "./utils";

const sortText = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
const unique = (values: string[]) => [...new Set(values)].sort(sortText);

export const getProgrammeNames = (offerings: Offering[]) => unique(offerings.map((o) => o.programme));

export function getSuggestions(names: string[], query: string, limit = 8) {
  const q = normalize(query);
  if (!q) return [];
  return names
    .map((name) => ({ name, key: normalize(name) }))
    .filter(({ key }) => key.includes(q))
    .sort((a, b) => Number(!a.key.startsWith(q)) - Number(!b.key.startsWith(q)) || a.key.length - b.key.length || sortText(a.name, b.name))
    .slice(0, limit)
    .map(({ name }) => name);
}

export const getSpecializations = (offerings: Offering[], programme: string) =>
  unique(offerings.filter((o) => o.programme === programme).map((o) => o.specialization));

export const getModes = (offerings: Offering[], programme: string, specialization: string) => {
  const modes = new Set(offerings.filter((o) => o.programme === programme && o.specialization === specialization).map((o) => o.mode));
  return MODES.filter((m) => modes.has(m));
};

export const getOptions = (offerings: Offering[], programme: string, specialization: string, mode: string) =>
  offerings
    .filter((o) => o.programme === programme && o.specialization === specialization && o.mode === mode)
    .sort((a, b) => sortText(a.university, b.university));

export function lowestBy(items: Offering[], key: keyof Offering) {
  const values = items.map((i) => Number(i[key]));
  const min = Math.min(...values);
  return values.some((v) => v !== min) ? min : null;
}

export const formatDuration = (semesters: number) =>
  semesters % 2 ? `${semesters} sem` : `${semesters / 2} ${semesters === 2 ? "year" : "years"}`;

export const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("") || name.slice(0, 2).toUpperCase();
