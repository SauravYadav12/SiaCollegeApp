import { LEVELS, MODES, type Level, type Mode } from "./constants";
import type { Offering } from "./types";
import { normalize } from "./utils";

const sortText = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
const unique = (values: string[]) => [...new Set(values)].sort(sortText);

export interface Programme {
  name: string;
  level: Level;
  modes: Mode[];
  universities: number;
}

export function getProgrammes(offerings: Offering[]): Programme[] {
  const map = new Map<string, { level: Level; modes: Set<Mode>; universities: Set<string> }>();
  for (const o of offerings) {
    const entry = map.get(o.programme) ?? { level: o.level, modes: new Set(), universities: new Set() };
    entry.modes.add(o.mode);
    entry.universities.add(o.universityId);
    map.set(o.programme, entry);
  }
  return [...map.entries()]
    .map(([name, e]) => ({
      name,
      level: e.level,
      modes: MODES.filter((m) => e.modes.has(m)),
      universities: e.universities.size,
    }))
    .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || sortText(a.name, b.name));
}

export interface Suggestion {
  programme: string;
  specialization: string | null;
  level: Level;
  universities: number;
}

function rank(query: string, programme: string, specialization: string | null) {
  const p = normalize(programme);
  if (specialization === null) return p.startsWith(query) ? 0 : p.includes(query) ? 3 : -1;
  const s = normalize(specialization);
  if (s.startsWith(query)) return 1;
  if (p.startsWith(query) || (p + s).startsWith(query)) return 2;
  return s.includes(query) || (p + s).includes(query) ? 4 : -1;
}

export function getSuggestions(offerings: Offering[], query: string, limit = 8): Suggestion[] {
  const q = normalize(query);
  if (!q) return [];
  const map = new Map<string, Suggestion & { ids: Set<string> }>();
  const add = (o: Offering, specialization: string | null) => {
    const key = `${o.programme}|${specialization ?? ""}|${specialization === null}`;
    const entry = map.get(key) ?? { programme: o.programme, specialization, level: o.level, universities: 0, ids: new Set() };
    entry.ids.add(o.universityId);
    entry.universities = entry.ids.size;
    map.set(key, entry);
  };
  for (const o of offerings) {
    add(o, null);
    if (o.specialization) add(o, o.specialization);
  }
  return [...map.values()]
    .map((entry) => ({ entry, score: rank(q, entry.programme, entry.specialization) }))
    .filter(({ score }) => score >= 0)
    .sort((a, b) => a.score - b.score || sortText(a.entry.programme, b.entry.programme) || sortText(a.entry.specialization ?? "", b.entry.specialization ?? ""))
    .slice(0, limit)
    .map(({ entry: { programme, specialization, level, universities } }) => ({ programme, specialization, level, universities }));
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
