"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { getModes, getOptions, getProgrammes, getSpecializations } from "@/lib/catalog";
import { useCatalog } from "@/lib/queries";

export type Step = "course" | "specialization" | "mode" | "university";

export function useFinder() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const catalog = useCatalog();
  const offerings = useMemo(() => catalog.data?.offerings ?? [], [catalog.data]);

  const programme = params.get("p") ?? "";
  const programmes = useMemo(() => getProgrammes(offerings), [offerings]);
  const validProgramme = programmes.some((p) => p.name === programme) ? programme : "";

  const specializations = useMemo(() => (validProgramme ? getSpecializations(offerings, validProgramme) : []), [offerings, validProgramme]);
  const requestedSpec = params.get("s");
  const specialization =
    requestedSpec !== null && specializations.includes(requestedSpec) ? requestedSpec : specializations.length === 1 ? specializations[0] : null;

  const modes = useMemo(
    () => (validProgramme && specialization !== null ? getModes(offerings, validProgramme, specialization) : []),
    [offerings, validProgramme, specialization],
  );
  const requestedMode = params.get("m");
  const mode = modes.find((m) => m === requestedMode) ?? (modes.length === 1 ? modes[0] : null);

  const options = useMemo(
    () => (validProgramme && specialization !== null && mode ? getOptions(offerings, validProgramme, specialization, mode) : []),
    [offerings, validProgramme, specialization, mode],
  );

  const step: Step = !validProgramme ? "course" : specialization === null ? "specialization" : !mode ? "mode" : "university";

  const navigate = (next: { p?: string; s?: string; m?: string }) => {
    const query = new URLSearchParams();
    if (next.p) query.set("p", next.p);
    if (next.s !== undefined) query.set("s", next.s);
    if (next.m) query.set("m", next.m);
    router.push(`${pathname}${query.size ? `?${query}` : ""}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return {
    catalog,
    programmes,
    programme: validProgramme,
    specializations,
    specialization,
    modes,
    mode,
    options,
    step,
    offerings,
    selectCourse: (p: string, s: string | null) => navigate({ p, s: s ?? undefined }),
    selectSpecialization: (s: string) => navigate({ p: validProgramme, s }),
    selectMode: (m: string) => navigate({ p: validProgramme, s: specialization ?? undefined, m }),
    goTo: (target: Step) =>
      navigate({
        p: target === "course" ? undefined : validProgramme,
        s: target === "course" || target === "specialization" ? undefined : (specialization ?? undefined),
      }),
    compare: (ids: string[]) => router.push(`/compare?ids=${ids.join(",")}`),
  };
}
